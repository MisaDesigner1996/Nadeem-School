import { useEffect, useState } from 'react';
import {
  Newspaper,
  MessageCircle,
  Mic,
  Shield,
  SlidersHorizontal,
  Sparkles,
  BarChart2,
  LayoutGrid,
  UserCircle2,
  ArrowLeft,
  Utensils,
  PenTool,
  CreditCard,
  Users,
  Calendar,
  Coins,
  ShieldAlert,
  MapPin,
  Bell,
  TrendingUp,
  GraduationCap,
} from 'lucide-react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_BEARS,
  INITIAL_BUG_BOUNTIES,
  INITIAL_CHATS,
  INITIAL_CHILDREN,
  INITIAL_CIRCLES,
  INITIAL_DOCUMENTS,
  INITIAL_INVOICES,
  INITIAL_LUNCH_TXS,
  INITIAL_NADINARS_ITEMS,
  INITIAL_POLLS,
  INITIAL_POSTS,
  INITIAL_PUP_STUDENTS,
  INITIAL_SIGN_FORMS,
  INITIAL_STORIES,
  INITIAL_STREAMS,
  NADEEN_ASSETS,
} from './data/mockData';
import type {
  AfterSchoolActivity,
  BearSighting,
  BugBountyEntry,
  ChatThread,
  ChildProfile,
  CircleAnnouncement,
  DenDocument,
  FeeInvoice,
  FeedSubSection,
  LabTab,
  LiveEventStream,
  LunchTransaction,
  NadinarItem,
  PackPost,
  PulsePoll,
  PupStudentLocation,
  SessionUser,
  SignPermissionForm,
  StandardTab,
} from './types/nadeen';
import { LoginScreen } from './components/LoginScreen';
import { PublicLifeView } from './components/PublicLifeView';
import { FeedTab } from './components/FeedTab';
import { ChatTab, type ChatFilterId } from './components/ChatTab';
import { VoiceTab } from './components/VoiceTab';
import { VaultTab, type VaultSectionId } from './components/VaultTab';
import { NadeenLabView, type ExtraLabModule } from './components/NadeenLabView';
import { LockScreenModal } from './components/LockScreenModal';
import {
  AdminReportsScreen,
  AllAppsScreen,
  ProfileSettingsScreen,
  type MobileScreenId,
} from './components/AppHubSheet';

const STORAGE_KEY = 'nadeen_wolf_mobile_state_v1';

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [inLabMode, setInLabMode] = useState(false);
  const [standardTab, setStandardTab] = useState<StandardTab>('Feed');
  const [labTab, setLabTab] = useState<LabTab>('AlgLab');
  const [labAlgModule, setLabAlgModule] = useState<ExtraLabModule>('AlgFeed');
  const [feedSubSection, setFeedSubSection] = useState<FeedSubSection>('Pack');
  const [chatFilter, setChatFilter] = useState<ChatFilterId>('All');
  const [vaultSection, setVaultSection] = useState<VaultSectionId>('Den');
  const [overlayScreen, setOverlayScreen] = useState<
    'none' | 'AllApps' | 'Profile' | 'AdminReports'
  >('none');

  // Domain state
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [activeChildId, setActiveChildId] = useState<string>(INITIAL_CHILDREN[0].id);
  const [posts, setPosts] = useState<PackPost[]>(INITIAL_POSTS);
  const [polls, setPolls] = useState<PulsePoll[]>(INITIAL_POLLS);
  const [circles, setCircles] = useState<CircleAnnouncement[]>(INITIAL_CIRCLES);
  const [bears, setBears] = useState<BearSighting[]>(INITIAL_BEARS);
  const [streams, setStreams] = useState<LiveEventStream[]>(INITIAL_STREAMS);
  const [activities, setActivities] = useState<AfterSchoolActivity[]>(INITIAL_ACTIVITIES);
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [documents, setDocuments] = useState<DenDocument[]>(INITIAL_DOCUMENTS);
  const [signForms, setSignForms] = useState<SignPermissionForm[]>(INITIAL_SIGN_FORMS);
  const [lunchTxs, setLunchTxs] = useState<LunchTransaction[]>(INITIAL_LUNCH_TXS);
  const [nadinarItems, setNadinarItems] = useState<NadinarItem[]>(INITIAL_NADINARS_ITEMS);
  const [invoices, setInvoices] = useState<FeeInvoice[]>(INITIAL_INVOICES);
  const [pupStudents, setPupStudents] = useState<PupStudentLocation[]>(INITIAL_PUP_STUDENTS);
  const [bugBounties, setBugBounties] = useState<BugBountyEntry[]>(INITIAL_BUG_BOUNTIES);

  const [lockPreviewCircle, setLockPreviewCircle] = useState<CircleAnnouncement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.childrenList) setChildrenList(saved.childrenList);
      if (saved.posts) setPosts(saved.posts);
      if (saved.polls) setPolls(saved.polls);
      if (saved.circles) setCircles(saved.circles);
      if (saved.bears) setBears(saved.bears);
      if (saved.streams) setStreams(saved.streams);
      if (saved.activities) setActivities(saved.activities);
      if (saved.chats) setChats(saved.chats);
      if (saved.documents) setDocuments(saved.documents);
      if (saved.signForms) setSignForms(saved.signForms);
      if (saved.lunchTxs) setLunchTxs(saved.lunchTxs);
      if (saved.nadinarItems) setNadinarItems(saved.nadinarItems);
      if (saved.invoices) setInvoices(saved.invoices);
      if (saved.bugBounties) setBugBounties(saved.bugBounties);
    } catch {
      // Ignore malformed storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          childrenList,
          posts,
          polls,
          circles,
          bears,
          streams,
          activities,
          chats,
          documents,
          signForms,
          lunchTxs,
          nadinarItems,
          invoices,
          bugBounties,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    childrenList,
    posts,
    polls,
    circles,
    bears,
    streams,
    activities,
    chats,
    documents,
    signForms,
    lunchTxs,
    nadinarItems,
    invoices,
    bugBounties,
  ]);

  const switchSessionUser = (nextUser: SessionUser, startInLab = false) => {
    setUser(nextUser);
    setInLabMode(startInLab && nextUser.canUseLab);
    setOverlayScreen('none');
    setStandardTab('Feed');
    setFeedSubSection('Pack');
    setChatFilter('All');
    setVaultSection('Den');
    if (nextUser.childrenIds.length > 0) {
      setActiveChildId(nextUser.childrenIds[0]);
    } else {
      setActiveChildId(INITIAL_CHILDREN[0].id);
    }
  };

  const navigateToMobileScreen = (screen: MobileScreenId) => {
    setInLabMode(false);
    setOverlayScreen('none');
    switch (screen) {
      case 'HomeFeed':
        setStandardTab('Feed');
        setFeedSubSection('Pack');
        break;
      case 'NadeenCircle':
        setStandardTab('Feed');
        setFeedSubSection('Circle');
        break;
      case 'NadeenBear':
        setStandardTab('Feed');
        setFeedSubSection('Bear');
        break;
      case 'NadeenNow':
        setStandardTab('Feed');
        setFeedSubSection('Now');
        break;
      case 'NadeenJoin':
        setStandardTab('Feed');
        setFeedSubSection('Join');
        break;
      case 'ModerationQueue':
        setStandardTab('Feed');
        setFeedSubSection('Moderation');
        break;
      case 'PupTracker':
        setStandardTab('Feed');
        setFeedSubSection('PupTracker');
        break;
      case 'ChatList':
        setStandardTab('Chat');
        setChatFilter('All');
        break;
      case 'HowlGroups':
        setStandardTab('Chat');
        setChatFilter('Howl');
        break;
      case 'PulsePolls':
        setStandardTab('Voice');
        break;
      case 'VaultDen':
        setStandardTab('Vault');
        setVaultSection('Den');
        break;
      case 'NadeenSign':
        setStandardTab('Vault');
        setVaultSection('Sign');
        break;
      case 'NadeenPay':
        setStandardTab('Vault');
        setVaultSection('Pay');
        break;
      case 'Nadinars':
        setStandardTab('Vault');
        setVaultSection('Nadinars');
        break;
      case 'NadeenFees':
        setStandardTab('Vault');
        setVaultSection('Fees');
        break;
      case 'AdminReports':
        setOverlayScreen('AdminReports');
        break;
      case 'AllApps':
        setOverlayScreen('AllApps');
        break;
      case 'Profile':
        setOverlayScreen('Profile');
        break;
    }
  };

  // Feed / Moderation handlers
  const handleToggleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const handleAddComment = (postId: string, text: string) => {
    if (!user) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: user.name,
                  roleLabel: user.role === 'StudentAdmin' ? 'Student Admin' : user.role,
                  text,
                  timeAgo: 'Just now',
                },
              ],
            }
          : p
      )
    );
  };

  const handleCreatePost = (
    content: string,
    image: string | undefined,
    status: PackPost['moderationStatus'],
    flaggedReason?: string,
    options?: { mediaType?: 'image' | 'video'; classOnly?: boolean }
  ) => {
    if (!user) return;
    const isYoung = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
    const restrictToClass = isYoung || !!options?.classOnly;
    const scopedYear = isYoung
      ? (`Year ${user.yearNumber}` as PackPost['yearScope'])
      : options?.classOnly
      ? ('Year 5' as PackPost['yearScope'])
      : 'All';
    const newPost: PackPost = {
      id: `post-${Date.now()}`,
      authorName: user.name,
      authorRole: user.role,
      campus: restrictToClass ? `Dilmunia campus · Class ${user.classCode}` : 'Dilmunia campus',
      yearScope: scopedYear,
      classCode: user.classCode,
      content,
      image,
      mediaType: options?.mediaType,
      aiToneVerified: status === 'published',
      likes: 0,
      shares: 0,
      timeAgo: 'Just now',
      moderationStatus: status,
      flaggedReason,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleEditPost = (postId: string, newContent: string) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, content: newContent } : p)));
  };

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleStudentAdminDecision = (postId: string, decision: 'approved' | 'rejected') => {
    if (user?.role === 'Teacher') {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                moderationStatus: decision === 'approved' ? 'published' : 'removed',
                aiToneVerified: decision === 'approved',
                timeAgo: 'Just now',
              }
            : p
        )
      );
      return;
    }
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, moderationStatus: 'pending_social_admin', studentAdminDecision: decision }
          : p
      )
    );
  };

  const handleTeacherValidateModeration = (postId: string, approve: boolean) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              moderationStatus: approve ? 'published' : 'removed',
              aiToneVerified: approve,
              timeAgo: 'Just now',
            }
          : p
      )
    );
  };

  const handleVotePoll = (pollId: string, optionId: string) => {
    setPolls((prev) =>
      prev.map((poll) => {
        if (poll.id !== pollId) return poll;
        const previousVote = poll.votedOptionId;
        if (previousVote === optionId) return poll;
        return {
          ...poll,
          votedOptionId: optionId,
          options: poll.options.map((opt) => {
            if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
            if (opt.id === previousVote) return { ...opt, votes: Math.max(0, opt.votes - 1) };
            return opt;
          }),
        };
      })
    );
  };

  const handleCreatePoll = (
    title: string,
    question: string,
    audience: string,
    options: string[]
  ) => {
    const newPoll: PulsePoll = {
      id: `poll-${Date.now()}`,
      title,
      question,
      audience,
      createdBy: user?.name || 'Staff',
      closesIn: 'Closes Next Week',
      options: options.map((label, idx) => ({ id: `opt-${Date.now()}-${idx}`, label, votes: 1 })),
    };
    setPolls((prev) => [newPoll, ...prev]);
  };

  const handleCreateCircle = (
    title: string,
    body: string,
    targetGroup: string,
    tierOne: boolean
  ) => {
    const item: CircleAnnouncement = {
      id: `cir-${Date.now()}`,
      title,
      titleAr: `إشعار رسمي: ${title}`,
      body,
      bodyAr: `تفاصيل الإشعار المدرسي: ${body}`,
      targetGroup,
      author: user?.name || 'Nadeen Staff',
      timestamp: 'Just now',
      tierOneAlert: tierOne,
    };
    setCircles((prev) => [item, ...prev]);
  };

  const handleAddBearSighting = (
    location: string,
    country: string,
    caption: string,
    image?: string
  ) => {
    const item: BearSighting = {
      id: `bear-${Date.now()}`,
      bearName: 'Barnaby Bear',
      location,
      country,
      submittedBy: user?.name || 'Nadeen Community',
      caption,
      image: image || NADEEN_ASSETS.nadeenBear,
      dateLabel: 'Just now',
      likes: 1,
      likedByMe: true,
    };
    setBears((prev) => [item, ...prev]);
  };

  const handleToggleLikeBear = (bearId: string) => {
    setBears((prev) =>
      prev.map((b) =>
        b.id === bearId
          ? { ...b, likedByMe: !b.likedByMe, likes: b.likedByMe ? b.likes - 1 : b.likes + 1 }
          : b
      )
    );
  };

  const handleToggleMetaCircle = (circleId: string) => {
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, replicatedToMeta: !c.replicatedToMeta } : c))
    );
  };

  const handleToggleMetaBear = (bearId: string) => {
    setBears((prev) =>
      prev.map((b) => (b.id === bearId ? { ...b, replicatedToMeta: !b.replicatedToMeta } : b))
    );
  };

  const handleToggleMetaStream = (streamId: string) => {
    setStreams((prev) =>
      prev.map((s) => (s.id === streamId ? { ...s, replicatedToMeta: !s.replicatedToMeta } : s))
    );
  };

  const handleAcknowledgeCircle = (circleId: string) => {
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, acknowledged: true } : c))
    );
  };

  const handleToggleEnrollActivity = (
    activityId: string,
    details?: { childName: string; pickupMethod: string; medicalNote?: string }
  ) => {
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== activityId) return act;
        if (act.enrolled) {
          const nextRoster = (act.enrolledRoster || []).filter(
            (name) => name !== act.enrolledChildName
          );
          return {
            ...act,
            enrolled: false,
            enrolledCount: Math.max(0, act.enrolledCount - 1),
            enrolledChildName: undefined,
            pickupMethod: undefined,
            medicalNote: undefined,
            passCode: undefined,
            enrolledRoster: nextRoster,
          };
        }
        const registrant =
          details?.childName ||
          (user?.role === 'Student' || user?.role === 'StudentAdmin'
            ? `${user.name} (Year ${user.yearNumber})`
            : 'Layla Al-Khalifa (Year 5)');
        const passCode = `JOIN-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const currentRoster = act.enrolledRoster || [];
        return {
          ...act,
          enrolled: true,
          enrolledCount: Math.min(act.capacity, act.enrolledCount + 1),
          enrolledChildName: registrant,
          pickupMethod: details?.pickupMethod || 'Parent Pickup · Main Gate',
          medicalNote: details?.medicalNote,
          passCode,
          enrolledRoster: currentRoster.includes(registrant)
            ? currentRoster
            : [registrant, ...currentRoster],
        };
      })
    );
  };

  const handleCreateActivity = (draft: {
    name: string;
    dayTime: string;
    coach: string;
    location: string;
    yearRange: string;
    capacity: number;
  }) => {
    const newAct: AfterSchoolActivity = {
      id: `act-${Date.now()}`,
      name: draft.name,
      dayTime: draft.dayTime,
      coach: draft.coach,
      location: draft.location,
      yearRange: draft.yearRange,
      capacity: draft.capacity,
      enrolledCount: 0,
      enrolled: false,
      enrolledRoster: [],
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const handleSendChatMessage = (threadId: string, text: string) => {
    setChats((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              subtitle: `Last message - You: ${text}`,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: user?.name || 'Prospective Family',
                  senderRole: user?.role || 'Public',
                  isMe: true,
                  text,
                  time: 'Just now',
                },
              ],
            }
          : t
      )
    );
  };

  const handleToggleThreadArabic = (threadId: string) => {
    setChats((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, translatedToArabic: !t.translatedToArabic } : t
      )
    );
  };

  const handleDeleteChatMessage = (threadId: string, messageId: string) => {
    setChats((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.filter((m) => m.id !== messageId),
            }
          : t
      )
    );
  };

  const handleCreateChatThread = (
    title: string,
    category: ChatThread['category'],
    initialMessage: string
  ) => {
    const newId = `chat-${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      title,
      subtitle: `Last message - You: ${initialMessage}`,
      category,
      unreadCount: 0,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: user?.name || 'You',
          senderRole: user?.role || 'Parent',
          isMe: true,
          text: initialMessage,
          time: 'Just now',
        },
      ],
    };
    setChats((prev) => [newThread, ...prev]);
    return newId;
  };

  const handleUploadDenDocument = (
    childId: string,
    title: string,
    category: DenDocument['category'],
    summary: string
  ) => {
    const newDoc: DenDocument = {
      id: `doc-${Date.now()}`,
      childId,
      title,
      category,
      updatedAt: 'Uploaded Today',
      statusText: 'Synced to M-Files · Pending Verification',
      fileSize: '420 KB PDF',
      mFilesRef: `MF-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      summary,
    };
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleSignForm = (formId: string, signerName: string) => {
    setSignForms((prev) =>
      prev.map((f) =>
        f.id === formId
          ? { ...f, status: 'Signed', signedBy: signerName, signedAt: 'Just now · Verified' }
          : f
      )
    );
  };

  const handleTopUpLunch = (
    childId: string,
    amountBhd: number,
    method: 'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay' = 'BenefitPay'
  ) => {
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === childId ? { ...c, lunchBalanceBhd: c.lunchBalanceBhd + amountBhd } : c
      )
    );
    setLunchTxs((prev) => [
      {
        id: `ltx-${Date.now()}`,
        childId,
        itemName: `Nadeen Pay Wallet Top-up (${method})`,
        amountBhd,
        dateLabel: 'Today · Just now',
        type: 'Parent Top-up',
      },
      ...prev,
    ]);
  };

  const handleSetLunchLimit = (childId: string, limitBhd: number) => {
    setChildrenList((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, dailyLunchLimitBhd: limitBhd } : c))
    );
  };

  const handleOrderLunch = (childId: string, itemName: string, priceBhd: number) => {
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === childId
          ? { ...c, lunchBalanceBhd: Math.max(0, c.lunchBalanceBhd - priceBhd) }
          : c
      )
    );
    setLunchTxs((prev) => [
      {
        id: `ltx-${Date.now()}`,
        childId,
        itemName,
        amountBhd: -priceBhd,
        dateLabel: 'Today · Just now',
        type: 'Meal Purchase',
      },
      ...prev,
    ]);
  };

  const handleRedeemNadinar = (childId: string, itemId: string) => {
    const item = nadinarItems.find((i) => i.id === itemId);
    if (!item || item.purchased) return;
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === childId
          ? { ...c, nadinarsBalance: Math.max(0, c.nadinarsBalance - item.costNadinars) }
          : c
      )
    );
    setNadinarItems((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, purchased: true, stock: Math.max(0, i.stock - 1) } : i
      )
    );
  };

  const handleListNadinarItem = (title: string, category: string, costNadinars: number) => {
    setNadinarItems((prev) => [
      {
        id: `nad-${Date.now()}`,
        title,
        category,
        costNadinars,
        stock: 3,
        sellerName: user?.name || 'Nadeen Student',
        isMyListing: true,
      },
      ...prev,
    ]);
  };

  const handleSimulateSaleEarned = (childId: string, itemId: string) => {
    const item = nadinarItems.find((i) => i.id === itemId);
    if (!item || item.stock <= 0) return;
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === childId ? { ...c, nadinarsBalance: c.nadinarsBalance + item.costNadinars } : c
      )
    );
    setNadinarItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, stock: Math.max(0, i.stock - 1) } : i))
    );
  };

  const handlePayInvoice = (
    invoiceId: string,
    method: 'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay' | 'External Link'
  ) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'Paid', paidMethod: method, paidAt: 'Paid Today' }
          : inv
      )
    );
  };

  const handleUpdatePupStudentStatus = (studentId: string) => {
    setPupStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, status: 'In Group', distanceMeters: 10, xPercent: 51, yPercent: 49 }
          : s
      )
    );
  };

  const handleSimulatePupMovement = () => {
    setPupStudents((prev) =>
      prev.map((s) => {
        const dx = Math.round((Math.random() - 0.5) * 6);
        const dy = Math.round((Math.random() - 0.5) * 6);
        const nextX = Math.max(25, Math.min(76, s.xPercent + dx));
        const nextY = Math.max(30, Math.min(74, s.yPercent + dy));
        const dist = Math.max(3, Math.round(Math.hypot(nextX - 48, nextY - 47) * 1.4));
        return {
          ...s,
          xPercent: nextX,
          yPercent: nextY,
          distanceMeters: dist,
          status: dist > 30 ? 'Edge Alert' : 'In Group',
        };
      })
    );
  };

  const handleSubmitBug = (
    title: string,
    area: string,
    severity: BugBountyEntry['severity']
  ) => {
    setBugBounties((prev) => [
      {
        id: `bug-${Date.now()}`,
        title,
        area,
        severity,
        status: 'Under Review',
        submittedBy: user?.name || 'Student',
        votes: 1,
      },
      ...prev,
    ]);
  };

  const handleVoteBugIdea = (id: string) => {
    setBugBounties((prev) =>
      prev.map((b) => (b.id === id ? { ...b, votes: (b.votes ?? 1) + 1 } : b))
    );
  };

  // Pure Mobile-Size Viewport Wrapper (no web-sized desktop sidebars)
  const renderMobileFrame = (children: React.ReactNode) => (
    <div className="min-h-[100dvh] bg-[#E8E6DF] flex items-center justify-center sm:py-4 sm:px-4">
      <div className="w-full max-w-[412px] h-[100dvh] sm:h-[844px] bg-[#F5F4F0] sm:rounded-[40px] sm:border-[7px] sm:border-[#161D19] sm:shadow-2xl overflow-hidden flex flex-col relative">
        {/* Subtle Phone Status Bar on sm+ */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1 bg-white text-[11px] font-semibold text-stone-800 shrink-0 select-none">
          <span className="tabular-nums">9:41</span>
          <div className="w-20 h-4 rounded-full bg-[#161D19]" aria-hidden="true" />
          <span className="tabular-nums">5G · 100%</span>
        </div>
        {children}
      </div>
    </div>
  );

  // Route 1: Login Screen
  if (!user) {
    return renderMobileFrame(<LoginScreen onLogin={switchSessionUser} />);
  }

  // Route 2: Public Unauthenticated User (Nadeen Life + Admissions Chat only)
  if (user.role === 'Public') {
    const enrollmentThread = chats.find((c) => c.id === 'chat-admissions') || chats[0];
    return renderMobileFrame(
      <PublicLifeView
        posts={posts}
        announcements={circles}
        bears={bears}
        streams={streams}
        enrollmentMessages={enrollmentThread.messages}
        onSendEnrollmentMessage={(text) => handleSendChatMessage(enrollmentThread.id, text)}
        onExitToLogin={() => setUser(null)}
      />
    );
  }

  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
  const isTeacher = user.role === 'Teacher';

  const totalUnreadChats = chats
    .filter((c) => {
      if (user.role === 'Student' || user.role === 'StudentAdmin') {
        if (c.category === 'Howl') return false;
        if (isYoungStudent && (c.id === 'chat-davies' || c.id === 'chat-admissions')) return false;
      } else if (user.role === 'Parent' && c.id === 'chat-lin-3a') {
        return false;
      } else if (isTeacher && (c.id === 'chat-howl-8a' || c.id === 'chat-lin-3a')) {
        return false;
      }
      return true;
    })
    .reduce((sum, t) => sum + t.unreadCount, 0);

  const vaultElement = (
    <VaultTab
      user={user}
      childrenList={childrenList}
      activeChildId={activeChildId}
      onSelectChild={setActiveChildId}
      activeSection={vaultSection}
      onSectionChange={setVaultSection}
      documents={documents}
      signForms={signForms}
      lunchTxs={lunchTxs}
      nadinarItems={nadinarItems}
      invoices={invoices}
      onSignForm={handleSignForm}
      onUploadDocument={handleUploadDenDocument}
      onTopUpLunch={handleTopUpLunch}
      onOrderLunch={handleOrderLunch}
      onSetLunchLimit={handleSetLunchLimit}
      onRedeemNadinar={handleRedeemNadinar}
      onListNadinarItem={handleListNadinarItem}
      onSimulateSaleEarned={handleSimulateSaleEarned}
      onPayInvoice={handlePayInvoice}
    />
  );

  const isParent = user.role === 'Parent';
  const isStudentAdmin = user.role === 'StudentAdmin';
  const activeChild =
    childrenList.find((c) => c.id === activeChildId) || childrenList[0];

  const pendingSignCount = signForms.filter(
    (f) => f.childId === activeChild.id && f.status === 'Pending Signature'
  ).length;
  const unpaidFeesCount = isParent
    ? invoices.filter((i) => i.childId === activeChild.id && i.status === 'Unpaid').length
    : 0;
  const pendingVaultCount = pendingSignCount + unpaidFeesCount;
  const pendingModCount =
    isStudentAdmin || isTeacher
      ? posts.filter(
          (p) =>
            p.moderationStatus === 'pending_student_admin' ||
            p.moderationStatus === 'pending_social_admin'
        ).length
      : 0;

  const quickActionItems: {
    id: string;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: 'forest' | 'gold' | 'amber';
    badge?: number;
    onClick: () => void;
  }[] = isParent
    ? [
        {
          id: 'qa-pay',
          label: 'Lunch Wallet',
          sub: `BHD ${activeChild.lunchBalanceBhd.toFixed(2)}`,
          icon: Utensils,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenPay'),
        },
        {
          id: 'qa-sign',
          label: 'Sign Forms',
          sub: pendingSignCount > 0 ? `${pendingSignCount} pending` : 'All signed',
          icon: PenTool,
          tone: pendingSignCount > 0 ? 'amber' : 'forest',
          badge: pendingSignCount,
          onClick: () => navigateToMobileScreen('NadeenSign'),
        },
        {
          id: 'qa-fees',
          label: 'School Fees',
          sub: unpaidFeesCount > 0 ? `${unpaidFeesCount} due` : 'Up to date',
          icon: CreditCard,
          tone: unpaidFeesCount > 0 ? 'amber' : 'gold',
          badge: unpaidFeesCount,
          onClick: () => navigateToMobileScreen('NadeenFees'),
        },
        {
          id: 'qa-howl',
          label: 'Parent Chat',
          sub: 'Nadeen Howl',
          icon: Users,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('HowlGroups'),
        },
      ]
    : isYoungStudent
    ? [
        {
          id: 'qa-lunch',
          label: 'Lunch Pass',
          sub: `BHD ${activeChild.lunchBalanceBhd.toFixed(2)}`,
          icon: Utensils,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenPay'),
        },
        {
          id: 'qa-teacher',
          label: 'Ask Teacher',
          sub: 'Mrs. Lin',
          icon: MessageCircle,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('ChatList'),
        },
        {
          id: 'qa-clubs',
          label: 'My Clubs',
          sub: 'After school',
          icon: Calendar,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenJoin'),
        },
        {
          id: 'qa-safety',
          label: 'Safety Class',
          sub: 'Learn & quiz',
          icon: GraduationCap,
          tone: 'gold',
          onClick: () => {
            setOverlayScreen('none');
            setLabTab('AlgLab');
            setLabAlgModule('SocialClass');
            setInLabMode(true);
          },
        },
      ]
    : isTeacher
    ? [
        {
          id: 'qa-mod',
          label: 'Mod Queue',
          sub: pendingModCount > 0 ? `${pendingModCount} waiting` : 'All clear',
          icon: ShieldAlert,
          tone: pendingModCount > 0 ? 'amber' : 'forest',
          badge: pendingModCount,
          onClick: () => navigateToMobileScreen('ModerationQueue'),
        },
        {
          id: 'qa-pup',
          label: 'Pup Tracker',
          sub: 'Trip GPS map',
          icon: MapPin,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('PupTracker'),
        },
        {
          id: 'qa-circle',
          label: 'School Alerts',
          sub: 'Nadeen Circle',
          icon: Bell,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('NadeenCircle'),
        },
        {
          id: 'qa-reports',
          label: 'Reports',
          sub: 'Meals & fees',
          icon: TrendingUp,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('AdminReports'),
        },
      ]
    : isStudentAdmin
    ? [
        {
          id: 'qa-mod',
          label: 'Mod Queue',
          sub: pendingModCount > 0 ? `${pendingModCount} to review` : 'All clear',
          icon: ShieldAlert,
          tone: pendingModCount > 0 ? 'amber' : 'forest',
          badge: pendingModCount,
          onClick: () => navigateToMobileScreen('ModerationQueue'),
        },
        {
          id: 'qa-lunch',
          label: 'Lunch Pass',
          sub: `BHD ${activeChild.lunchBalanceBhd.toFixed(2)}`,
          icon: Utensils,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenPay'),
        },
        {
          id: 'qa-nadinars',
          label: 'Nadinars',
          sub: `${activeChild.nadinarsBalance} coins`,
          icon: Coins,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('Nadinars'),
        },
        {
          id: 'qa-lab',
          label: 'AI & Lab',
          sub: 'Coach & tools',
          icon: Sparkles,
          tone: 'gold',
          onClick: () => {
            setOverlayScreen('none');
            setLabTab('AlgLab');
            setLabAlgModule('AlgFeed');
            setInLabMode(true);
          },
        },
      ]
    : [
        {
          id: 'qa-lunch',
          label: 'Lunch Pass',
          sub: `BHD ${activeChild.lunchBalanceBhd.toFixed(2)}`,
          icon: Utensils,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenPay'),
        },
        {
          id: 'qa-nadinars',
          label: 'Nadinars',
          sub: `${activeChild.nadinarsBalance} coins`,
          icon: Coins,
          tone: 'gold',
          onClick: () => navigateToMobileScreen('Nadinars'),
        },
        {
          id: 'qa-clubs',
          label: 'Clubs',
          sub: 'Sign up',
          icon: Calendar,
          tone: 'forest',
          onClick: () => navigateToMobileScreen('NadeenJoin'),
        },
        {
          id: 'qa-lab',
          label: 'AI & Lab',
          sub: 'Coach & class',
          icon: Sparkles,
          tone: 'gold',
          onClick: () => {
            setOverlayScreen('none');
            setLabTab('AlgLab');
            setLabAlgModule('AlgFeed');
            setInLabMode(true);
          },
        },
      ];

  const showQuickActions =
    overlayScreen === 'none' && !inLabMode && standardTab === 'Feed' && feedSubSection === 'Pack';

  const headerTitle =
    overlayScreen === 'AllApps'
      ? 'All Services'
      : overlayScreen === 'Profile'
      ? 'My Account'
      : overlayScreen === 'AdminReports'
      ? 'Admin Reports'
      : inLabMode
      ? labTab === 'AlgLab'
        ? 'Nadeen Lab'
        : labTab === 'AICoach'
        ? 'AI Coach'
        : labTab === 'PollSandbox'
        ? 'Poll Sandbox'
        : 'Pay & Docs'
      : standardTab === 'Feed'
      ? feedSubSection === 'Pack'
        ? isYoungStudent
          ? `Class ${user.classCode}`
          : 'The Pack'
        : feedSubSection === 'PupTracker'
        ? 'Pup Tracker'
        : feedSubSection === 'Moderation'
        ? 'Mod Queue'
        : `Nadeen ${feedSubSection}`
      : standardTab === 'Chat'
      ? chatFilter === 'Howl'
        ? 'Nadeen Howl'
        : 'Messages'
      : standardTab === 'Voice'
      ? 'Nadeen Pulse'
      : vaultSection === 'Den'
      ? 'Nadeen Den'
      : vaultSection === 'Sign'
      ? 'Nadeen Sign'
      : vaultSection === 'Pay'
      ? 'Nadeen Pay'
      : vaultSection === 'Nadinars'
      ? 'Nadinars'
      : 'Nadeen Fees';

  const showBackInHeader = overlayScreen !== 'none';

  return renderMobileFrame(
    <>
      {/* Compact Sticky Mobile Top App Bar (56px) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-3.5 h-[56px] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {showBackInHeader ? (
            <button
              type="button"
              onClick={() => setOverlayScreen('none')}
              aria-label="Back to app"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-stone-100 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-stone-800" />
            </button>
          ) : (
            <img
              src={NADEEN_ASSETS.wolfCrest}
              alt="Nadeen Wolf"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#C6A464]/40 shrink-0"
            />
          )}
          <div className="min-w-0">
            <h1
              className="text-sm font-bold text-[#1B4332] truncate leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {headerTitle}
            </h1>
            <p className="text-[11px] text-stone-500 truncate">
              {user.name} ·{' '}
              {user.role === 'StudentAdmin'
                ? 'Student Admin'
                : user.role === 'Student'
                ? `Year ${user.yearNumber}`
                : user.role}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {user.canUseLab && overlayScreen === 'none' && (
            <button
              type="button"
              role="switch"
              aria-checked={inLabMode}
              onClick={() => setInLabMode((v) => !v)}
              className={`min-h-[38px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                inLabMode
                  ? 'bg-[#1B4332] text-white shadow-xs'
                  : 'bg-[#F6F0E3] text-[#1B4332] hover:bg-[#ece2cd]'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${inLabMode ? 'text-[#D4B77E]' : 'text-[#C6A464]'}`} />
              <span>{inLabMode ? 'Exit Lab' : 'Lab'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setOverlayScreen((curr) => (curr === 'AllApps' ? 'none' : 'AllApps'))
            }
            aria-label="Open all Nadeen Wolf services"
            title="All Services"
            className={`min-h-[38px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
              overlayScreen === 'AllApps'
                ? 'bg-[#1B4332] text-white'
                : 'border border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setOverlayScreen((curr) => (curr === 'Profile' ? 'none' : 'Profile'))
            }
            aria-label="My profile and account settings"
            title="My Account"
            className={`min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center transition-colors ${
              overlayScreen === 'Profile'
                ? 'bg-[#1B4332] text-white'
                : 'border border-stone-200 text-stone-700 hover:bg-stone-50'
            }`}
          >
            <UserCircle2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Mobile Viewport */}
      <main className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-6 bg-[#F5F4F0]">
        {overlayScreen === 'AllApps' ? (
          <AllAppsScreen
            user={user}
            childrenList={childrenList}
            activeChildId={activeChildId}
            onSelectChild={setActiveChildId}
            onNavigate={navigateToMobileScreen}
            onEnterLab={(tab, mod) => {
              setOverlayScreen('none');
              if (tab) setLabTab(tab);
              if (mod) setLabAlgModule(mod);
              setInLabMode(true);
            }}
            onOpenLockAlert={() => setLockPreviewCircle(circles[0])}
            onSignOut={() => setUser(null)}
          />
        ) : overlayScreen === 'Profile' ? (
          <ProfileSettingsScreen
            user={user}
            childrenList={childrenList}
            activeChildId={activeChildId}
            onSelectChild={setActiveChildId}
            onNavigate={navigateToMobileScreen}
            onEnterLab={(tab, mod) => {
              setOverlayScreen('none');
              if (tab) setLabTab(tab);
              if (mod) setLabAlgModule(mod);
              setInLabMode(true);
            }}
            onOpenLockAlert={() => setLockPreviewCircle(circles[0])}
            onSignOut={() => setUser(null)}
          />
        ) : overlayScreen === 'AdminReports' && isTeacher ? (
          <AdminReportsScreen
            posts={posts}
            circles={circles}
            bears={bears}
            activities={activities}
            lunchTxs={lunchTxs}
            invoices={invoices}
            childrenList={childrenList}
            onBack={() => setOverlayScreen('none')}
          />
        ) : inLabMode && user.canUseLab ? (
          <NadeenLabView
            user={user}
            activeLabTab={labTab}
            onSwitchLabTab={setLabTab}
            activeAlgModule={labAlgModule}
            onAlgModuleChange={setLabAlgModule}
            polls={polls}
            bugBounties={bugBounties}
            onSubmitBug={handleSubmitBug}
            onVoteBugIdea={handleVoteBugIdea}
            vaultElement={vaultElement}
          />
        ) : (
          <>
            {showQuickActions && (
              <section aria-label="Quick Actions" className="mb-3.5">
                <div className="grid grid-cols-4 gap-2">
                  {quickActionItems.map((qa) => {
                    const QIcon = qa.icon;
                    const iconWell =
                      qa.tone === 'amber'
                        ? 'bg-amber-50 text-amber-700'
                        : qa.tone === 'gold'
                        ? 'bg-[#F6F0E3] text-[#8C6D32]'
                        : 'bg-[#1B4332]/10 text-[#1B4332]';
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={qa.onClick}
                        className="relative bg-white rounded-2xl border border-stone-200/90 hover:border-[#1B4332] active:scale-[0.98] p-2.5 flex flex-col items-center text-center gap-1.5 shadow-2xs"
                      >
                        {qa.badge && qa.badge > 0 ? (
                          <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                            {qa.badge}
                          </span>
                        ) : null}
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconWell}`}
                        >
                          <QIcon className="w-4 h-4" />
                        </span>
                        <div className="w-full min-w-0">
                          <p className="text-[11px] font-semibold text-stone-900 truncate leading-tight">
                            {qa.label}
                          </p>
                          <p className="text-[10px] text-stone-500 truncate mt-0.5 leading-tight">
                            {qa.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {standardTab === 'Feed' && (
              <FeedTab
                user={user}
                childrenList={
                  user.role === 'Parent' || user.role === 'Student' || user.role === 'StudentAdmin'
                    ? childrenList.filter((c) => user.childrenIds.includes(c.id))
                    : childrenList
                }
                subSection={feedSubSection}
                onSubSectionChange={setFeedSubSection}
                stories={INITIAL_STORIES}
                posts={posts}
                polls={polls}
                circles={circles}
                bears={bears}
                streams={streams}
                activities={activities}
                pupStudents={pupStudents}
                chats={chats}
                onToggleLikePost={handleToggleLikePost}
                onAddComment={handleAddComment}
                onVotePoll={handleVotePoll}
                onCreatePost={handleCreatePost}
                onEditPost={handleEditPost}
                onDeletePost={handleDeletePost}
                onStudentAdminDecision={handleStudentAdminDecision}
                onTeacherValidateModeration={handleTeacherValidateModeration}
                onCreateCircle={handleCreateCircle}
                onAcknowledgeCircle={handleAcknowledgeCircle}
                onAddBearSighting={handleAddBearSighting}
                onToggleLikeBear={handleToggleLikeBear}
                onToggleEnrollActivity={handleToggleEnrollActivity}
                onCreateActivity={handleCreateActivity}
                onOpenLockScreenPreview={(circle) => setLockPreviewCircle(circle)}
                onUpdatePupStudentStatus={handleUpdatePupStudentStatus}
                onSimulatePupMovement={handleSimulatePupMovement}
                onToggleMetaCircle={handleToggleMetaCircle}
                onToggleMetaBear={handleToggleMetaBear}
                onToggleMetaStream={handleToggleMetaStream}
              />
            )}

            {standardTab === 'Chat' && (
              <ChatTab
                user={user}
                threads={chats}
                activeFilter={chatFilter}
                onFilterChange={setChatFilter}
                onSendMessage={handleSendChatMessage}
                onDeleteMessage={handleDeleteChatMessage}
                onCreateThread={handleCreateChatThread}
                onToggleThreadArabic={handleToggleThreadArabic}
                onMarkThreadRead={(threadId) =>
                  setChats((prev) =>
                    prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
                  )
                }
              />
            )}

            {standardTab === 'Voice' && (
              <VoiceTab
                user={user}
                polls={polls}
                onVotePoll={handleVotePoll}
                onCreatePoll={handleCreatePoll}
                onJumpToFeedSection={(sec) => {
                  setStandardTab('Feed');
                  setFeedSubSection(sec);
                }}
              />
            )}

            {standardTab === 'Vault' && vaultElement}
          </>
        )}
      </main>

      {/* Sticky 4-Tab Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="sticky bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shrink-0"
      >
        {inLabMode && user.canUseLab ? (
          <div className="grid grid-cols-4 h-16">
            {[
              { id: 'AlgLab' as LabTab, label: 'Lab Home', icon: SlidersHorizontal },
              { id: 'AICoach' as LabTab, label: 'AI Coach', icon: Sparkles },
              { id: 'PollSandbox' as LabTab, label: 'Poll Lab', icon: BarChart2 },
              { id: 'Vault' as LabTab, label: isTeacher ? 'Class Docs' : 'Pay & Docs', icon: Shield },
            ].map((item) => {
              const Icon = item.icon;
              const active = overlayScreen === 'none' && labTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOverlayScreen('none');
                    setLabTab(item.id);
                  }}
                  className={`relative flex flex-col items-center justify-center text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#1B4332]' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#1B4332]" />
                  )}
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-4 h-16">
            {[
              {
                id: 'Feed' as StandardTab,
                label: 'Home',
                icon: Newspaper,
                badge: pendingModCount,
              },
              {
                id: 'Chat' as StandardTab,
                label: 'Chat',
                icon: MessageCircle,
                badge: totalUnreadChats,
              },
              { id: 'Voice' as StandardTab, label: 'Polls', icon: Mic },
              {
                id: 'Vault' as StandardTab,
                label: isTeacher ? 'Class Docs' : 'Pay & Docs',
                icon: Shield,
                badge: pendingVaultCount,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = overlayScreen === 'none' && standardTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOverlayScreen('none');
                    setStandardTab(item.id);
                  }}
                  className={`relative flex flex-col items-center justify-center text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-[#1B4332]' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#1B4332]" />
                  )}
                  <div className="relative">
                    <Icon className="w-5 h-5 mb-0.5" />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C6A464] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Tier-1 Home-Screen Alert Preview Modal (Page 5) */}
      <LockScreenModal
        open={!!lockPreviewCircle}
        onClose={() => setLockPreviewCircle(null)}
        titleEn={lockPreviewCircle?.title || 'School is open today'}
        titleAr={lockPreviewCircle?.titleAr || 'المدرسة مفتوحة اليوم'}
        bodyEn={lockPreviewCircle?.body || ''}
      />
    </>
  );
}
