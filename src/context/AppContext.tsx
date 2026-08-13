import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Application,
  Payment,
  Committee,
  Allocation,
  Delegation,
  Resource,
  DocumentUpload,
  NotificationItem,
  SupportTicket,
  EmailLog,
  UserStatus,
  PaymentStatus,
  PaymentMethod,
  EbmApplication,
  ExecutiveBoardMember,
  DelegateRosterMember,
} from '../types';
import {
  INITIAL_COMMITTEES,
  INITIAL_APPLICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_ALLOCATIONS,
  INITIAL_DELEGATIONS,
  INITIAL_RESOURCES,
  INITIAL_DOCUMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TICKETS,
  INITIAL_EMAIL_LOGS,
  INITIAL_PRICING_RULES,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_EBM_APPLICATIONS,
  INITIAL_EXECUTIVE_BOARD,
} from '../data/mockData';
import { PricingRule, PaymentSettings } from '../types';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface AppContextType {
  committees: Committee[];
  applications: Application[];
  payments: Payment[];
  allocations: Allocation[];
  delegations: Delegation[];
  resources: Resource[];
  documents: DocumentUpload[];
  notifications: NotificationItem[];
  tickets: SupportTicket[];
  emailLogs: EmailLog[];
  pricingRules: PricingRule[];
  paymentSettings: PaymentSettings;
  ebmApplications: EbmApplication[];
  executiveBoard: ExecutiveBoardMember[];
  toasts: ToastMessage[];
  isLoading: boolean;
  refreshData: () => void;
  addToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
  removeToast: (id: string) => void;
  sendEmailAlert: (emailData: Omit<EmailLog, 'id' | 'sentAt' | 'status'>) => EmailLog;

  // EBM Handlers
  submitEbmApplicationPublic: (data: Omit<EbmApplication, 'id' | 'status' | 'origin' | 'submittedAt'>) => EbmApplication;
  reviewEbmApplication: (appId: string, action: 'approve' | 'reject', comments?: string) => void;
  assignEbmCommittee: (uid: string, committeeId: string, position: string, accommodation?: string) => void;
  
  // Dynamic Pricing & Payment Settings
  calculateFee: (params: {
    applicantType: 'SINGLE' | 'DELEGATION';
    isInternational?: boolean;
    delegationId?: string;
  }) => { fee: number | null; currency: 'BDT' | 'USD'; tier: string };
  setCustomDelegationFee: (delegationId: string, customFeeBDT: number) => void;
  updatePricingRule: (ruleId: string, updatedRule: Partial<PricingRule>) => void;
  updatePaymentSettings: (settings: Partial<PaymentSettings>) => void;

  // Handlers
  submitApplication: (appData: Omit<Application, 'id' | 'status' | 'submittedAt' | 'updatedAt'>) => Application;
  updateApplicationStatus: (appId: string, status: UserStatus, notes?: string, tier?: 'EARLY' | 'REGULAR' | 'LATE') => void;
  approveDelegateApplication: (appId: string, tier: 'EARLY' | 'REGULAR' | 'LATE', notes?: string) => void;
  submitDelegationRoster: (delegationId: string, roster: DelegateRosterMember[]) => void;
  issueDelegationInvoice: (delegationId: string, tier: 'EARLY' | 'REGULAR' | 'LATE', customFeePerPerson?: number) => void;
  submitPayment: (payData: {
    userId: string;
    userName: string;
    userEmail: string;
    amount: number;
    currency?: 'BDT' | 'USD';
    method: PaymentMethod;
    transactionId: string;
    senderPhoneOrAccount?: string;
    senderAccount?: string;
    depositorName?: string;
    paymentDate?: string;
    receiptUrl?: string;
    regId?: string;
  }) => Payment;
  verifyPayment: (paymentId: string, status: PaymentStatus, notes?: string) => void;
  createAllocation: (allocData: Omit<Allocation, 'id' | 'allocatedAt' | 'checkedIn'>) => Allocation;
  updateAllocation: (allocId: string, allocData: Partial<Allocation>) => void;
  generateSingleBadge: (allocId: string) => Allocation | null;
  generateBulkBadges: () => { count: number };
  autoAllocateAllPending: () => { count: number };
  checkInDelegateByQr: (qrCode: string) => { success: boolean; delegateName?: string; message: string };
  uploadDocument: (doc: Omit<DocumentUpload, 'id' | 'uploadedAt' | 'status'>) => void;
  addCommittee: (committee: Omit<Committee, 'id' | 'filledSeats'>) => void;
  addResource: (res: Omit<Resource, 'id' | 'downloadCount' | 'updatedAt'>) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  addTicketMessage: (ticketId: string, senderName: string, role: 'USER' | 'SECRETARIAT', text: string) => void;
  createSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'messages'>, initialText: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

let idCounter = 0;
const genId = (prefix: string) => {
  idCounter = (idCounter + 1) % 1000000;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}-${idCounter}`;
};

const safeParseArray = <T extends { id?: string }>(key: string, fallback: T[]): T[] => {
  try {
    const s = localStorage.getItem(key);
    if (!s) return fallback;
    const parsed = JSON.parse(s);
    if (!Array.isArray(parsed)) return fallback;
    const seenIds = new Set<string>();
    const result = parsed.map((item, idx) => {
      if (item && item.id) {
        if (seenIds.has(item.id)) {
          const uniqueId = `${item.id}-${idx}-${Math.random().toString(36).substring(2, 6)}`;
          return { ...item, id: uniqueId };
        }
        seenIds.add(item.id);
      }
      return item;
    });
    // Ensure missing fallback seed items are merged
    fallback.forEach((fItem) => {
      if (fItem && fItem.id && !seenIds.has(fItem.id)) {
        result.push(fItem);
        seenIds.add(fItem.id);
      }
    });
    return result;
  } catch {
    return fallback;
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Initial data loading pulse simulation
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };

  const [committees, setCommittees] = useState<Committee[]>(() =>
    safeParseArray('bm_committees', INITIAL_COMMITTEES)
  );

  const [applications, setApplications] = useState<Application[]>(() =>
    safeParseArray('bm_applications', INITIAL_APPLICATIONS)
  );

  const [payments, setPayments] = useState<Payment[]>(() =>
    safeParseArray('bm_payments', INITIAL_PAYMENTS)
  );

  const [allocations, setAllocations] = useState<Allocation[]>(() =>
    safeParseArray('bm_allocations', INITIAL_ALLOCATIONS)
  );

  const [delegations, setDelegations] = useState<Delegation[]>(() =>
    safeParseArray('bm_delegations', INITIAL_DELEGATIONS)
  );

  const [resources, setResources] = useState<Resource[]>(() =>
    safeParseArray('bm_resources', INITIAL_RESOURCES)
  );

  const [documents, setDocuments] = useState<DocumentUpload[]>(() =>
    safeParseArray('bm_documents', INITIAL_DOCUMENTS)
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    safeParseArray('bm_notifications', INITIAL_NOTIFICATIONS)
  );

  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    safeParseArray('bm_tickets', INITIAL_TICKETS)
  );

  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(() =>
    safeParseArray('bm_email_logs', INITIAL_EMAIL_LOGS)
  );

  const [pricingRules, setPricingRules] = useState<PricingRule[]>(() =>
    safeParseArray('bm_pricing_rules', INITIAL_PRICING_RULES)
  );

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(() => {
    try {
      const s = localStorage.getItem('bm_payment_settings');
      return s ? JSON.parse(s) : INITIAL_PAYMENT_SETTINGS;
    } catch {
      return INITIAL_PAYMENT_SETTINGS;
    }
  });

  const [ebmApplications, setEbmApplications] = useState<EbmApplication[]>(() =>
    safeParseArray('bm_ebm_applications', INITIAL_EBM_APPLICATIONS)
  );

  const [executiveBoard, setExecutiveBoard] = useState<ExecutiveBoardMember[]>(() =>
    safeParseArray('bm_executive_board', INITIAL_EXECUTIVE_BOARD)
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => localStorage.setItem('bm_committees', JSON.stringify(committees)), [committees]);
  useEffect(() => localStorage.setItem('bm_applications', JSON.stringify(applications)), [applications]);
  useEffect(() => localStorage.setItem('bm_payments', JSON.stringify(payments)), [payments]);
  useEffect(() => localStorage.setItem('bm_allocations', JSON.stringify(allocations)), [allocations]);
  useEffect(() => localStorage.setItem('bm_delegations', JSON.stringify(delegations)), [delegations]);
  useEffect(() => localStorage.setItem('bm_resources', JSON.stringify(resources)), [resources]);
  useEffect(() => localStorage.setItem('bm_documents', JSON.stringify(documents)), [documents]);
  useEffect(() => localStorage.setItem('bm_notifications', JSON.stringify(notifications)), [notifications]);
  useEffect(() => localStorage.setItem('bm_tickets', JSON.stringify(tickets)), [tickets]);
  useEffect(() => localStorage.setItem('bm_email_logs', JSON.stringify(emailLogs)), [emailLogs]);
  useEffect(() => localStorage.setItem('bm_pricing_rules', JSON.stringify(pricingRules)), [pricingRules]);
  useEffect(() => localStorage.setItem('bm_payment_settings', JSON.stringify(paymentSettings)), [paymentSettings]);
  useEffect(() => localStorage.setItem('bm_ebm_applications', JSON.stringify(ebmApplications)), [ebmApplications]);
  useEffect(() => localStorage.setItem('bm_executive_board', JSON.stringify(executiveBoard)), [executiveBoard]);

  const submitEbmApplicationPublic = (
    data: Omit<EbmApplication, 'id' | 'status' | 'origin' | 'submittedAt'>
  ): EbmApplication => {
    const newApp: EbmApplication = {
      ...data,
      id: genId('ebm-app'),
      status: 'pending',
      origin: 'self',
      submittedAt: new Date().toISOString(),
    };
    setEbmApplications((prev) => [newApp, ...prev]);

    // Send applicant confirmation email
    const subject = '[BAIUSTMUN 2026] Executive Board Application Received';
    const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #173B7A; color: white; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026 Secretariat</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fcd34d;">Executive Board Application Received</p>
      </div>
      <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
        <p>Dear <strong>${data.applicantName}</strong>,</p>
        <p>Thank you for submitting your application to serve on the Executive Board for BAIUST Model United Nations 2026.</p>
        <div style="background-color: #f3f4f6; border-left: 4px solid #173B7A; padding: 16px; margin: 20px 0; border-radius: 6px;">
          <p style="margin: 0 0 8px;"><strong>Preferred Committees:</strong> ${data.preferredCommittees.join(', ')}</p>
          <p style="margin: 0 0 8px;"><strong>Institution:</strong> ${data.institution}</p>
          <p style="margin: 0;"><strong>Status:</strong> Pending Secretariat Review</p>
        </div>
        <p>The Secretariat Review Directorate will carefully assess your credentials and past MUN experience. You can monitor your application status directly from your portal dashboard.</p>
        <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Director General & Secretariat</strong><br>BAIUSTMUN 2026</p>
      </div>
    </div>`;

    sendEmailAlert({
      recipientEmail: data.applicantEmail,
      recipientName: data.applicantName,
      userId: data.applicantUid,
      subject,
      bodyHtml,
      bodyText: `Dear ${data.applicantName}, Your Executive Board Application has been received and is pending Secretariat Review.`,
      category: 'APPLICATION_STATUS',
    });

    // Notify user in-app
    const notif: NotificationItem = {
      id: genId('notif'),
      userId: data.applicantUid,
      title: 'EBM Application Submitted',
      message: 'Your Executive Board Member application has been received and is under Secretariat Review.',
      type: 'INFO',
      read: false,
      createdAt: new Date().toISOString(),
      linkUrl: '/dashboard',
    };
    setNotifications((n) => [notif, ...n]);

    addToast('success', 'EBM Application Submitted!', 'Secretariat will review your application shortly.');
    return newApp;
  };

  const reviewEbmApplication = (appId: string, action: 'approve' | 'reject', comments?: string) => {
    setEbmApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          const isApprove = action === 'approve';
          const updatedStatus = isApprove ? 'approved' : 'rejected';
          const updatedApp: EbmApplication = {
            ...app,
            status: updatedStatus,
            reviewedBy: 'Secretariat Review Desk',
            reviewedAt: new Date().toISOString(),
            comments: comments || app.comments,
          };

          // If approved, update user role & create EB member record
          if (isApprove) {
            // Update user role in localStorage / state
            try {
              const savedUsers = localStorage.getItem('baiust_mun_users');
              if (savedUsers) {
                const parsedUsers = JSON.parse(savedUsers);
                const updatedUsers = parsedUsers.map((u: any) => {
                  if (u.id === app.applicantUid || u.email === app.applicantEmail) {
                    const roles = new Set(u.roles || []);
                    roles.add('EXEC_BOARD');
                    return { ...u, roles: Array.from(roles), status: 'APPROVED' };
                  }
                  return u;
                });
                localStorage.setItem('baiust_mun_users', JSON.stringify(updatedUsers));
              }
            } catch (e) {
              console.error('Failed updating user role in localStorage:', e);
            }

            // Create EB member record if not exists
            setExecutiveBoard((prevEb) => {
              const exists = prevEb.some((m) => m.uid === app.applicantUid || m.email === app.applicantEmail);
              if (!exists) {
                const newMember: ExecutiveBoardMember = {
                  id: genId('ebm'),
                  uid: app.applicantUid,
                  name: app.applicantName,
                  email: app.applicantEmail,
                  institution: app.institution,
                  country: app.country,
                  status: 'invited',
                  createdAt: new Date().toISOString(),
                };
                return [newMember, ...prevEb];
              }
              return prevEb;
            });

            // Email & Notification for Approval
            const subject = '[BAIUSTMUN 2026] Executive Board Application Approved – Await Assignment';
            const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
              <div style="background-color: #065f46; color: white; padding: 24px; text-align: center;">
                <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026 Secretariat</h2>
                <p style="margin: 4px 0 0; font-size: 12px; color: #a7f3d0;">Executive Board Application Approved</p>
              </div>
              <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
                <p>Dear <strong>${app.applicantName}</strong>,</p>
                <p>We are delighted to inform you that your application to serve on the Executive Board for BAIUSTMUN 2026 has been <strong>APPROVED</strong>!</p>
                <div style="background-color: #ecfdf5; border-left: 4px solid #059669; padding: 16px; margin: 20px 0; border-radius: 6px;">
                  <p style="margin: 0 0 8px;"><strong>Status:</strong> Approved Executive Board Member</p>
                  <p style="margin: 0 0 8px;"><strong>Next Step:</strong> Re-login to activate your Executive Board claims and await Committee Assignment.</p>
                  ${comments ? `<p style="margin: 0;"><strong>Secretariat Comments:</strong> ${comments}</p>` : ''}
                </div>
                <p>Please log out and log back in to refresh your account permissions. You will receive a separate notification once your committee and position are assigned.</p>
                <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Director General & Secretariat Board</strong><br>BAIUSTMUN 2026</p>
              </div>
            </div>`;

            sendEmailAlert({
              recipientEmail: app.applicantEmail,
              recipientName: app.applicantName,
              userId: app.applicantUid,
              subject,
              bodyHtml,
              bodyText: `Dear ${app.applicantName}, Your Executive Board Application has been APPROVED. Re-login to access your EB permissions.`,
              category: 'APPLICATION_STATUS',
            });

            const notif: NotificationItem = {
              id: genId('notif'),
              userId: app.applicantUid,
              title: 'EBM Application Approved!',
              message: 'Your Executive Board application has been approved! Re-login to view your updated EB permissions.',
              type: 'SUCCESS',
              read: false,
              createdAt: new Date().toISOString(),
              linkUrl: '/dashboard',
            };
            setNotifications((n) => [notif, ...n]);
          } else {
            // Email & Notification for Rejection
            const subject = '[BAIUSTMUN 2026] Executive Board Application Status Update';
            const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
              <div style="background-color: #374151; color: white; padding: 24px; text-align: center;">
                <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026 Secretariat</h2>
                <p style="margin: 4px 0 0; font-size: 12px; color: #d1d5db;">Executive Board Application Update</p>
              </div>
              <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
                <p>Dear <strong>${app.applicantName}</strong>,</p>
                <p>Thank you for applying for an Executive Board position at BAIUST Model United Nations 2026. Due to high competition, we regret to inform you that we are unable to offer you a dais seat at this edition.</p>
                ${comments ? `<div style="background-color: #f3f4f6; padding: 12px; border-radius: 6px; margin: 16px 0;"><p style="margin:0;"><strong>Remarks:</strong> ${comments}</p></div>` : ''}
                <p>We encourage you to join us as an Individual Delegate or Head of Delegation.</p>
                <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Secretariat Board</strong><br>BAIUSTMUN 2026</p>
              </div>
            </div>`;

            sendEmailAlert({
              recipientEmail: app.applicantEmail,
              recipientName: app.applicantName,
              userId: app.applicantUid,
              subject,
              bodyHtml,
              bodyText: `Dear ${app.applicantName}, Thank you for your application to BAIUSTMUN 2026 Executive Board.`,
              category: 'APPLICATION_STATUS',
            });

            const notif: NotificationItem = {
              id: genId('notif'),
              userId: app.applicantUid,
              title: 'EBM Application Update',
              message: 'Your Executive Board application status has been updated.',
              type: 'ALERT',
              read: false,
              createdAt: new Date().toISOString(),
              linkUrl: '/dashboard',
            };
            setNotifications((n) => [notif, ...n]);
          }

          return updatedApp;
        }
        return app;
      })
    );

    addToast('info', 'EBM Application Reviewed', `Application marked as ${action}.`);
  };

  const assignEbmCommittee = (uid: string, committeeId: string, position: string, accommodation?: string) => {
    const commObj = committees.find((c) => c.id === committeeId || c.code === committeeId);
    let targetName = '';
    let targetEmail = '';

    setExecutiveBoard((prev) =>
      prev.map((m) => {
        if (m.uid === uid || m.id === uid) {
          targetName = m.name;
          targetEmail = m.email;
          return {
            ...m,
            committeeId: commObj ? commObj.id : committeeId,
            committeeCode: commObj ? commObj.code : committeeId,
            position,
            accommodation: accommodation || m.accommodation || 'HOSTEL',
            status: 'active',
          };
        }
        return m;
      })
    );

    if (targetEmail) {
      const subject = `[BAIUSTMUN 2026] Executive Board Assignment: ${commObj?.code || committeeId} - ${position}`;
      const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #173B7A; color: white; padding: 24px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026 Secretariat</h2>
          <p style="margin: 4px 0 0; font-size: 12px; color: #fcd34d;">Official Dais Assignment Notice</p>
        </div>
        <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <p>Dear <strong>${targetName}</strong>,</p>
          <p>The Secretariat of BAIUSTMUN 2026 is honored to confirm your dais committee assignment:</p>
          <div style="background-color: #f3f4f6; border-left: 4px solid #173B7A; padding: 16px; margin: 20px 0; border-radius: 6px;">
            <p style="margin: 0 0 8px;"><strong>Committee:</strong> ${commObj?.name || committeeId} (${commObj?.code || committeeId})</p>
            <p style="margin: 0 0 8px;"><strong>Dais Position:</strong> ${position}</p>
            <p style="margin: 0;"><strong>Accommodation:</strong> ${accommodation || 'HOSTEL'}</p>
          </div>
          <p>You can now log in to review delegate allocations and study guide resources in your assigned committee.</p>
          <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Director of Executive Board Affairs</strong><br>BAIUSTMUN 2026</p>
        </div>
      </div>`;

      sendEmailAlert({
        recipientEmail: targetEmail,
        recipientName: targetName,
        userId: uid,
        subject,
        bodyHtml,
        bodyText: `Dear ${targetName}, You have been assigned as ${position} of ${commObj?.code || committeeId}.`,
        category: 'COMMITTEE_ALLOCATION',
      });

      const notif: NotificationItem = {
        id: genId('notif'),
        userId: uid,
        title: 'Executive Board Committee Assigned',
        message: `You are officially assigned as ${position} of ${commObj?.code || committeeId}.`,
        type: 'SUCCESS',
        read: false,
        createdAt: new Date().toISOString(),
        linkUrl: '/resources',
      };
      setNotifications((n) => [notif, ...n]);
    }

    addToast('success', 'EBM Dais Assigned!', `${position} assigned to ${commObj?.code || committeeId}.`);
  };

  const calculateFee = (params: {
    applicantType: 'SINGLE' | 'DELEGATION';
    isInternational?: boolean;
    delegationId?: string;
  }): { fee: number | null; currency: 'BDT' | 'USD'; tier: string } => {
    if (params.isInternational) {
      const intlRule = pricingRules.find((r) => r.audience === 'INTERNATIONAL' && r.active);
      return {
        fee: intlRule ? intlRule.fee : 80,
        currency: 'USD',
        tier: 'INTL',
      };
    }

    if (params.applicantType === 'DELEGATION') {
      const delegation = delegations.find((d) => d.id === params.delegationId || d.name === params.delegationId);
      if (delegation && delegation.customFeeBDT !== undefined) {
        return {
          fee: delegation.customFeeBDT,
          currency: 'BDT',
          tier: 'CUSTOM',
        };
      }
      return {
        fee: null,
        currency: 'BDT',
        tier: 'INVOICE_PENDING',
      };
    }

    // National Single Delegate
    const nowISO = new Date().toISOString();
    const activeNationalRule = pricingRules.find(
      (r) => r.audience === 'NATIONAL' && r.active && nowISO >= r.startsAt && nowISO <= r.endsAt
    );

    if (activeNationalRule) {
      return {
        fee: activeNationalRule.fee,
        currency: 'BDT',
        tier: activeNationalRule.tier || 'NATIONAL',
      };
    }

    // Date fallback
    const month = new Date().getMonth();
    if (month < 6) {
      return { fee: 1500, currency: 'BDT', tier: 'EARLY' };
    } else if (month <= 7) {
      return { fee: 2200, currency: 'BDT', tier: 'REGULAR' };
    } else {
      return { fee: 3000, currency: 'BDT', tier: 'LATE' };
    }
  };

  const setCustomDelegationFee = (delegationId: string, customFeeBDT: number) => {
    let targetHeadId = '';
    let targetName = '';

    setDelegations((prev) =>
      prev.map((d) => {
        if (d.id === delegationId) {
          targetHeadId = d.headId;
          targetName = d.name;
          return { ...d, customFeeBDT, invoiceReady: true };
        }
        return d;
      })
    );

    setApplications((prev) =>
      prev.map((app) => {
        if (app.userId === targetHeadId || app.delegationName === targetName) {
          return {
            ...app,
            calculatedFee: customFeeBDT,
            currency: 'BDT',
            tier: 'CUSTOM',
            updatedAt: new Date().toISOString(),
          };
        }
        return app;
      })
    );

    if (targetHeadId) {
      const notif: NotificationItem = {
        id: genId('notif'),
        userId: targetHeadId,
        title: 'Custom Delegation Invoice Set',
        message: `Secretariat has quoted a custom group fee of BDT ${customFeeBDT.toLocaleString()} for delegation ${targetName}. You can now proceed with payment.`,
        type: 'SUCCESS',
        read: false,
        createdAt: new Date().toISOString(),
        linkUrl: '/payment-centre',
      };
      setNotifications((n) => [notif, ...n]);
    }

    addToast('success', 'Custom Fee Set!', `Quoted BDT ${customFeeBDT.toLocaleString()} for delegation.`);
  };

  const updatePricingRule = (ruleId: string, updatedRule: Partial<PricingRule>) => {
    setPricingRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, ...updatedRule } : r))
    );
    addToast('success', 'Pricing Rule Updated');
  };

  const updatePaymentSettings = (settings: Partial<PaymentSettings>) => {
    setPaymentSettings((prev) => ({
      ...prev,
      ...settings,
      updatedAt: new Date().toISOString(),
    }));
    addToast('success', 'Payment Gateway Settings Updated');
  };

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = genId('toast');
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const sendEmailAlert = (emailData: Omit<EmailLog, 'id' | 'sentAt' | 'status'>): EmailLog => {
    const newEmail: EmailLog = {
      ...emailData,
      id: genId('email-log'),
      status: 'DELIVERED',
      sentAt: new Date().toISOString(),
    };
    setEmailLogs((prev) => [newEmail, ...prev]);
    return newEmail;
  };

  // Helper template for payment email alerts
  const sendPaymentStatusEmail = (p: Payment, status: PaymentStatus, notes?: string) => {
    const isVerified = status === 'VERIFIED';
    const subject = `[BAIUSTMUN 2026] Payment Status Notice: ${status} (BDT ${p.amount.toLocaleString()})`;
    const bodyText = `Dear ${p.userName}, Your payment of BDT ${p.amount.toLocaleString()} (${p.method}, TrxID: ${p.transactionId}) status is now ${status}. ${notes || ''}`;
    const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: ${isVerified ? '#065f46' : '#991b1b'}; color: white; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026 Treasury Desk</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: ${isVerified ? '#a7f3d0' : '#fecaca'};">Official Payment Receipt & Status Alert</p>
      </div>
      <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
        <p>Dear <strong>${p.userName}</strong>,</p>
        <p>This is an automated notification regarding your delegate registration fee payment.</p>
        <div style="background-color: ${isVerified ? '#ecfdf5' : '#fff1f2'}; border-left: 4px solid ${isVerified ? '#059669' : '#e11d48'}; padding: 16px; margin: 20px 0; border-radius: 6px;">
          <p style="margin: 0 0 8px;"><strong>Status:</strong> <span style="color: ${isVerified ? '#047857' : '#be123c'}; font-weight: bold;">${status}</span></p>
          <p style="margin: 0 0 8px;"><strong>Amount Paid:</strong> BDT ${p.amount.toLocaleString()}</p>
          <p style="margin: 0 0 8px;"><strong>Method:</strong> ${p.method}</p>
          <p style="margin: 0 0 8px;"><strong>Transaction Ref (TrxID):</strong> ${p.transactionId}</p>
          ${notes ? `<p style="margin: 0;"><strong>Treasury Remarks:</strong> ${notes}</p>` : ''}
        </div>
        <p>${isVerified ? 'Your registration fee is fully settled and verified. Your seat allocation workflow is now active.' : 'Please log in to your Payment Centre to re-check your transaction ref or submit an updated receipt.'}</p>
        <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Finance & Treasury Secretariat</strong><br>BAIUSTMUN 2026</p>
      </div>
    </div>`;

    sendEmailAlert({
      recipientEmail: p.userEmail,
      recipientName: p.userName,
      userId: p.userId,
      subject,
      bodyHtml,
      bodyText,
      category: 'PAYMENT_STATUS',
      metadata: {
        paymentId: p.id,
        amount: p.amount,
        transactionId: p.transactionId,
        statusValue: status,
      },
    });
  };

  // Helper template for allocation email alerts
  const sendAllocationEmail = (alloc: Allocation, isUpdate = false) => {
    const subject = isUpdate
      ? `[BAIUSTMUN 2026] Updated Seat Allocation: ${alloc.committeeCode} - ${alloc.country}`
      : `[BAIUSTMUN 2026] Official Seat Allocation Notice: ${alloc.committeeCode} - ${alloc.country}`;
    
    const bodyText = `Dear ${alloc.delegateName}, You have been assigned to ${alloc.committeeCode} as ${alloc.seatRole} representing ${alloc.country}. Badge Serial: ${alloc.badgeQrCode}.`;
    
    const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #173B7A; color: white; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fcd34d;">${isUpdate ? 'Updated Committee Seat Assignment Notice' : 'Official Committee Seat Allocation Confirmation'}</p>
      </div>
      <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
        <p>Dear <strong>${alloc.delegateName}</strong>,</p>
        <p>The Secretariat of BAIUST Model United Nations 2026 is pleased to confirm your ${isUpdate ? 'updated' : 'official'} committee seat assignment.</p>
        <div style="background-color: #f3f4f6; border-left: 4px solid #173B7A; padding: 16px; margin: 20px 0; border-radius: 6px;">
          <p style="margin: 0 0 8px;"><strong>Committee:</strong> ${alloc.committeeCode}</p>
          <p style="margin: 0 0 8px;"><strong>Assigned Representation:</strong> ${alloc.countryFlag} ${alloc.country}</p>
          <p style="margin: 0 0 8px;"><strong>Seat Role:</strong> ${alloc.seatRole}</p>
          <p style="margin: 0 0 8px;"><strong>Institution:</strong> ${alloc.institution}</p>
          <p style="margin: 0;"><strong>Badge Serial QR Code:</strong> ${alloc.badgeQrCode}</p>
        </div>
        <p>Log in to your Delegate Portal to download your study guide and present your mobile gate pass at entrance.</p>
        <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Director of Delegate Affairs</strong><br>BAIUSTMUN 2026 Secretariat</p>
      </div>
    </div>`;

    sendEmailAlert({
      recipientEmail: alloc.delegateEmail,
      recipientName: alloc.delegateName,
      userId: alloc.delegateId,
      subject,
      bodyHtml,
      bodyText,
      category: 'COMMITTEE_ALLOCATION',
      metadata: {
        allocationId: alloc.id,
        committeeCode: alloc.committeeCode,
        country: alloc.country,
        statusValue: isUpdate ? 'UPDATED' : 'ASSIGNED',
      },
    });
  };

  // Helper template for application status email alerts
  const sendApplicationStatusEmail = (app: Application, status: UserStatus, notes?: string) => {
    const isApproved = status === 'APPROVED';
    const subject = `[BAIUSTMUN 2026] Delegate Application Status: ${status}`;
    const bodyText = `Dear ${app.applicantName}, Your delegate application status for BAIUSTMUN 2026 has been updated to ${status}. Notes: ${notes || 'N/A'}`;
    const bodyHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: ${isApproved ? '#173B7A' : '#4b5563'}; color: white; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">BAIUSTMUN 2026</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fcd34d;">Delegate Application Status Notice</p>
      </div>
      <div style="padding: 24px; color: #1f2937; font-size: 14px; line-height: 1.6;">
        <p>Dear <strong>${app.applicantName}</strong>,</p>
        <p>Your delegate application for BAIUST Model United Nations 2026 has been reviewed by the Secretariat Board.</p>
        <div style="background-color: #f3f4f6; border-left: 4px solid ${isApproved ? '#059669' : '#d97706'}; padding: 16px; margin: 20px 0; border-radius: 6px;">
          <p style="margin: 0 0 8px;"><strong>Application Status:</strong> <span style="font-weight: bold; color: ${isApproved ? '#047857' : '#b45309'};">${status}</span></p>
          <p style="margin: 0 0 8px;"><strong>Institution:</strong> ${app.institution}</p>
          ${notes ? `<p style="margin: 0;"><strong>Secretariat Remarks:</strong> ${notes}</p>` : ''}
        </div>
        <p>${isApproved ? 'Congratulations! Please log in to your Payment Centre to settle your registration fee.' : 'Please log in to your portal for further updates.'}</p>
        <p style="margin-top: 24px; font-size: 12px; color: #6b7280;">Warm regards,<br><strong>Registrations & Secretariat Directorate</strong><br>BAIUSTMUN 2026</p>
      </div>
    </div>`;

    sendEmailAlert({
      recipientEmail: app.applicantEmail,
      recipientName: app.applicantName,
      userId: app.userId,
      subject,
      bodyHtml,
      bodyText,
      category: 'APPLICATION_STATUS',
      metadata: {
        statusValue: status,
      },
    });
  };

  const submitApplication = (appData: Omit<Application, 'id' | 'status' | 'submittedAt' | 'updatedAt'>) => {
    const feeInfo = calculateFee({
      applicantType: appData.applicantType,
      isInternational: appData.isInternational,
      delegationId: appData.delegationName,
    });

    const newApp: Application = {
      ...appData,
      id: genId('app'),
      status: 'PENDING',
      calculatedFee: feeInfo.fee,
      currency: feeInfo.currency,
      tier: feeInfo.tier,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setApplications((prev) => [newApp, ...prev]);

    // Send notification to user
    const notif: NotificationItem = {
      id: genId('notif'),
      userId: appData.userId,
      title: 'Application Submitted',
      message: 'Your delegate application for BAIUSTMUN 2026 has been received and is pending Secretariat review.',
      type: 'INFO',
      read: false,
      createdAt: new Date().toISOString(),
      linkUrl: '/application',
    };
    setNotifications((prev) => [notif, ...prev]);

    addToast('success', 'Application Submitted!', 'Your application is now undergoing Secretariat review.');
    return newApp;
  };

  const updateApplicationStatus = (appId: string, status: UserStatus, notes?: string, tier?: 'EARLY' | 'REGULAR' | 'LATE') => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          const isIntl = app.isInternational || false;
          let fee = app.calculatedFee;
          let curr: 'BDT' | 'USD' = app.currency || (isIntl ? 'USD' : 'BDT');

          if (tier) {
            if (isIntl) {
              fee = tier === 'EARLY' ? 35 : tier === 'REGULAR' ? 45 : 55;
            } else {
              fee = tier === 'EARLY' ? 2800 : tier === 'REGULAR' ? 3500 : 4200;
            }
          }

          const updated: Application = {
            ...app,
            status,
            reviewNotes: notes || app.reviewNotes,
            tier: tier || app.tier,
            selectedTier: tier || app.selectedTier,
            calculatedFee: fee,
            feeAmountBDT: curr === 'BDT' ? (fee || undefined) : undefined,
            approvedBy: status === 'APPROVED' ? 'Secretariat-Review' : app.approvedBy,
            approvedAt: status === 'APPROVED' ? new Date().toISOString() : app.approvedAt,
            updatedAt: new Date().toISOString(),
          };
          
          // Trigger notification
          const notif: NotificationItem = {
            id: genId('notif'),
            userId: app.userId,
            title: `Application Status: ${status}`,
            message: status === 'APPROVED' 
              ? `Your application has been APPROVED under ${tier || 'Standard'} Tier (${curr} ${fee?.toLocaleString()})! Please proceed to the Payment Centre to pay your registration fee.`
              : `Your application status has been updated to ${status}. Notes: ${notes || 'N/A'}`,
            type: status === 'APPROVED' ? 'SUCCESS' : 'WARNING',
            read: false,
            createdAt: new Date().toISOString(),
            linkUrl: status === 'APPROVED' ? '/payment-centre' : '/application',
          };
          setNotifications((n) => [notif, ...n]);

          // Trigger Automated Email Alert
          sendApplicationStatusEmail(updated, status, notes);

          return updated;
        }
        return app;
      })
    );
    addToast('info', 'Application Updated', `Status changed to ${status}`);
  };

  const approveDelegateApplication = (appId: string, tier: 'EARLY' | 'REGULAR' | 'LATE', notes?: string) => {
    updateApplicationStatus(appId, 'APPROVED', notes || 'Approved by Secretariat', tier);
  };

  const submitDelegationRoster = (delegationId: string, roster: DelegateRosterMember[]) => {
    setDelegations((prev) =>
      prev.map((d) => {
        if (d.id === delegationId) {
          const updated: Delegation = {
            ...d,
            roster,
            memberCount: roster.length,
            rosterSubmitted: true,
            rosterSubmittedAt: new Date().toISOString(),
            paymentStatus: 'UNINIT',
          };

          // Notify Secretariat
          const notif: NotificationItem = {
            id: genId('notif'),
            userId: d.headId,
            title: 'Delegation Roster Submitted',
            message: `Roster containing ${roster.length} delegates for ${d.name} has been submitted for Secretariat-Finance invoice issuance.`,
            type: 'SUCCESS',
            read: false,
            createdAt: new Date().toISOString(),
            linkUrl: '/delegation-members',
          };
          setNotifications((n) => [notif, ...n]);

          return updated;
        }
        return d;
      })
    );
    addToast('success', 'Roster Submitted', 'Group roster submitted to Secretariat-Finance for invoice calculation.');
  };

  const issueDelegationInvoice = (delegationId: string, tier: 'EARLY' | 'REGULAR' | 'LATE', customFeePerPerson?: number) => {
    setDelegations((prev) =>
      prev.map((d) => {
        if (d.id === delegationId) {
          const memberCount = d.roster ? d.roster.length : d.memberCount || 1;
          const feePerPerson = customFeePerPerson || (tier === 'EARLY' ? 2800 : tier === 'REGULAR' ? 3500 : 4200);
          const totalDue = memberCount * feePerPerson;

          const updated: Delegation = {
            ...d,
            feeTier: tier,
            feePerPersonBDT: feePerPerson,
            totalDue,
            customFeeBDT: totalDue,
            invoiceReady: true,
            paymentStatus: 'UNINIT',
          };

          const notif: NotificationItem = {
            id: genId('notif'),
            userId: d.headId,
            title: 'Delegation Group Invoice Issued',
            message: `Invoice generated for ${d.name}: Total BDT ${totalDue.toLocaleString()} (${memberCount} delegates @ BDT ${feePerPerson.toLocaleString()}/person). Please submit payment in Payment Centre.`,
            type: 'SUCCESS',
            read: false,
            createdAt: new Date().toISOString(),
            linkUrl: '/payment-centre',
          };
          setNotifications((n) => [notif, ...n]);

          return updated;
        }
        return d;
      })
    );
    addToast('success', 'Invoice Issued!', 'Delegation invoice published to Head Delegate.');
  };

  const submitPayment = (payData: {
    userId: string;
    userName: string;
    userEmail: string;
    amount: number;
    currency?: 'BDT' | 'USD';
    method: PaymentMethod;
    transactionId: string;
    senderPhoneOrAccount?: string;
    senderAccount?: string;
    depositorName?: string;
    paymentDate?: string;
    receiptUrl?: string;
    regId?: string;
  }) => {
    const curr = payData.currency || 'BDT';
    const newPayment: Payment = {
      id: genId('pay'),
      ...payData,
      currency: curr,
      senderAccount: payData.senderAccount || payData.senderPhoneOrAccount,
      senderPhoneOrAccount: payData.senderPhoneOrAccount || payData.senderAccount,
      status: 'PENDING_VERIFICATION',
      notes: payData.method === 'BKASH' 
        ? 'bKash Merchant Send Money pending Secretariat-Finance verification'
        : 'Bank transfer deposit pending Secretariat-Finance verification',
      createdAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
    };

    setPayments((prev) => [newPayment, ...prev]);

    const notif: NotificationItem = {
      id: genId('notif'),
      userId: payData.userId,
      title: 'Manual Payment Claim Submitted',
      message: `Your payment claim of ${curr} ${payData.amount.toLocaleString()} (${payData.method}, Ref: ${payData.transactionId}) has been received. Awaiting Secretariat-Finance verification.`,
      type: 'SUCCESS',
      read: false,
      createdAt: new Date().toISOString(),
      linkUrl: '/payment-centre',
    };
    setNotifications((prev) => [notif, ...prev]);

    addToast(
      'success',
      'Payment Submitted!',
      'Secretariat-Finance will verify your transaction reference shortly.'
    );

    // Trigger Automated Email Alert
    sendPaymentStatusEmail(newPayment, 'PENDING_VERIFICATION');

    return newPayment;
  };

  const verifyPayment = (paymentId: string, status: PaymentStatus, notes?: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === paymentId) {
          const updated: Payment = {
            ...p,
            status,
            notes: notes || p.notes,
            verifiedAt: (status === 'VERIFIED' || status === 'REJECTED' || status === 'FAILED') ? new Date().toISOString() : undefined,
            verifiedBy: 'Secretariat-Finance',
          };

          const notif: NotificationItem = {
            id: genId('notif'),
            userId: p.userId,
            title: status === 'VERIFIED' ? 'Payment Verified & Confirmed' : `Payment Status: ${status}`,
            message: status === 'VERIFIED'
              ? `Your payment of ${p.currency || 'BDT'} ${p.amount.toLocaleString()} has been verified by Secretariat-Finance! Check your Allocations.`
              : `Your payment claim requires attention. Remarks: ${notes || 'Transaction reference rejected.'}`,
            type: status === 'VERIFIED' ? 'SUCCESS' : 'ALERT',
            read: false,
            createdAt: new Date().toISOString(),
            linkUrl: '/payment-centre',
          };
          setNotifications((n) => [notif, ...n]);

          // Trigger Automated Email Alert
          sendPaymentStatusEmail(updated, status, notes);

          return updated;
        }
        return p;
      })
    );
    addToast('info', 'Payment Updated', `Payment marked as ${status}`);
  };

  const createAllocation = (allocData: Omit<Allocation, 'id' | 'allocatedAt' | 'checkedIn'>) => {
    const newAlloc: Allocation = {
      ...allocData,
      id: genId('alloc'),
      allocatedAt: new Date().toISOString(),
      checkedIn: false,
    };
    setAllocations((prev) => [newAlloc, ...prev]);

    // Update committee seat count
    setCommittees((prev) =>
      prev.map((c) => (c.id === allocData.committeeId ? { ...c, filledSeats: c.filledSeats + 1 } : c))
    );

    // Send Delegate Notification
    const notif: NotificationItem = {
      id: genId('notif'),
      userId: allocData.delegateId,
      title: 'Official Seat Allocation Assigned',
      message: `You are officially assigned to ${allocData.committeeCode} as Delegate of ${allocData.country}. View your badge now!`,
      type: 'SUCCESS',
      read: false,
      createdAt: new Date().toISOString(),
      linkUrl: '/allocations',
    };
    setNotifications((n) => [notif, ...n]);

    // Trigger Automated Email Alert
    sendAllocationEmail(newAlloc, false);

    addToast('success', 'Delegate Allocated!', `${allocData.delegateName} -> ${allocData.country} (${allocData.committeeCode})`);
    return newAlloc;
  };

  const updateAllocation = (allocId: string, allocData: Partial<Allocation>) => {
    let updatedObj: Allocation | null = null;
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id === allocId) {
          updatedObj = { ...a, ...allocData };
          return updatedObj;
        }
        return a;
      })
    );
    if (updatedObj) {
      sendAllocationEmail(updatedObj, true);
    }
    addToast('success', 'Allocation Updated');
  };

  const generateSingleBadge = (allocId: string): Allocation | null => {
    let result: Allocation | null = null;
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id === allocId) {
          const serial = a.badgeSerial || `BAIUSTMUN2026-${a.seatRole === 'Head Delegate' ? 'HEAD' : 'DEL'}-${Math.floor(10000 + Math.random() * 90000)}`;
          const lastName = a.delegateName.trim().split(' ').pop() || 'Delegate';
          const cleanComm = a.committeeCode.replace(/[^a-zA-Z0-9]/g, '');
          const cleanCountry = a.country.replace(/[^a-zA-Z0-9]/g, '');
          const pdfFileName = `BAIUSTMUN2026_${cleanComm}_${cleanCountry}_${lastName}.pdf`;
          
          result = {
            ...a,
            badgeReady: true,
            badgeSerial: serial,
            badgeGeneratedAt: new Date().toISOString(),
            badgeUrl: `/badges/${pdfFileName}`,
          };
          return result;
        }
        return a;
      })
    );

    if (result) {
      addToast('success', 'Accreditation Pass Generated', `CR-80 Badge issued for ${(result as Allocation).delegateName}`);
    }
    return result;
  };

  const generateBulkBadges = () => {
    let count = 0;
    setAllocations((prev) =>
      prev.map((a) => {
        if (!a.badgeReady) {
          count++;
          const serial = a.badgeSerial || `BAIUSTMUN2026-${a.seatRole === 'Head Delegate' ? 'HEAD' : 'DEL'}-${Math.floor(10000 + Math.random() * 90000)}`;
          const lastName = a.delegateName.trim().split(' ').pop() || 'Delegate';
          const cleanComm = a.committeeCode.replace(/[^a-zA-Z0-9]/g, '');
          const cleanCountry = a.country.replace(/[^a-zA-Z0-9]/g, '');
          const pdfFileName = `BAIUSTMUN2026_${cleanComm}_${cleanCountry}_${lastName}.pdf`;

          return {
            ...a,
            badgeReady: true,
            badgeSerial: serial,
            badgeGeneratedAt: new Date().toISOString(),
            badgeUrl: `/badges/${pdfFileName}`,
          };
        }
        return a;
      })
    );

    if (count > 0) {
      addToast('success', 'Bulk Badge Generation Complete', `Generated ${count} accreditation passes in CR-80 print format.`);
    } else {
      addToast('info', 'All Badges Ready', 'All current delegates already have generated accreditation passes.');
    }
    return { count };
  };

  const autoAllocateAllPending = () => {
    // Find delegates who are APPROVED and paid VERIFIED but have no allocation yet
    const paidUserIds = new Set(
      payments.filter((p) => p.status === 'VERIFIED').map((p) => p.userId)
    );
    const existingAllocatedUserIds = new Set(allocations.map((a) => a.delegateId));

    const approvedPaidApps = applications.filter(
      (app) => app.status === 'APPROVED' && paidUserIds.has(app.userId) && !existingAllocatedUserIds.has(app.userId)
    );

    if (approvedPaidApps.length === 0) {
      addToast('info', 'Auto-Allocation Complete', 'No unallocated paid delegates found.');
      return { count: 0 };
    }

    const availableCountriesMap: Record<string, string[]> = {
      UNSC: ['China', 'Russian Federation', 'France', 'United Kingdom', 'India', 'Japan', 'Germany', 'Brazil', 'South Africa'],
      DISEC: ['Canada', 'Australia', 'Pakistan', 'Turkey', 'Iran', 'Saudi Arabia', 'Egypt', 'Singapore', 'Malaysia'],
      UNHRC: ['Norway', 'Sweden', 'Switzerland', 'Mexico', 'Argentina', 'Indonesia', 'Nepal', 'Sri Lanka'],
      IP: ['BBC World News', 'Reuters', 'Al Jazeera English', 'Agence France-Presse (AFP)'],
      SCC: ['General Staff Cabinet Member', 'Diplomatic Envoy', 'Intelligence Director'],
    };

    let count = 0;
    approvedPaidApps.forEach((app) => {
      // Pick preferred committee or fallback to UNSC
      const targetCommCode = app.committeePreferences[0] || 'UNSC';
      const commObj = committees.find((c) => c.code === targetCommCode) || committees[0];

      // Pick country not already allocated in that committee
      const usedCountries = new Set(
        allocations.filter((a) => a.committeeCode === commObj.code).map((a) => a.country)
      );
      const possibleList = availableCountriesMap[commObj.code] || ['Delegate Seat'];
      const chosenCountry = possibleList.find((c) => !usedCountries.has(c)) || `Representing ${commObj.code} Seat #${count + 1}`;

      createAllocation({
        delegateId: app.userId,
        delegateName: app.applicantName,
        delegateEmail: app.applicantEmail,
        institution: app.institution,
        committeeId: commObj.id,
        committeeCode: commObj.code,
        country: chosenCountry,
        countryFlag: '🌐',
        seatRole: 'Delegate',
        badgeQrCode: `BAIUSTMUN2026-DEL-${Math.floor(10000 + Math.random() * 90000)}`,
      });
      count++;
    });

    addToast('success', 'Auto-Allocation Finished', `Successfully assigned ${count} delegates to committees & countries.`);
    return { count };
  };

  const checkInDelegateByQr = (qrCode: string) => {
    const found = allocations.find((a) => a.badgeQrCode.toLowerCase() === qrCode.toLowerCase().trim());
    if (!found) {
      addToast('error', 'Check-In Failed', 'Invalid or unrecognised QR Badge Code.');
      return { success: false, message: 'Invalid QR Code' };
    }

    if (found.checkedIn) {
      addToast('info', 'Already Checked In', `${found.delegateName} was already checked in at ${found.checkedInAt ? new Date(found.checkedInAt).toLocaleTimeString() : ''}.`);
      return { success: true, delegateName: found.delegateName, message: 'Already checked in' };
    }

    setAllocations((prev) =>
      prev.map((a) =>
        a.id === found.id
          ? { ...a, checkedIn: true, checkedInAt: new Date().toISOString() }
          : a
      )
    );

    addToast('success', 'Check-In Successful!', `${found.delegateName} (${found.country} - ${found.committeeCode}) checked in!`);
    return { success: true, delegateName: found.delegateName, message: 'Checked in successfully' };
  };

  const uploadDocument = (doc: Omit<DocumentUpload, 'id' | 'uploadedAt' | 'status'>) => {
    const newDoc: DocumentUpload = {
      ...doc,
      id: genId('doc'),
      uploadedAt: new Date().toISOString(),
      status: 'VERIFIED',
    };
    setDocuments((prev) => [newDoc, ...prev]);
    addToast('success', 'Document Uploaded', `${doc.fileName} verified.`);
  };

  const addCommittee = (comm: Omit<Committee, 'id' | 'filledSeats'>) => {
    const newC: Committee = {
      ...comm,
      id: genId('comm'),
      filledSeats: 0,
    };
    setCommittees((prev) => [...prev, newC]);
    addToast('success', 'Committee Created', `${comm.code} added to conference roster.`);
  };

  const addResource = (res: Omit<Resource, 'id' | 'downloadCount' | 'updatedAt'>) => {
    const newRes: Resource = {
      ...res,
      id: genId('res'),
      downloadCount: 0,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setResources((prev) => [newRes, ...prev]);
    addToast('success', 'Resource Published', `${res.title} is now available for download.`);
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = (userId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.userId === userId ? { ...n, read: true } : n))
    );
    addToast('info', 'Notifications Marked as Read');
  };

  const addTicketMessage = (ticketId: string, senderName: string, role: 'USER' | 'SECRETARIAT', text: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          const newMsg = {
            id: genId('msg'),
            senderName,
            senderRole: role,
            text,
            timestamp: new Date().toISOString(),
          };
          return {
            ...t,
            updatedAt: new Date().toISOString(),
            status: role === 'SECRETARIAT' ? 'IN_PROGRESS' : t.status,
            messages: [...t.messages, newMsg],
          };
        }
        return t;
      })
    );
  };

  const createSupportTicket = (
    ticketData: Omit<SupportTicket, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'messages'>,
    initialText: string
  ) => {
    const newTicket: SupportTicket = {
      ...ticketData,
      id: genId('ticket'),
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: genId('msg'),
          senderName: ticketData.userName,
          senderRole: 'USER',
          text: initialText,
          timestamp: new Date().toISOString(),
        },
      ],
    };
    setTickets((prev) => [newTicket, ...prev]);
    addToast('success', 'Support Ticket Submitted', 'Secretariat Helpdesk will reply shortly.');
  };

  return (
    <AppContext.Provider
      value={{
        isLoading,
        refreshData,
        committees,
        applications,
        payments,
        allocations,
        delegations,
        resources,
        documents,
        notifications,
        tickets,
        emailLogs,
        pricingRules,
        paymentSettings,
        ebmApplications,
        executiveBoard,
        toasts,
        addToast,
        removeToast,
        sendEmailAlert,
        submitEbmApplicationPublic,
        reviewEbmApplication,
        assignEbmCommittee,
        calculateFee,
        setCustomDelegationFee,
        updatePricingRule,
        updatePaymentSettings,
        submitApplication,
        updateApplicationStatus,
        approveDelegateApplication,
        submitDelegationRoster,
        issueDelegationInvoice,
        submitPayment,
        verifyPayment,
        createAllocation,
        updateAllocation,
        generateSingleBadge,
        generateBulkBadges,
        autoAllocateAllPending,
        checkInDelegateByQr,
        uploadDocument,
        addCommittee,
        addResource,
        markNotificationRead,
        markAllNotificationsRead,
        addTicketMessage,
        createSupportTicket,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
