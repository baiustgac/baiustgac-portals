import { Resend } from 'resend';

// Initialize Resend client with RESEND_API_KEY environment variable
const resendApiKey = process.env.RESEND_API_KEY || 're_dummy_key_for_dev';
const resend = new Resend(resendApiKey);

export type Template =
  | 'welcome_delegate'
  | 'payment_submitted_delegate'
  | 'payment_verified_delegate'
  | 'allocation_delegate'
  | 'welcome_head'
  | 'invoice_delegation'
  | 'payment_submitted_delegation'
  | 'payment_verified_delegation'
  | 'allocation_delegation_summary'
  | 'payment_rejected_delegate'
  | 'payment_rejected_delegation'
  | 'secretariat_invite';

export interface WelcomeDelegateVars {
  name?: string;
  email?: string;
  temp_password?: string;
  tempPassword?: string;
  portal_url?: string;
  portalUrl?: string;
  loginUrl?: string;
  tier?: string;
  fee_amount?: string | number;
  feeAmount?: string | number;
  fee_deadline?: string;
  feeDeadline?: string;
  deadline?: string;
  bkash_number?: string;
  bkashNumber?: string;
  bank_name?: string;
  bankName?: string;
  bank_branch?: string;
  bankBranch?: string;
  bank_account_name?: string;
  bankAccountName?: string;
  bank_account_number?: string;
  bankAccountNumber?: string;
  bank_swift?: string;
  bankSwift?: string;
}

export interface PaymentSubmittedDelegateVars {
  name?: string;
  amount?: string | number;
  feeAmount?: string | number;
  method?: string;
  txn_id?: string;
  txnId?: string;
  submitted_at?: string;
}

export interface PaymentVerifiedDelegateVars {
  name?: string;
  amount?: string | number;
  feeAmount?: string | number;
  feeBDT?: string | number;
  receipt_no?: string;
  receiptNo?: string;
  paymentId?: string;
  verified_at?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface AllocationDelegateVars {
  name?: string;
  committee?: string;
  committeeId?: string;
  country?: string;
  countryCode?: string;
  study_guide_url?: string;
  agenda_url?: string;
  rop_url?: string;
  coc_url?: string;
  schedule_url?: string;
  venue?: string;
  accommodation?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface WelcomeHeadVars {
  head_name?: string;
  name?: string;
  email?: string;
  temp_password?: string;
  tempPassword?: string;
  portal_url?: string;
  portalUrl?: string;
  fee_per_person?: string | number;
  feePerPerson?: string | number;
  roster_deadline?: string;
  deadline?: string;
  delegation_name?: string;
  delegationName?: string;
  fee_amount?: string | number;
  feeAmount?: string | number;
}

export interface InvoiceDelegationVars {
  head_name?: string;
  name?: string;
  delegation_name?: string;
  delegationName?: string;
  delegate_count?: number;
  delegateCount?: number;
  fee_per_person?: string | number;
  feePerPerson?: string | number;
  total_due?: string | number;
  amount?: string | number;
  customFeeBDT?: string | number;
  fee_deadline?: string;
  feeDeadline?: string;
  bkash_number?: string;
  bkashNumber?: string;
  bank_name?: string;
  bankName?: string;
  bank_account_name?: string;
  bankAccountName?: string;
  bank_account_number?: string;
  bankAccountNumber?: string;
  bank_swift?: string;
  bankSwift?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface PaymentSubmittedDelegationVars {
  head_name?: string;
  name?: string;
  delegation_name?: string;
  delegationName?: string;
  total_due?: string | number;
  amount?: string | number;
  feeAmount?: string | number;
  method?: string;
  txn_id?: string;
  txnId?: string;
  submitted_at?: string;
}

export interface PaymentVerifiedDelegationVars {
  head_name?: string;
  name?: string;
  payerName?: string;
  total_due?: string | number;
  amount?: string | number;
  feeBDT?: string | number;
  receipt_no?: string;
  receiptNo?: string;
  paymentId?: string;
  verified_at?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface AllocationDelegationSummaryVars {
  head_name?: string;
  name?: string;
  allocation_table_html?: string;
  allocationTableHtml?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface PaymentRejectedVars {
  name?: string;
  payerName?: string;
  amount?: string | number;
  feeAmount?: string | number;
  rejection_reason?: string;
  rejectionReason?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface SecretariatInviteVars {
  role?: string;
  resetLink?: string;
  email?: string;
  portal_url?: string;
  portalUrl?: string;
}

export interface TemplateVarsMap {
  welcome_delegate: WelcomeDelegateVars;
  payment_submitted_delegate: PaymentSubmittedDelegateVars;
  payment_verified_delegate: PaymentVerifiedDelegateVars;
  allocation_delegate: AllocationDelegateVars;
  welcome_head: WelcomeHeadVars;
  invoice_delegation: InvoiceDelegationVars;
  payment_submitted_delegation: PaymentSubmittedDelegationVars;
  payment_verified_delegation: PaymentVerifiedDelegationVars;
  allocation_delegation_summary: AllocationDelegationSummaryVars;
  payment_rejected_delegate: PaymentRejectedVars;
  payment_rejected_delegation: PaymentRejectedVars;
  secretariat_invite: SecretariatInviteVars;
}

export interface SendOpts<T extends Template> {
  to: string | string[];
  template: T;
  vars: TemplateVarsMap[T];
  uid?: string;
}

/**
 * Resend Transactional Mailer Wrapper
 * Dispatches HTML emails via Resend SDK with exponential backoff for 5xx server errors / network failures.
 */
export async function sendEmail<T extends Template>(opts: SendOpts<T>): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { to, template, vars } = opts;

  const subject = renderSubject(template, vars);
  const html = renderHtml(template, vars);

  let attempt = 0;
  const maxAttempts = 3;
  let lastError: any = null;
  const baseDelayMs = 1000; // 1s, 2s, 4s exponential delay

  while (attempt < maxAttempts) {
    try {
      attempt++;
      const response = await resend.emails.send({
        from: 'BAIUST MUN 2026 <noreply@mun.baiust.edu.bd>',
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      });

      if (response.error) {
        const errObj = response.error as any;
        const statusCode = errObj.statusCode || errObj.status || 500;
        const is5xx = statusCode >= 500 && statusCode < 600;

        if (is5xx && attempt < maxAttempts) {
          console.warn(`[Resend] 5xx Server Error (${statusCode}: ${errObj.message}) on attempt ${attempt}/${maxAttempts}. Retrying with exponential backoff...`);
          const backoffDelay = Math.pow(2, attempt - 1) * baseDelayMs + Math.floor(Math.random() * 200);
          await new Promise((res) => setTimeout(res, backoffDelay));
          lastError = new Error(`Resend 5xx Error (${statusCode}): ${errObj.message}`);
          continue;
        }

        throw new Error(errObj.message || `Resend API Error (${statusCode})`);
      }

      const messageId = response.data?.id || `resend_${Date.now()}`;
      console.log(`[Resend] Transactional email dispatched. Template: ${template}, MessageID: ${messageId}, Recipient: ${to}`);

      return { success: true, messageId };
    } catch (err: any) {
      lastError = err;
      const errorMessage = err?.message || String(err);
      console.warn(`[Resend] Attempt ${attempt}/${maxAttempts} failed for ${template}:`, errorMessage);

      if (attempt < maxAttempts) {
        // Exponential back-off: 1000ms, 2000ms, 4000ms + jitter
        const backoffDelay = Math.pow(2, attempt - 1) * baseDelayMs + Math.floor(Math.random() * 200);
        console.log(`[Resend] Waiting ${backoffDelay}ms before retry...`);
        await new Promise((res) => setTimeout(res, backoffDelay));
      }
    }
  }

  console.error(`[Resend] All ${maxAttempts} attempts failed for ${template}:`, lastError);
  return { success: false, error: lastError?.message || 'Failed to send email via Resend' };
}

function renderSubject(t: Template, v: Record<string, any>): string {
  switch (t) {
    case 'welcome_delegate':
      return `Welcome to BAIUST MUN 2026 – Your Portal Access & Fee Instructions`;
    case 'payment_submitted_delegate':
      return `Payment Received – Awaiting Verification (BDT ${v.amount || v.feeAmount || '1,500'})`;
    case 'payment_verified_delegate':
      return `Payment Confirmed – Welcome to the Next Stage!`;
    case 'allocation_delegate':
      return `Your BAIUST MUN 2026 Allocation – ${v.committee || v.committeeId || 'Committee'} (${v.country || v.countryCode || 'Country'})`;
    case 'welcome_head':
      return `Welcome Delegation Head – Set Up Your Roster & Portal Access`;
    case 'invoice_delegation':
      return `Invoice for Your Delegation – BDT ${v.total_due || v.amount || '0'} Due by ${v.fee_deadline || 'Deadline'}`;
    case 'payment_submitted_delegation':
      return `Your Delegation’s Payment Has Been Submitted (BDT ${v.total_due || v.amount || '0'})`;
    case 'payment_verified_delegation':
      return `Payment Verified – Delegation Confirmed!`;
    case 'allocation_delegation_summary':
      return `Delegation Allocation Summary Ready`;
    case 'payment_rejected_delegate':
    case 'payment_rejected_delegation':
      return `Payment Could Not Be Verified – Action Required`;
    case 'secretariat_invite':
      return `Executive Onboarding & Access Grant - BAIUST MUN 2026 Secretariat`;
    default:
      return `Notification from BAIUST MUN 2026`;
  }
}

function renderHtml(t: Template, v: Record<string, any>): string {
  const portalUrl = v.portal_url || v.portalUrl || v.loginUrl || 'https://mun.baiust.edu.bd/login';
  const name = v.name || v.head_name || 'Delegate';
  const email = v.email || '';
  const tempPassword = v.temp_password || v.tempPassword || 'AutoGeneratedPass';
  const tier = v.tier || 'Regular Delegate';
  const feeAmount = v.fee_amount || v.feeAmount || v.amount || '1,500';
  const feeDeadline = v.fee_deadline || v.feeDeadline || v.deadline || '15 Oct 2026';
  const bkashNumber = v.bkash_number || v.bkashNumber || '01700000000';
  const bankName = v.bank_name || v.bankName || 'Sonali Bank PLC';
  const bankBranch = v.bank_branch || v.bankBranch || 'Main Branch, Cumilla Cantonment';
  const bankAccountName = v.bank_account_name || v.bankAccountName || 'BAIUST Model United Nations Club';
  const bankAccountNumber = v.bank_account_number || v.bankAccountNumber || '123-456-7890';
  const bankSwift = v.bank_swift || v.bankSwift || 'SBNKBDDH';

  const globalHead = `
    <head>
      <meta charset="utf-8" />
      <title>${renderSubject(t, v)}</title>
      <link href="https://fonts.googleapis.com/css2?family=Merriweather:wght@700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
      <style>
        body      { margin:0;padding:24px;background:#F7F9FC;color:#1F2937;font-family:'Inter',sans-serif; }
        h1,h2,h3  { font-family:'Merriweather',serif;color:#173B7A;margin:0 0 12px; }
        a.button  { display:inline-block;background:#1F8A70;color:#ffffff !important;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600; }
        .card     { background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;padding:32px;margin:0 auto;max-width:600px;box-shadow:0 1px 3px rgba(0,0,0,0.05); }
        .small    { font-size:12px;color:#6b7280;line-height:1.5; }
        hr        { border:none;border-top:1px solid #e5e7eb;margin:24px 0; }
        table.meta{ width:100%;border-collapse:collapse;margin:12px 0; }
        table.meta td{ padding:6px 0;vertical-align:top; }
        .meta-key { width:40%;font-weight:500;color:#4B5563; }
        ul.resources-list { padding-left: 20px; margin: 12px 0; }
        ul.resources-list li { margin-bottom: 8px; }
      </style>
    </head>
  `;

  let bodyContent = '';

  switch (t) {
    case 'welcome_delegate':
      bodyContent = `
        <h1>Welcome aboard, ${name}!</h1>

        <p>
          Congratulations – your application to <strong>BAIUST Model United Nations 2026</strong> has been approved.
          You now have access to the Delegate Portal where you’ll complete payment and track your conference journey.
        </p>

        <h2>Portal Credentials</h2>
        <table class="meta">
          <tr><td class="meta-key">Username (e-mail)</td><td>${email}</td></tr>
          <tr><td class="meta-key">Temporary Password</td><td><code>${tempPassword}</code></td></tr>
          <tr><td class="meta-key">Login URL</td><td><a href="${portalUrl}">${portalUrl}</a></td></tr>
        </table>

        <h2>Registration Fee</h2>
        <table class="meta">
          <tr><td class="meta-key">Tier</td><td>${tier}</td></tr>
          <tr><td class="meta-key">Amount Due</td><td><strong>BDT ${feeAmount}</strong></td></tr>
          <tr><td class="meta-key">Deadline</td><td>${feeDeadline}</td></tr>
        </table>

        <p>Please pay <strong>only by bKash or Bank Transfer</strong> using the details below, then log in and submit your Transaction ID.</p>

        <h3>bKash / Nagad</h3>
        <p>Merchant Number: <strong>${bkashNumber}</strong></p>

        <h3>Bank Transfer</h3>
        <table class="meta">
          <tr><td class="meta-key">Bank</td><td>${bankName}</td></tr>
          <tr><td class="meta-key">Branch</td><td>${bankBranch}</td></tr>
          <tr><td class="meta-key">Account Name</td><td>${bankAccountName}</td></tr>
          <tr><td class="meta-key">Account Number</td><td>${bankAccountNumber}</td></tr>
          <tr><td class="meta-key">SWIFT Code</td><td>${bankSwift}</td></tr>
        </table>

        <p style="text-align:center;margin:32px 0">
          <a class="button" href="${portalUrl}">Go to Delegate Portal</a>
        </p>
        <p class="small" style="text-align:center;">(If the button above does not open, navigate directly to: ${portalUrl})</p>

        <p class="small">Please change your password after first login. For any queries reply to secretariat@mun.baiust.edu.bd.</p>
      `;
      break;

    case 'payment_submitted_delegate':
      bodyContent = `
        <h1>Payment Submitted</h1>
        <p>Hi ${name},</p>
        <p>We have received your payment information and will verify it within 48 hours.</p>

        <h2>Summary</h2>
        <table class="meta">
          <tr><td class="meta-key">Amount</td><td>BDT ${v.amount || feeAmount}</td></tr>
          <tr><td class="meta-key">Method</td><td>${v.method || 'bKash / Nagad / Bank'}</td></tr>
          <tr><td class="meta-key">Transaction ID</td><td>${v.txn_id || v.txnId || 'N/A'}</td></tr>
          <tr><td class="meta-key">Submitted At</td><td>${v.submitted_at || new Date().toLocaleString()}</td></tr>
        </table>

        <p>No further action is required. We’ll notify you once the payment is verified.</p>

        <p class="small">If you entered any detail incorrectly, you can edit the payment record in your portal before verification.</p>
      `;
      break;

    case 'payment_verified_delegate':
      bodyContent = `
        <h1>Payment Verified</h1>
        <p>Dear ${name},</p>
        <p>We have successfully verified your registration fee.</p>

        <h2>Receipt</h2>
        <table class="meta">
          <tr><td class="meta-key">Amount</td><td>BDT ${v.amount || feeAmount}</td></tr>
          <tr><td class="meta-key">Receipt No.</td><td>${v.receipt_no || v.receiptNo || 'REC-2026'}</td></tr>
          <tr><td class="meta-key">Verified On</td><td>${v.verified_at || new Date().toLocaleDateString()}</td></tr>
        </table>

        <p>You’re all set! We will contact you again once your committee and country allocations are published.</p>
        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">View Your Status</a></p>
        <p class="small" style="text-align:center;">(If button above fails: ${portalUrl})</p>
      `;
      break;

    case 'allocation_delegate':
      bodyContent = `
        <h1>Your Allocation</h1>
        <p>Congratulations ${name}!</p>
        <p>You have been allocated to:</p>

        <table class="meta">
          <tr><td class="meta-key">Committee</td><td>${v.committee || v.committeeId || 'UNGA'}</td></tr>
          <tr><td class="meta-key">Country / Position</td><td>${v.country || v.countryCode || 'United States'}</td></tr>
        </table>

        <h2>Resources</h2>
        <ul class="resources-list">
          <li><a href="${v.study_guide_url || `${portalUrl}/resources`}">Study Guide</a></li>
          <li><a href="${v.agenda_url || `${portalUrl}/resources`}">Agenda</a></li>
          <li><a href="${v.rop_url || `${portalUrl}/resources`}">Rules of Procedure</a></li>
          <li><a href="${v.coc_url || `${portalUrl}/resources`}">Code of Conduct</a></li>
          <li><a href="${v.schedule_url || `${portalUrl}/resources`}">Conference Schedule</a></li>
          <li>Venue: ${v.venue || 'BAIUST Main Campus Auditorium, Cumilla Cantonment'}</li>
          <li>Accommodation: ${v.accommodation || 'On-campus Residence Hall / Partner Hotel'}</li>
        </ul>

        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">Open Delegate Portal</a></p>
        <p class="small" style="text-align:center;">(Portal URL: ${portalUrl})</p>

        <p>We look forward to seeing you at BAIUST MUN 2026!</p>
      `;
      break;

    case 'welcome_head':
      bodyContent = `
        <h1>Greetings, ${v.head_name || name}!</h1>
        <p>Your institution’s delegation request has been approved. Please log in, complete your roster, and follow the next steps.</p>

        <h2>Portal Credentials</h2>
        <table class="meta">
          <tr><td class="meta-key">Username</td><td>${email}</td></tr>
          <tr><td class="meta-key">Temporary Password</td><td><code>${tempPassword}</code></td></tr>
          <tr><td class="meta-key">Login URL</td><td><a href="${portalUrl}">${portalUrl}</a></td></tr>
        </table>

        <h2>Fee Structure</h2>
        <p>Per-delegate fee: <strong>BDT ${v.fee_per_person || '1,500'}</strong></p>
        <p>Submit your complete roster by <strong>${v.roster_deadline || feeDeadline}</strong> so we can generate your invoice.</p>

        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">Build Delegation Roster</a></p>
        <p class="small" style="text-align:center;">(Portal URL: ${portalUrl})</p>
        <p class="small">Need help? Contact us at secretariat@mun.baiust.edu.bd.</p>
      `;
      break;

    case 'invoice_delegation':
      bodyContent = `
        <h1>Delegation Invoice</h1>
        <p>Hi ${v.head_name || name},</p>
        <p>We’ve reviewed your roster and generated the invoice below.</p>

        <h2>Invoice Details</h2>
        <table class="meta">
          <tr><td class="meta-key">Institution</td><td>${v.delegation_name || v.delegationName || 'Delegation'}</td></tr>
          <tr><td class="meta-key">Participants</td><td>${v.delegate_count || v.delegateCount || 5}</td></tr>
          <tr><td class="meta-key">Fee per Participant</td><td>BDT ${v.fee_per_person || '1,500'}</td></tr>
          <tr><td class="meta-key">Total Due</td><td><strong>BDT ${v.total_due || feeAmount}</strong></td></tr>
          <tr><td class="meta-key">Payment Deadline</td><td>${feeDeadline}</td></tr>
        </table>

        <h2>Payment Channels</h2>
        <p>Use <strong>bKash</strong> or <strong>Bank Transfer</strong>, then upload one Transaction ID for the entire delegation.</p>

        <h3>bKash / Nagad</h3>
        <p>Merchant Number: <strong>${bkashNumber}</strong></p>

        <h3>Bank Transfer</h3>
        <table class="meta">
          <tr><td class="meta-key">Bank</td><td>${bankName}</td></tr>
          <tr><td class="meta-key">Account Name</td><td>${bankAccountName}</td></tr>
          <tr><td class="meta-key">Account Number</td><td>${bankAccountNumber}</td></tr>
          <tr><td class="meta-key">SWIFT Code</td><td>${bankSwift}</td></tr>
        </table>

        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">Submit Payment Proof</a></p>
        <p class="small" style="text-align:center;">(Portal URL: ${portalUrl})</p>
      `;
      break;

    case 'payment_submitted_delegation':
      bodyContent = `
        <h1>Payment Submitted</h1>
        <p>Dear ${v.head_name || name},</p>
        <p>We have received the payment details for <strong>${v.delegation_name || v.delegationName || 'your delegation'}</strong>.</p>

        <h2>Summary</h2>
        <table class="meta">
          <tr><td class="meta-key">Total Amount</td><td>BDT ${v.total_due || feeAmount}</td></tr>
          <tr><td class="meta-key">Method</td><td>${v.method || 'bKash / Bank Transfer'}</td></tr>
          <tr><td class="meta-key">Transaction ID</td><td>${v.txn_id || v.txnId || 'N/A'}</td></tr>
          <tr><td class="meta-key">Submitted At</td><td>${v.submitted_at || new Date().toLocaleString()}</td></tr>
        </table>

        <p>We’ll verify and confirm within 48 hours.</p>
      `;
      break;

    case 'payment_verified_delegation':
      bodyContent = `
        <h1>Payment Verified</h1>
        <p>Hi ${v.head_name || name},</p>
        <p>Your delegation’s payment of <strong>BDT ${v.total_due || feeAmount}</strong> has been verified. All listed delegates will shortly receive their individual portal credentials.</p>

        <h2>Receipt</h2>
        <table class="meta">
          <tr><td class="meta-key">Receipt No.</td><td>${v.receipt_no || v.receiptNo || 'REC-DEL-2026'}</td></tr>
          <tr><td class="meta-key">Verified On</td><td>${v.verified_at || new Date().toLocaleDateString()}</td></tr>
        </table>

        <p>Thank you for completing this step.</p>
        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">Open Delegation Portal</a></p>
      `;
      break;

    case 'allocation_delegation_summary':
      bodyContent = `
        <h1>Allocations Published</h1>
        <p>Dear ${v.head_name || name},</p>
        <p>The committees and countries for your delegation have been assigned as follows:</p>

        ${v.allocation_table_html || v.allocationTableHtml || `
          <table class="meta" border="1" cellpadding="6" style="border-collapse:collapse; border: 1px solid #e5e7eb;">
            <tr style="background:#F7F9FC;"><th>Name</th><th>Committee</th><th>Country</th></tr>
            <tr><td>Roster Members</td><td>Assigned Committees</td><td>Allocated Countries</td></tr>
          </table>
        `}

        <p>Each delegate has been notified individually. If you have any concerns, contact us within 48 hours.</p>
        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">View Details in Portal</a></p>
        <p class="small" style="text-align:center;">(Portal URL: ${portalUrl})</p>
      `;
      break;

    case 'payment_rejected_delegate':
    case 'payment_rejected_delegation':
      bodyContent = `
        <h1>Payment Rejected</h1>
        <p>Hi ${name},</p>
        <p>Unfortunately, we could not verify the payment you submitted for BDT ${feeAmount}.</p>

        <h2>Reason</h2>
        <p style="background:#fff3cd;border:1px solid #ffecb5;padding:12px;border-radius:4px;color:#856404;">
          ${v.rejection_reason || v.rejectionReason || 'Transaction ID not found or payment amount mismatch. Please re-check your payment slip.'}
        </p>

        <p>Please review your transaction details and resubmit via the Portal.</p>
        <p style="text-align:center;margin:32px 0"><a class="button" href="${portalUrl}">Update Payment Details</a></p>
        <p class="small" style="text-align:center;">(Portal URL: ${portalUrl})</p>
      `;
      break;

    case 'secretariat_invite':
      bodyContent = `
        <h1>Secretariat Executive Invitation</h1>
        <p>Welcome to the Secretariat Executive Board of BAIUST MUN 2026!</p>
        <p>You have been assigned the role: <strong>${v.role || 'Secretariat Executive Member'}</strong>.</p>
        <p>Please click the button below to set your password and access the Secretariat Administration Portal.</p>
        <p style="text-align:center;margin:32px 0"><a class="button" href="${v.resetLink || portalUrl}">Set Password & Login</a></p>
        <p class="small" style="text-align:center;">(Direct Link: ${v.resetLink || portalUrl})</p>
      `;
      break;

    default:
      bodyContent = `<p>${v.message || 'Thank you for participating in BAIUST MUN 2026.'}</p>`;
  }

  return `
    <!DOCTYPE html>
    <html>
      ${globalHead}
      <body>
        <div class="card">
          ${bodyContent}
          <hr />
          <p class="small" style="text-align:center; margin-bottom: 0;">
            Bangladesh Army International University of Science and Technology (BAIUST)<br />
            Model United Nations Conference 2026 | Cumilla Cantonment, Bangladesh<br />
            Support: <a href="mailto:secretariat@mun.baiust.edu.bd">secretariat@mun.baiust.edu.bd</a>
          </p>
        </div>
      </body>
    </html>
  `;
}

