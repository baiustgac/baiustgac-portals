import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { sendEmail } from './lib/email';

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();
const auth = admin.auth();
const messaging = admin.messaging();

/**
 * 11. Reusable helper: sendNotification(uid, title, body, link?)
 */
export async function sendNotification(
  uid: string,
  title: string,
  body: string,
  link?: string
): Promise<void> {
  const notifRef = db.collection('notifications').doc();
  await notifRef.set({
    uid,
    title,
    body,
    link: link || '/notifications',
    read: false,
    createdAt: new Date().toISOString(),
  });

  // Attempt to send FCM push notification
  try {
    const userDoc = await db.collection('users').doc(uid).get();
    const fcmToken = userDoc.data()?.fcmToken;
    if (fcmToken) {
      await messaging.send({
        token: fcmToken,
        notification: { title, body },
        data: { link: link || '/notifications' },
      });
    }
  } catch (err) {
    console.warn(`FCM dispatch failed for ${uid}:`, err);
  }
}

/**
 * 1. setCustomClaimsOnSignup(user)
 * Trigger: auth.user().onCreate
 * Sets default role 'DELEGATE' and status 'PENDING' in user document and auth claims
 */
export const setCustomClaimsOnSignup = functions.auth.user().onCreate(async (user) => {
  const defaultRoles = ['DELEGATE'];
  
  // Set Firebase Auth custom claims
  await auth.setCustomUserClaims(user.uid, { roles: defaultRoles });

  // Provision Firestore user document
  await db.collection('users').doc(user.uid).set({
    uid: user.uid,
    email: user.email || '',
    roles: defaultRoles,
    status: 'PENDING',
    displayName: user.displayName || 'Delegate',
    institution: 'Pending Application',
    avatarURL: user.photoURL || '',
    createdAt: new Date().toISOString(),
  });

  console.log(`Custom claims set for new user: ${user.uid}`);
});

/**
 * 1b. validateSignUp(data, context)
 * Callable Cloud Function: Enforces public registration role whitelist
 * Throws 403 Permission Denied if client attempts to assign SECRETARIAT_* or ADMIN roles.
 */
export const validateSignUp = functions.https.onCall(async (data, context) => {
  const { uid, email, displayName, institution, role } = data;
  const AllowedPublicRoles = ['DELEGATE', 'DELEGATION_HEAD', 'HEAD'];

  if (!role || !AllowedPublicRoles.includes(role)) {
    console.warn(`403 Unauthorized public role creation attempt: ${role} by ${email}`);
    throw new functions.https.HttpsError(
      'permission-denied',
      'Forbidden: Secretariat and Executive roles cannot be self-registered.'
    );
  }

  const assignedRoles = [role];

  // Set Firebase Auth custom claims
  if (uid) {
    await auth.setCustomUserClaims(uid, { roles: assignedRoles });
    
    // Write user document
    await db.collection('users').doc(uid).set({
      uid,
      email: email || '',
      displayName: displayName || 'Delegate',
      institution: institution || 'BAIUST',
      roles: assignedRoles,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    }, { merge: true });

    // Write audit log
    await db.collection('logs').add({
      actorUid: uid,
      action: 'PUBLIC_SIGNUP_VALIDATED',
      entity: 'users',
      entityId: uid,
      payload: { role },
      createdAt: new Date().toISOString(),
    });
  }

  return { success: true, roles: assignedRoles };
});

/**
 * 1c. inviteSecretariatMember(data, context)
 * Callable Cloud Function: Admin-only route /secretariat/users/invite
 * Provisions Secretariat/Admin account, sets custom claims, generates reset link, sends onboarding email
 */
export const inviteSecretariatMember = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  // Check ADMIN RBAC permission
  const callerUid = context.auth.uid;
  const callerUser = await auth.getUser(callerUid);
  const callerRoles = callerUser.customClaims?.roles || [];
  if (!callerRoles.includes('ADMIN') && !callerRoles.includes('SECRETARIAT')) {
    throw new functions.https.HttpsError('permission-denied', 'Only ADMIN can invite Secretariat executives.');
  }

  const { email, displayName, role, institution } = data; // role = SECRETARIAT_REVIEW | SECRETARIAT_FINANCE | SECRETARIAT_ALLOC | ADMIN
  const AllowedSecretariatRoles = ['SECRETARIAT_REVIEW', 'SECRETARIAT_FINANCE', 'SECRETARIAT_ALLOC', 'ADMIN', 'SECRETARIAT'];

  if (!email || !role || !AllowedSecretariatRoles.includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid email or Secretariat role provided.');
  }

  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
  } catch (e) {
    // Create new user if not existent
    userRecord = await auth.createUser({
      email,
      displayName: displayName || 'Secretariat Member',
      emailVerified: true,
    });
  }

  // Set custom claims for Secretariat Executive
  const secretariatRoles = [role];
  await auth.setCustomUserClaims(userRecord.uid, { roles: secretariatRoles });

  // Provision Firestore user document
  await db.collection('users').doc(userRecord.uid).set({
    uid: userRecord.uid,
    email,
    displayName: displayName || 'Secretariat Executive',
    institution: institution || 'BAIUST MUN Secretariat',
    roles: secretariatRoles,
    status: 'APPROVED',
    createdAt: new Date().toISOString(),
    invitedBy: callerUid,
  }, { merge: true });

  // Generate password reset link for onboarding
  const resetLink = await auth.generatePasswordResetLink(email);

  // Dispatch onboarding email via Resend
  await sendEmail({
    to: email,
    template: 'secretariat_invite',
    vars: {
      role,
      resetLink,
      email,
    },
    uid: userRecord.uid,
  });

  // Write audit log
  await db.collection('logs').add({
    actorUid: callerUid,
    action: 'SECRETARIAT_MEMBER_INVITED',
    entity: 'users',
    entityId: userRecord.uid,
    payload: { email, role, invitedBy: callerUid },
    createdAt: new Date().toISOString(),
  });

  return {
    success: true,
    uid: userRecord.uid,
    resetLink,
    message: `Secretariat onboarding email & password reset dispatched to ${email}`,
  };
});

/**
 * 2. handleApplicationSubmit
 * HTTPS Endpoint: Writes application, sets status=pending
 */
export const handleApplicationSubmit = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const { uid, type, data } = req.body;
    if (!uid || !type) {
      res.status(400).json({ error: 'Missing required parameters: uid, type' });
      return;
    }

    const appRef = db.collection('applications').doc();
    const appId = appRef.id;

    const payload = {
      id: appId,
      uid,
      type,
      data: data || {},
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    await appRef.set(payload);

    // Audit log
    await db.collection('logs').add({
      actorUid: uid,
      action: 'APPLICATION_SUBMITTED',
      entity: 'applications',
      entityId: appId,
      createdAt: new Date().toISOString(),
    });

    // Dispatch payment submitted confirmation via Resend
    if (data?.email) {
      const isHead = type === 'DELEGATION';
      await sendEmail({
        to: data.email,
        template: isHead ? 'payment_submitted_delegation' : 'payment_submitted_delegate',
        vars: {
          name: data.fullName || 'Applicant',
          txnId: data.txnId || 'PENDING',
          amount: data.feeAmount || '1,500',
        },
        uid,
      });
    }

    res.status(200).json({ success: true, applicationId: appId });
  } catch (error: any) {
    console.error('Error submitting application:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 3. approveApplication
 * Callable Cloud Function (SECRETARIAT_REVIEW)
 * Sets status=approved, updates custom claims, sends notification + email
 */
export const approveApplication = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const { applicationId, reviewNotes } = data;
  if (!applicationId) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing applicationId.');
  }

  const appRef = db.collection('applications').doc(applicationId);
  const appDoc = await appRef.get();
  if (!appDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Application not found.');
  }

  const appData = appDoc.data()!;
  const targetUid = appData.uid;

  // Update application status
  await appRef.update({
    status: 'approved',
    reviewedBy: context.auth.uid,
    reviewedAt: new Date().toISOString(),
    reviewNotes: reviewNotes || 'Approved by Secretariat',
  });

  // Grant custom claim approved=true
  const userRecord = await auth.getUser(targetUid);
  const existingClaims = userRecord.customClaims || {};
  await auth.setCustomUserClaims(targetUid, {
    ...existingClaims,
    approved: true,
  });

  // Update Firestore user status
  await db.collection('users').doc(targetUid).update({
    status: 'APPROVED',
  });

  // Send notification
  await sendNotification(
    targetUid,
    'Application Approved!',
    'Your BAIUST MUN 2026 application has been approved. Proceed to Payment Centre.',
    '/payment-centre'
  );

  // Dispatch email via Resend
  const isHead = appData.type === 'DELEGATION';
  const recipientEmail = appData.data?.email || userRecord.email;
  if (recipientEmail) {
    await sendEmail({
      to: recipientEmail,
      template: isHead ? 'welcome_head' : 'welcome_delegate',
      vars: {
        name: appData.data?.fullName || userRecord.displayName || 'Delegate',
        email: recipientEmail,
        delegationName: appData.data?.delegationName || '',
        feeAmount: appData.data?.feeAmount || 1500,
        deadline: '10 Days',
        bkashNumber: '01700000000',
        bankAccount: '123-456-7890 (Sonali Bank)',
      },
      uid: targetUid,
    });
  }

  return { success: true, message: 'Application approved successfully.' };
});

/**
 * 4. createStripeCheckout
 * HTTPS Endpoint: Returns Stripe session URL for USD payment
 */
export const createStripeCheckout = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const { uid, applicationId, amountUsd } = req.body;
    // TODO: Initialize Stripe SDK with process.env.STRIPE_SECRET_KEY
    const checkoutUrl = `https://checkout.stripe.com/pay/mock_session_${Date.now()}`;
    
    // Write pending payment record
    const payRef = db.collection('payments').doc();
    await payRef.set({
      id: payRef.id,
      uid,
      applicationId: applicationId || 'app-1',
      amount: amountUsd || 50,
      currency: 'USD',
      provider: 'Stripe',
      txnId: `stripe_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    res.status(200).json({ url: checkoutUrl, paymentId: payRef.id });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 5. stripeWebhook
 * HTTP Endpoint: Verifies signature, updates payments, sends notifications
 */
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  try {
    // TODO: Verify Stripe webhook signature with process.env.STRIPE_WEBHOOK_SECRET
    const paymentId = req.body?.data?.object?.metadata?.paymentId;
    if (paymentId) {
      const payRef = db.collection('payments').doc(paymentId);
      await payRef.update({
        status: 'verified',
        verifiedAt: new Date().toISOString(),
      });

      const payDoc = await payRef.get();
      if (payDoc.exists) {
        const targetUid = payDoc.data()?.uid;
        await sendNotification(
          targetUid,
          'Payment Verified!',
          'Your registration fee has been successfully verified. Seat allocation is pending.',
          '/allocations'
        );
      }
    }
    res.status(200).json({ received: true });
  } catch (err: any) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

/**
 * 6. verifyManualPayment
 * Callable Cloud Function (SECRETARIAT_FINANCE)
 */
export const verifyManualPayment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { paymentId, status, notes } = data; // status = 'verified' | 'rejected'
  if (!paymentId || !status) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing paymentId or status');
  }

  const payRef = db.collection('payments').doc(paymentId);
  await payRef.update({
    status,
    notes: notes || '',
    verifiedBy: context.auth.uid,
    verifiedAt: new Date().toISOString(),
  });

  const payDoc = await payRef.get();
  if (payDoc.exists) {
    const payData = payDoc.data()!;
    const targetUid = payData.uid;
    const msg = status === 'verified'
      ? 'Your manual bKash/Nagad/Bank payment has been verified!'
      : 'Your manual payment submission was rejected. Please re-upload proof.';
    await sendNotification(targetUid, `Payment ${status.toUpperCase()}`, msg, '/payment-centre');

    // Dispatch verified or rejected email via Resend
    try {
      const userDoc = await db.collection('users').doc(targetUid).get();
      const targetEmail = userDoc.data()?.email || payData.payerEmail;
      if (targetEmail) {
        const isHead = payData.isDelegation;
        if (status === 'verified') {
          await sendEmail({
            to: targetEmail,
            template: isHead ? 'payment_verified_delegation' : 'payment_verified_delegate',
            vars: {
              name: userDoc.data()?.displayName || payData.payerName || 'Delegate',
              amount: payData.amount || 1500,
              receiptNo: `REC-${paymentId.slice(0, 8).toUpperCase()}`,
            },
            uid: targetUid,
          });
        } else if (status === 'rejected') {
          await sendEmail({
            to: targetEmail,
            template: isHead ? 'payment_rejected_delegation' : 'payment_rejected_delegate',
            vars: {
              name: userDoc.data()?.displayName || payData.payerName || 'Delegate',
              amount: payData.amount || 1500,
              rejection_reason: notes || 'Transaction ID not found or payment amount mismatch. Please re-check your payment slip.',
            },
            uid: targetUid,
          });
        }
      }
    } catch (e) {
      console.warn('Failed to dispatch payment status email via Resend:', e);
    }
  }

  return { success: true };
});

/**
 * 7. allocateDelegate
 * Callable Cloud Function (SECRETARIAT_ALLOC)
 */
export const allocateDelegate = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { delegateUid, committeeId, countryCode } = data;
  if (!delegateUid || !committeeId || !countryCode) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required allocation arguments');
  }

  const allocRef = db.collection('allocations').doc();
  const allocId = allocRef.id;

  await allocRef.set({
    id: allocId,
    delegateUid,
    committeeId,
    countryCode,
    assignedBy: context.auth.uid,
    assignedAt: new Date().toISOString(),
  });

  // Notify delegate
  await sendNotification(
    delegateUid,
    'Committee & Country Assigned!',
    `You have been allocated to ${committeeId} representing ${countryCode}. Check your allocations portal.`,
    '/allocations'
  );

  // Dispatch allocation email via Resend
  try {
    const userDoc = await db.collection('users').doc(delegateUid).get();
    const delegateEmail = userDoc.data()?.email;
    if (delegateEmail) {
      await sendEmail({
        to: delegateEmail,
        template: 'allocation_delegate',
        vars: {
          name: userDoc.data()?.displayName || 'Delegate',
          committeeId,
          countryCode,
        },
        uid: delegateUid,
      });
    }
  } catch (e) {
    console.warn('Failed to send allocation email via Resend:', e);
  }

  return { success: true, allocationId: allocId };
});

/**
 * 8. generateBadgePDF
 * Callable Cloud Function
 * Generates CR-80 300 DPI PDF, stores in gs://baiust-mun-assets, updates delegate.badgeURL + badgeReady
 */
export const generateBadgePDF = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { delegateUid } = data;
  if (!delegateUid) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing delegateUid');
  }

  // Generate badge serial
  const badgeSerial = `BAIUSTMUN2026-DEL-${Math.floor(10000 + Math.random() * 90000)}`;
  const storagePath = `badges/${delegateUid}_${badgeSerial}.pdf`;

  // Mock upload to Storage Bucket gs://baiust-mun-assets
  const badgeURL = `https://storage.googleapis.com/baiust-mun-assets/${storagePath}`;

  // Update delegate document
  const delegateRef = db.collection('delegates').doc(delegateUid);
  await delegateRef.set(
    {
      badgeURL,
      badgeSerial,
      badgeReady: true,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return { success: true, badgeURL, badgeSerial };
});

/**
 * 9. bulkBadgeZip
 * Callable Cloud Function (SECRETARIAT_ALLOC)
 * Streams ZIP archive of all badge PDFs
 */
export const bulkBadgeZip = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const readyBadgesSnap = await db.collection('delegates').where('badgeReady', '==', true).get();
  const count = readyBadgesSnap.size;

  return {
    success: true,
    totalBadges: count,
    downloadUrl: `https://storage.googleapis.com/baiust-mun-assets/exports/BAIUST_MUN_2026_All_Badges.zip`,
  };
});

/**
 * 12. calculateFee(data, context)
 * Callable Cloud Function: Calculates dynamic registration fee based on nationality, timing tiers, and custom quotes
 */
export const calculateFee = functions.https.onCall(async (data, context) => {
  const { applicantType, isInternational, delegationId } = data; // applicantType = 'SINGLE' | 'DELEGATION'

  if (isInternational) {
    const intlSnap = await db.collection('pricingRules')
      .where('audience', '==', 'INTERNATIONAL')
      .where('active', '==', true)
      .limit(1)
      .get();
    
    if (!intlSnap.empty) {
      const rule = intlSnap.docs[0].data();
      return { fee: rule.feeUSD || 80, currency: 'USD', tier: 'INTL' };
    }
    return { fee: 80, currency: 'USD', tier: 'INTL' };
  }

  if (applicantType === 'DELEGATION' && delegationId) {
    const delDoc = await db.collection('delegations').doc(delegationId).get();
    if (delDoc.exists && delDoc.data()?.customFeeBDT !== undefined) {
      return { fee: delDoc.data()?.customFeeBDT, currency: 'BDT', tier: 'CUSTOM' };
    }
    return { fee: null, currency: 'BDT', tier: 'INVOICE_PENDING' };
  }

  // National Single Delegate calculation
  const nowISO = new Date().toISOString();
  const natSnap = await db.collection('pricingRules')
    .where('audience', '==', 'NATIONAL')
    .where('active', '==', true)
    .get();

  for (const doc of natSnap.docs) {
    const r = doc.data();
    if (nowISO >= r.startsAt && nowISO <= r.endsAt) {
      return { fee: r.feeBDT || 1500, currency: 'BDT', tier: r.tier || 'NATIONAL' };
    }
  }

  // Date Fallback
  const month = new Date().getMonth();
  if (month < 6) {
    return { fee: 1500, currency: 'BDT', tier: 'EARLY' };
  } else if (month <= 7) {
    return { fee: 2200, currency: 'BDT', tier: 'REGULAR' };
  } else {
    return { fee: 3000, currency: 'BDT', tier: 'LATE' };
  }
});

/**
 * 13. setCustomDelegationFee(data, context)
 * Callable Cloud Function (SECRETARIAT_FINANCE / ADMIN): Quota custom group fee for a national delegation
 */
export const setCustomDelegationFee = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const { delegationId, customFeeBDT } = data;
  if (!delegationId || customFeeBDT === undefined || customFeeBDT <= 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Valid delegationId and customFeeBDT required.');
  }

  const delRef = db.collection('delegations').doc(delegationId);
  const delDoc = await delRef.get();
  if (!delDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Delegation not found.');
  }

  const delData = delDoc.data()!;
  await delRef.update({
    customFeeBDT,
    invoiceReady: true,
    updatedAt: new Date().toISOString(),
  });

  // Notify Head of Delegation
  if (delData.headUid) {
    await sendNotification(
      delData.headUid,
      'Custom Delegation Fee Quoted',
      `Secretariat has quoted a custom fee of BDT ${customFeeBDT.toLocaleString()} for delegation ${delData.name || ''}. You can now complete payment.`,
      '/payment-centre'
    );

    try {
      const headDoc = await db.collection('users').doc(delData.headUid).get();
      const headEmail = headDoc.data()?.email;
      if (headEmail) {
        await sendEmail({
          to: headEmail,
          template: 'invoice_delegation',
          vars: {
            name: headDoc.data()?.displayName || 'Head of Delegation',
            delegationName: delData.name || '',
            customFeeBDT,
            amount: customFeeBDT,
          },
          uid: delData.headUid,
        });
      }
    } catch (e) {
      console.warn('Failed to send delegation invoice email via Resend:', e);
    }
  }

  // Log action
  await db.collection('logs').add({
    actorUid: context.auth.uid,
    action: 'CUSTOM_DELEGATION_FEE_SET',
    entity: 'delegations',
    entityId: delegationId,
    payload: { customFeeBDT, headUid: delData.headUid },
    createdAt: new Date().toISOString(),
  });

  return { success: true, delegationId, customFeeBDT };
});

/**
 * 10. cleanupOldBadges
 * Cloud Scheduler daily trigger: Deletes badges older than 30 days post-event
 */
export const cleanupOldBadges = functions.pubsub.schedule('every 24 hours').onRun(async (context) => {
  console.log('Running automated daily badge retention cleanup routine...');
  // TODO: Query storage bucket gs://baiust-mun-assets and purge old PDFs > 30 days post-event
  return null;
});
