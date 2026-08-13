export type Role = 
  | 'DELEGATE'
  | 'DELEGATION_HEAD'
  | 'EXEC_BOARD_APPLICANT'
  | 'SECRETARIAT_REVIEW'
  | 'SECRETARIAT_FINANCE'
  | 'SECRETARIAT_ALLOC'
  | 'EXEC_BOARD'
  | 'ADMIN';

export interface PositionPaperDoc {
  docId: string; // delegateUid
  fileURL: string;
  committeeId: string;
  submittedAt: string;
  gradedByUid?: string;
  score?: number;
  feedback?: string;
}

export type UserStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED';
export type PaymentStatus = 'pending' | 'verified' | 'rejected' | 'failed';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'submitted';

export interface UserDoc {
  uid: string;
  email: string;
  roles: Role[];
  status: UserStatus;
  displayName: string;
  institution: string;
  avatarURL?: string;
  phone?: string;
  createdAt: string;
}

export interface ApplicationDoc {
  id: string;
  uid: string;
  type: 'delegate' | 'delegation' | 'execBoard';
  data: Record<string, any>;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  isInternational?: boolean;
  calculatedFee?: number | null;
  currency?: 'BDT' | 'USD';
  tier?: string;
}

export interface DelegationDoc {
  id: string;
  headUid: string;
  institution: string;
  country: string;
  size: number;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  createdAt: string;
  customFeeBDT?: number;
  invoiceReady?: boolean;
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
  enabledMethods: ('STRIPE' | 'SSLCOMMERZ' | 'BANK' | 'ON_SITE')[];
  instructions?: Record<string, string>;
  updatedAt: string;
}

export interface DelegateDoc {
  id: string;
  uid: string;
  delegationId?: string;
  passportURL?: string;
  photoURL?: string;
  badgeURL?: string;
  badgeSerial?: string;
  badgeReady: boolean;
}

export interface PaymentDoc {
  id: string;
  uid: string;
  applicationId: string;
  amount: number;
  currency: 'USD' | 'BDT';
  provider: 'Stripe' | 'SSLCOMMERZ' | 'bKash' | 'Nagad' | 'Bank';
  txnId: string;
  status: PaymentStatus;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface CommitteeSeat {
  seatId: string;
  countryCode: string;
  countryName: string;
  delegateUid?: string;
}

export interface CommitteeDoc {
  id: string;
  name: string;
  agenda: string;
  description: string;
  seats: CommitteeSeat[];
}

export interface AllocationDoc {
  id: string;
  delegateUid: string;
  committeeId: string;
  countryCode: string;
  assignedBy: string;
  assignedAt: string;
}

export interface ResourceDoc {
  id: string;
  title: string;
  type: 'studyGuide' | 'rop' | 'schedule' | 'code';
  fileURL: string;
  committeeId?: string;
  version: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface NotificationDoc {
  id: string;
  uid: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLogDoc {
  id: string;
  actorUid: string;
  action: string;
  entity: string;
  entityId: string;
  payload?: Record<string, any>;
  createdAt: string;
}

export interface EbmApplicationDoc {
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

export interface ExecutiveBoardMemberDoc {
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
