export type Role = 
  | 'DELEGATE' 
  | 'DELEGATION_HEAD' 
  | 'EXEC_BOARD_APPLICANT'
  | 'HEAD' 
  | 'SECRETARIAT' 
  | 'SECRETARIAT_REVIEW' 
  | 'SECRETARIAT_FINANCE' 
  | 'SECRETARIAT_ALLOC' 
  | 'EXEC_BOARD'
  | 'ADMIN';

export type UserStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED';

export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'FAILED';

export type PaymentMethod = 'BKASH' | 'BANK' | 'STRIPE_CARD' | 'NAGAD' | 'BANK_TRANSFER' | 'ON_SITE';

export type ResourceCategory = 'STUDY_GUIDE' | 'ROP' | 'POSITION_PAPER_GUIDE' | 'SCHEDULE' | 'COUNTRY_MATRIX' | 'GENERAL';

export type DocumentType = 'PASSPORT' | 'PHOTO' | 'STUDENT_ID' | 'DELEGATION_ROSTER';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  status: UserStatus;
  avatarUrl?: string;
  phone?: string;
  institution: string;
  country: string;
  isInternational?: boolean;
  delegationId?: string;
  isHeadOfDelegation?: boolean;
  createdAt: string;
}

export interface DelegateRosterMember {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passportOrNid?: string;
  committeePreferences?: string[];
  role?: string;
  status?: 'PENDING' | 'APPROVED' | 'ALLOCATED';
}

export interface Application {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  institution: string;
  applicantType: 'SINGLE' | 'DELEGATION';
  delegationName?: string;
  phone: string;
  passportOrNid: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  committeePreferences: string[]; // e.g. ['UNSC', 'DISEC', 'UNHRC']
  munExperienceCount: number;
  previousConferences: string;
  statementOfPurpose: string;
  essayAnswer?: string;
  status: UserStatus;
  reviewNotes?: string;
  submittedAt: string;
  updatedAt: string;
  isInternational?: boolean;
  calculatedFee?: number | null;
  currency?: 'BDT' | 'USD';
  tier?: 'EARLY' | 'REGULAR' | 'LATE' | string;
  selectedTier?: 'EARLY' | 'REGULAR' | 'LATE' | null;
  feeAmountBDT?: number;
  approvedBy?: string;
  approvedAt?: string;
  roster?: DelegateRosterMember[];
}

export interface Payment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  delegationId?: string;
  regId?: string;
  amount: number;
  currency: 'BDT' | 'USD';
  method: PaymentMethod;
  transactionId: string;
  senderPhoneOrAccount?: string;
  senderAccount?: string;
  depositorName?: string;
  paymentDate?: string;
  receiptUrl?: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
  submittedAt?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface Committee {
  id: string;
  code: string;
  name: string;
  topic: string;
  description: string;
  totalSeats: number;
  filledSeats: number;
  studyGuideUrl?: string;
  chairName: string;
  coChairName: string;
}

export interface Allocation {
  id: string;
  delegateId: string;
  delegateName: string;
  delegateEmail: string;
  institution: string;
  committeeId: string;
  committeeCode: string;
  country: string;
  countryFlag: string;
  seatRole: 'Delegate' | 'Head Delegate' | 'Observer' | 'Press Member';
  badgeQrCode: string;
  checkedIn: boolean;
  checkedInAt?: string;
  allocatedAt: string;
  
  // Accreditation Pass & Badge fields
  badgeReady?: boolean;
  badgeUrl?: string;
  badgeSerial?: string;
  badgeGeneratedAt?: string;
  avatarUrl?: string;
}

export interface PositionPaper {
  id: string; // paper id or docId
  docId: string; // delegateUid
  delegateName: string;
  delegateEmail: string;
  fileURL: string;
  committeeId: string;
  committeeCode: string;
  country: string;
  submittedAt: string;
  gradedByUid?: string;
  score?: number;
  feedback?: string;
  feedbackFileUrl?: string;
}

export interface Delegation {
  id: string;
  name: string;
  institution: string;
  headId: string;
  headName: string;
  headEmail: string;
  inviteCode: string;
  memberCount: number;
  maxMembers: number;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  createdAt: string;
  customFeeBDT?: number;
  invoiceReady?: boolean;
  roster?: DelegateRosterMember[];
  rosterSubmitted?: boolean;
  rosterSubmittedAt?: string;
  feePerPersonBDT?: number;
  totalDue?: number;
  currency?: 'BDT' | 'USD';
  paymentStatus?: 'UNINIT' | 'PENDING' | 'PAID' | 'VERIFIED' | 'REJECTED';
  feeTier?: 'EARLY' | 'REGULAR' | 'LATE';
}

export interface PricingRule {
  id: string;
  audience: 'NATIONAL' | 'INTERNATIONAL';
  tier: 'EARLY' | 'REGULAR' | 'LATE' | null;
  fee: number;
  currency: 'BDT' | 'USD';
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export interface PaymentSettings {
  bkashNumber: string;
  bank: {
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
    swiftCode: string;
  };
  enabled: {
    BKASH: boolean;
    BANK: boolean;
  };
  updatedAt: string;
}

export interface Resource {
  id: string;
  title: string;
  category: ResourceCategory;
  committeeCode?: string;
  description: string;
  fileUrl: string;
  fileSize: string;
  updatedAt: string;
  downloadCount: number;
}

export interface DocumentUpload {
  id: string;
  userId: string;
  type: DocumentType;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: string;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  read: boolean;
  createdAt: string;
  linkUrl?: string;
}

export interface EmailLog {
  id: string;
  recipientEmail: string;
  recipientName: string;
  userId: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  category: 'PAYMENT_STATUS' | 'COMMITTEE_ALLOCATION' | 'APPLICATION_STATUS' | 'GENERAL';
  status: 'DELIVERED' | 'SENT' | 'FAILED';
  sentAt: string;
  metadata?: {
    paymentId?: string;
    allocationId?: string;
    committeeCode?: string;
    country?: string;
    statusValue?: string;
    amount?: number;
    transactionId?: string;
  };
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  category: 'REGISTRATION' | 'PAYMENT' | 'ALLOCATION' | 'ACCOMMODATION' | 'OTHER';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  messages: {
    id: string;
    senderName: string;
    senderRole: 'USER' | 'SECRETARIAT';
    text: string;
    timestamp: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface EbmApplication {
  id: string;
  applicantUid: string;
  applicantName: string;
  applicantEmail: string;
  phone?: string;
  institution: string;
  country: string;
  isInternational?: boolean;
  preferredCommittees: string[];
  pastExperience: string;
  cvUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  origin: 'self' | 'internal';
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  comments?: string;
}

export interface ExecutiveBoardMember {
  id: string;
  uid: string;
  name: string;
  email: string;
  institution: string;
  country: string;
  committeeId?: string;
  committeeCode?: string;
  position?: string;
  accommodation?: string;
  status: 'active' | 'invited';
  createdAt: string;
}
