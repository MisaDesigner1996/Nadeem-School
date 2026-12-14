export type LoginCategory = 'Parent' | 'Student' | 'Staff';

export type ActiveUserRole =
  | 'Public'
  | 'Parent'
  | 'Student'
  | 'StudentAdmin'
  | 'Teacher';

export type StandardTab = 'Feed' | 'Chat' | 'Voice' | 'Vault';
export type LabTab = 'AlgLab' | 'AICoach' | 'PollSandbox' | 'Vault';
export type FeedSubSection =
  | 'Pack'
  | 'Circle'
  | 'Bear'
  | 'Now'
  | 'Join'
  | 'Moderation'
  | 'PupTracker';

export interface ChildProfile {
  id: string;
  name: string;
  fullName: string;
  yearLabel: string;
  yearNumber: number;
  classCode: string;
  house: string;
  lunchBalanceBhd: number;
  dailyLunchLimitBhd?: number;
  nadinarsBalance: number;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: ActiveUserRole;
  loginCategory: LoginCategory;
  yearNumber?: number;
  classCode?: string;
  childrenIds: string[];
  canUseLab: boolean;
}

export interface StoryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  timestamp: string;
  caption: string;
}

export interface PostComment {
  id: string;
  author: string;
  roleLabel: string;
  text: string;
  timeAgo: string;
}

export interface PackPost {
  id: string;
  authorName: string;
  authorRole: string;
  campus: string;
  yearScope: 'All' | 'Year 3' | 'Year 5' | 'Year 6' | 'Year 8' | 'Year 10';
  classCode?: string;
  content: string;
  image?: string;
  mediaType?: 'image' | 'video';
  aiToneVerified: boolean;
  likes: number;
  likedByMe?: boolean;
  shares: number;
  timeAgo: string;
  isPublicFlagged?: boolean;
  moderationStatus: 'published' | 'pending_student_admin' | 'pending_social_admin' | 'removed';
  studentAdminDecision?: 'approved' | 'rejected';
  flaggedReason?: string;
  comments: PostComment[];
  embeddedPollId?: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface PulsePoll {
  id: string;
  title: string;
  question: string;
  audience: string;
  createdBy: string;
  closesIn: string;
  options: PollOption[];
  votedOptionId?: string;
}

export interface CircleAnnouncement {
  id: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  targetGroup: string;
  author: string;
  timestamp: string;
  tierOneAlert: boolean;
  replicatedToMeta?: boolean;
  acknowledged?: boolean;
}

export interface BearSighting {
  id: string;
  bearName: string;
  location: string;
  country: string;
  submittedBy: string;
  caption: string;
  image: string;
  dateLabel: string;
  likes: number;
  likedByMe?: boolean;
  replicatedToMeta?: boolean;
}

export interface LiveEventStream {
  id: string;
  title: string;
  category: string;
  status: 'Live' | 'Upcoming' | 'Recorded';
  viewerCount: number;
  scheduledTime: string;
  vimeoPrivateId: string;
  thumbnail: string;
  description: string;
  replicatedToMeta?: boolean;
}

export interface AfterSchoolActivity {
  id: string;
  name: string;
  dayTime: string;
  coach: string;
  location: string;
  yearRange: string;
  enrolledCount: number;
  capacity: number;
  enrolled: boolean;
  enrolledChildName?: string;
  pickupMethod?: string;
  medicalNote?: string;
  passCode?: string;
  enrolledRoster?: string[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole: string;
  isMe: boolean;
  text: string;
  textAr?: string;
  time: string;
}

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  category: 'Howl' | 'Teachers' | 'Admin' | 'Clubs';
  childId?: string;
  unreadCount: number;
  isPublicEnrollment?: boolean;
  moderatedBy?: string;
  translatedToArabic?: boolean;
  messages: ChatMessage[];
}

export interface DenDocument {
  id: string;
  childId: string;
  title: string;
  category: 'Report Card' | 'Identity / CPR' | 'Medical' | 'Letter';
  updatedAt: string;
  statusText: string;
  fileSize: string;
  mFilesRef: string;
  summary: string;
}

export interface SignPermissionForm {
  id: string;
  childId: string;
  title: string;
  eventDate: string;
  provider: 'DocuSign' | 'Adobe Sign';
  status: 'Pending Signature' | 'Signed';
  signedBy?: string;
  signedAt?: string;
  description: string;
}

export interface LunchMenuItem {
  id: string;
  name: string;
  category: 'Main' | 'Snack' | 'Drink';
  priceBhd: number;
  allergenNote: string;
}

export interface LunchTransaction {
  id: string;
  childId: string;
  itemName: string;
  amountBhd: number;
  dateLabel: string;
  type: 'Meal Purchase' | 'Parent Top-up';
}

export interface NadinarItem {
  id: string;
  title: string;
  category: string;
  costNadinars: number;
  stock: number;
  purchased?: boolean;
  sellerName?: string;
  isMyListing?: boolean;
}

export interface FeeInvoice {
  id: string;
  childId: string;
  invoiceNumber: string;
  title: string;
  termLabel: string;
  amountBhd: number;
  dueDate: string;
  status: 'Unpaid' | 'Paid';
  paidMethod?: 'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay' | 'External Link';
  paidAt?: string;
}

export interface PupStudentLocation {
  id: string;
  name: string;
  yearClass: string;
  wristbandId: string;
  batteryPercent: number;
  distanceMeters: number;
  xPercent: number;
  yPercent: number;
  zoneName: string;
  status: 'In Group' | 'Edge Alert';
}

export interface LabSimulatedPost {
  id: string;
  author: string;
  timeAgo: string;
  hoursAgo: number;
  content: string;
  likes: number;
  velocityLikes10m: number;
  comments: number;
  shares: number;
  userTag: string;
  matchesInterest: boolean;
}

export interface BugBountyEntry {
  id: string;
  title: string;
  area: string;
  severity: 'Minor UI' | 'Functional' | 'Accessibility' | 'Feature / Name Idea';
  status: 'Under Review' | 'Fixed in Build';
  submittedBy: string;
  votes?: number;
}
