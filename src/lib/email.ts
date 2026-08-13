export type Template =
  | 'welcome'
  | 'payment_submitted'
  | 'payment_verified'
  | 'payment_rejected'
  | 'allocation'
  | 'ebm_received'
  | 'ebm_approved'
  | 'ebm_rejected'
  | 'ebm_assigned'
  | 'delegate_status_update'
  | 'announcement';

export interface WelcomeDelegateVars {
  delegateName: string;
  email: string;
  role: string;
  institution: string;
}

export interface PaymentSubmittedVars {
  delegateName: string;
  amount: number;
  trxId: string;
  paymentMethod: string;
}

export interface PaymentVerifiedVars {
  delegateName: string;
  amount: number;
  trxId: string;
  paymentMethod: string;
  verifiedAt: string;
  invoiceUrl?: string;
}

export interface PaymentRejectedVars {
  delegateName: string;
  amount: number;
  trxId: string;
  reason: string;
}

export interface AllocationVars {
  delegateName: string;
  committeeCode: string;
  committeeName: string;
  country: string;
  seatRole: string;
  badgeSerial: string;
  isUpdate?: boolean;
}

export interface EbmApplicationReceivedVars {
  applicantName: string;
  preferredCommittees: string[];
}

export interface EbmApplicationApprovedVars {
  applicantName: string;
  assignedRole?: string;
}

export interface EbmApplicationRejectedVars {
  applicantName: string;
  reason?: string;
}

export interface EbmAssignedVars {
  applicantName: string;
  committeeCode: string;
  committeeName: string;
  position: string;
}

export interface DelegateStatusUpdateVars {
  applicantName: string;
  status: string;
  notes?: string;
}

export interface GeneralAnnouncementVars {
  recipientName: string;
  title: string;
  message: string;
}

export interface TemplateVarsMap {
  welcome: WelcomeDelegateVars;
  payment_submitted: PaymentSubmittedVars;
  payment_verified: PaymentVerifiedVars;
  payment_rejected: PaymentRejectedVars;
  allocation: AllocationVars;
  ebm_received: EbmApplicationReceivedVars;
  ebm_approved: EbmApplicationApprovedVars;
  ebm_rejected: EbmApplicationRejectedVars;
  ebm_assigned: EbmAssignedVars;
  delegate_status_update: DelegateStatusUpdateVars;
  announcement: GeneralAnnouncementVars;
}

export interface EmailRenderResult {
  subject: string;
  bodyText: string;
  htmlBody: string;
}

export interface EmailSendOptions<T extends Template> {
  to: string;
  template: T;
  vars: TemplateVarsMap[T];
}

/**
 * Builds standard email layout HTML wrapper with BAIUSTMUN 2026 branding.
 */
function wrapHtmlLayout(title: string, innerHtml: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #173B7A; padding: 24px; text-align: center; color: #ffffff;">
        <img src="https://baiustmun.org/dark.svg" alt="BAIUSTMUN 2026" style="height: 48px; margin-bottom: 8px;" />
        <h2 style="margin: 0; font-size: 20px; font-weight: 800; color: #ffffff;">${title}</h2>
        <p style="margin: 4px 0 0; font-size: 11px; color: #C9A227; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
          BAIUST Model United Nations 2026
        </p>
      </div>
      <div style="padding: 24px; color: #1f2937; line-height: 1.6; font-size: 14px;">
        ${innerHtml}
      </div>
      <div style="background-color: #f9fafb; padding: 16px 24px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280;">
        <p style="margin: 0 0 4px; font-weight: 600;">BAIUSTMUN 2026 Secretariat Board</p>
        <p style="margin: 0;">BAIUST, Cumilla 3501 • November 7-9, 2026</p>
      </div>
    </div>
  `.trim();
}

/**
 * Renders structured email templates with guaranteed type safety.
 */
export function renderEmailTemplate<T extends Template>(
  template: T,
  vars: TemplateVarsMap[T]
): EmailRenderResult {
  switch (template) {
    case 'welcome': {
      const v = vars as WelcomeDelegateVars;
      const subject = '[BAIUSTMUN 2026] Welcome to BAIUST Model United Nations 2026';
      const bodyText = `Dear ${v.delegateName},\n\nWelcome to BAIUSTMUN 2026! Your account (${v.email}) as a ${v.role} representing ${v.institution} has been created successfully.\n\nBest regards,\nBAIUSTMUN 2026 Secretariat`;
      const htmlBody = wrapHtmlLayout(
        'Account Registered',
        `<p>Dear <strong>${v.delegateName}</strong>,</p>
         <p>Welcome to <strong>BAIUSTMUN 2026</strong>! Your account has been registered successfully.</p>
         <div style="background-color: #f0f5ff; border: 1px solid #d9e3ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Email:</strong> ${v.email}</p>
           <p style="margin: 0 0 8px;"><strong>Role:</strong> ${v.role}</p>
           <p style="margin: 0;"><strong>Institution:</strong> ${v.institution}</p>
         </div>
         <p>Log in to your portal to complete your registration details and fee clearance.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'payment_submitted': {
      const v = vars as PaymentSubmittedVars;
      const subject = `[BAIUSTMUN 2026] Payment Submitted: BDT ${v.amount.toLocaleString()}`;
      const bodyText = `Dear ${v.delegateName},\n\nWe have received your payment submission of BDT ${v.amount.toLocaleString()} via ${v.paymentMethod} (TrxID: ${v.trxId}). The Treasury team is reviewing your transaction.\n\nBest regards,\nBAIUSTMUN 2026 Treasury Desk`;
      const htmlBody = wrapHtmlLayout(
        'Payment Under Review',
        `<p>Dear <strong>${v.delegateName}</strong>,</p>
         <p>We have received your payment submission for <strong>BAIUSTMUN 2026</strong>.</p>
         <div style="background-color: #fffbeb; border: 1px solid #fde68a; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Amount:</strong> BDT ${v.amount.toLocaleString()}</p>
           <p style="margin: 0 0 8px;"><strong>Payment Method:</strong> ${v.paymentMethod}</p>
           <p style="margin: 0;"><strong>Transaction ID:</strong> ${v.trxId}</p>
         </div>
         <p>Our Treasury team will verify the payment within 24-48 hours.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'payment_verified': {
      const v = vars as PaymentVerifiedVars;
      const subject = `[BAIUSTMUN 2026] Payment Verified: BDT ${v.amount.toLocaleString()}`;
      const bodyText = `Dear ${v.delegateName},\n\nYour payment of BDT ${v.amount.toLocaleString()} (TrxID: ${v.trxId}) for BAIUSTMUN 2026 has been VERIFIED!\n\nBest regards,\nBAIUSTMUN 2026 Treasury Desk`;
      const htmlBody = wrapHtmlLayout(
        'Payment Confirmed',
        `<p>Dear <strong>${v.delegateName}</strong>,</p>
         <p>Great news! Your payment for <strong>BAIUSTMUN 2026</strong> has been officially verified.</p>
         <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Amount Paid:</strong> BDT ${v.amount.toLocaleString()}</p>
           <p style="margin: 0 0 8px;"><strong>Transaction ID:</strong> ${v.trxId}</p>
           <p style="margin: 0;"><strong>Verification Date:</strong> ${v.verifiedAt}</p>
         </div>
         <p>You are now cleared for committee seat allocation.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'payment_rejected': {
      const v = vars as PaymentRejectedVars;
      const subject = `[BAIUSTMUN 2026] Payment Action Required (TrxID: ${v.trxId})`;
      const bodyText = `Dear ${v.delegateName},\n\nWe could not verify your payment submission of BDT ${v.amount.toLocaleString()} (TrxID: ${v.trxId}). Reason: ${v.reason}.\n\nPlease resubmit in Payment Centre.`;
      const htmlBody = wrapHtmlLayout(
        'Payment Action Required',
        `<p>Dear <strong>${v.delegateName}</strong>,</p>
         <p>We were unable to verify your payment transaction for <strong>BAIUSTMUN 2026</strong>.</p>
         <div style="background-color: #fef2f2; border: 1px solid #fecaca; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Submitted TrxID:</strong> ${v.trxId}</p>
           <p style="margin: 0;"><strong>Reason:</strong> ${v.reason}</p>
         </div>
         <p>Please log in to your Payment Centre and resubmit your valid transaction details.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'allocation': {
      const v = vars as AllocationVars;
      const actionTitle = v.isUpdate ? 'Seat Allocation Updated' : 'Official Seat Assignment';
      const subject = `[BAIUSTMUN 2026] ${actionTitle}: ${v.committeeCode} - ${v.country}`;
      const bodyText = `Dear ${v.delegateName},\n\nCongratulations! You have been allocated to ${v.committeeName} (${v.committeeCode}) representing ${v.country} as ${v.seatRole} for BAIUSTMUN 2026.\nBadge Serial: ${v.badgeSerial}`;
      const htmlBody = wrapHtmlLayout(
        actionTitle,
        `<p>Dear <strong>${v.delegateName}</strong>,</p>
         <p>The Secretariat of <strong>BAIUSTMUN 2026</strong> is pleased to confirm your committee seat assignment:</p>
         <div style="background-color: #f0f5ff; border: 1px solid #d9e3ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Committee:</strong> ${v.committeeName} (${v.committeeCode})</p>
           <p style="margin: 0 0 8px;"><strong>Representation:</strong> ${v.country}</p>
           <p style="margin: 0 0 8px;"><strong>Role:</strong> ${v.seatRole}</p>
           <p style="margin: 0;"><strong>Badge Serial:</strong> ${v.badgeSerial}</p>
         </div>
         <p>Log in to your Delegate Portal to view your Accreditation Pass and study guide resources.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'ebm_received': {
      const v = vars as EbmApplicationReceivedVars;
      const subject = '[BAIUSTMUN 2026] Executive Board Application Received';
      const bodyText = `Dear ${v.applicantName},\n\nThank you for applying for Executive Board at BAIUSTMUN 2026. Your preferred committees (${v.preferredCommittees.join(', ')}) are under review.`;
      const htmlBody = wrapHtmlLayout(
        'EBM Application Received',
        `<p>Dear <strong>${v.applicantName}</strong>,</p>
         <p>Thank you for submitting your Executive Board application for <strong>BAIUSTMUN 2026</strong>.</p>
         <p>Preferred Committees: <strong>${v.preferredCommittees.join(', ')}</strong></p>
         <p>The Executive Directorate will review your application and CV shortly.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'ebm_approved': {
      const v = vars as EbmApplicationApprovedVars;
      const subject = '[BAIUSTMUN 2026] Executive Board Application Approved!';
      const bodyText = `Dear ${v.applicantName},\n\nCongratulations! Your application to serve on the Executive Board for BAIUSTMUN 2026 has been APPROVED.`;
      const htmlBody = wrapHtmlLayout(
        'EBM Application Approved',
        `<p>Dear <strong>${v.applicantName}</strong>,</p>
         <p>We are thrilled to inform you that your Executive Board application for <strong>BAIUSTMUN 2026</strong> has been <strong>APPROVED</strong>!</p>
         <p>You will receive a follow-up notice once your committee and dais position are assigned.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'ebm_rejected': {
      const v = vars as EbmApplicationRejectedVars;
      const subject = '[BAIUSTMUN 2026] Executive Board Application Update';
      const bodyText = `Dear ${v.applicantName},\n\nThank you for applying for Executive Board at BAIUSTMUN 2026. Due to high demand, we are unable to offer you a dais position at this edition.`;
      const htmlBody = wrapHtmlLayout(
        'EBM Application Update',
        `<p>Dear <strong>${v.applicantName}</strong>,</p>
         <p>Thank you for your interest in serving on the Executive Board for <strong>BAIUSTMUN 2026</strong>.</p>
         <p>Due to high competition, we are unable to offer you a dais seat for this edition. You are warmly invited to register as an Individual Delegate or Head of Delegation.</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'ebm_assigned': {
      const v = vars as EbmAssignedVars;
      const subject = `[BAIUSTMUN 2026] Executive Board Assignment: ${v.committeeCode} - ${v.position}`;
      const bodyText = `Dear ${v.applicantName},\n\nYou have been assigned as ${v.position} for ${v.committeeName} (${v.committeeCode}) at BAIUSTMUN 2026.`;
      const htmlBody = wrapHtmlLayout(
        'EBM Dais Assignment Confirmed',
        `<p>Dear <strong>${v.applicantName}</strong>,</p>
         <p>The Secretariat of <strong>BAIUSTMUN 2026</strong> is honored to confirm your dais committee assignment:</p>
         <div style="background-color: #f0f5ff; border: 1px solid #d9e3ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
           <p style="margin: 0 0 8px;"><strong>Committee:</strong> ${v.committeeName} (${v.committeeCode})</p>
           <p style="margin: 0;"><strong>Dais Position:</strong> ${v.position}</p>
         </div>`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'delegate_status_update': {
      const v = vars as DelegateStatusUpdateVars;
      const subject = `[BAIUSTMUN 2026] Delegate Application Status: ${v.status}`;
      const bodyText = `Dear ${v.applicantName},\n\nYour delegate application status for BAIUSTMUN 2026 has been updated to ${v.status}. Notes: ${v.notes || 'N/A'}`;
      const htmlBody = wrapHtmlLayout(
        'Application Status Update',
        `<p>Dear <strong>${v.applicantName}</strong>,</p>
         <p>Your delegate application status for <strong>BAIUSTMUN 2026</strong> has been updated to: <strong>${v.status}</strong>.</p>
         ${v.notes ? `<p style="background-color: #f9fafb; padding: 12px; border-radius: 6px;"><strong>Secretariat Notes:</strong> ${v.notes}</p>` : ''}`
      );
      return { subject, bodyText, htmlBody };
    }

    case 'announcement': {
      const v = vars as GeneralAnnouncementVars;
      const subject = `[BAIUSTMUN 2026] ${v.title}`;
      const bodyText = `Dear ${v.recipientName},\n\n${v.message}\n\nWarm regards,\nBAIUSTMUN 2026 Secretariat`;
      const htmlBody = wrapHtmlLayout(
        v.title,
        `<p>Dear <strong>${v.recipientName}</strong>,</p>
         <p style="white-space: pre-line;">${v.message}</p>`
      );
      return { subject, bodyText, htmlBody };
    }

    default:
      throw new Error(`Unsupported email template: ${template}`);
  }
}

/**
 * Dispatch function for sending email alerts with strict type checking.
 */
export async function sendEmail<T extends Template>(options: EmailSendOptions<T>): Promise<EmailRenderResult> {
  const rendered = renderEmailTemplate(options.template, options.vars);
  console.log(`[Email Dispatcher] Sending email to ${options.to}:`, rendered.subject);
  return rendered;
}
