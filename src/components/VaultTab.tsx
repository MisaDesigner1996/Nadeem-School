import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  Download,
  PenTool,
  Utensils,
  Coins,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  X,
  Send,
  Lock,
  ExternalLink,
  Smartphone,
  QrCode,
  Plus,
  ShoppingBag,
  Upload,
  SlidersHorizontal,
  FolderLock,
} from 'lucide-react';
import { censorBadWords, LUNCH_MENU, NADEEN_ASSETS } from '../data/mockData';
import type {
  ChildProfile,
  DenDocument,
  FeeInvoice,
  LunchMenuItem,
  LunchTransaction,
  NadinarItem,
  SessionUser,
  SignPermissionForm,
} from '../types/nadeen';

export type VaultSectionId = 'Den' | 'Sign' | 'Pay' | 'Nadinars' | 'Fees';

interface VaultTabProps {
  user: SessionUser;
  childrenList: ChildProfile[];
  activeChildId: string;
  onSelectChild: (childId: string) => void;
  activeSection?: VaultSectionId;
  onSectionChange?: (sec: VaultSectionId) => void;
  documents: DenDocument[];
  signForms: SignPermissionForm[];
  lunchTxs: LunchTransaction[];
  nadinarItems: NadinarItem[];
  invoices: FeeInvoice[];
  onSignForm: (formId: string, signerName: string) => void;
  onUploadDocument?: (
    childId: string,
    title: string,
    category: DenDocument['category'],
    summary: string
  ) => void;
  onTopUpLunch: (
    childId: string,
    amountBhd: number,
    method?: 'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay'
  ) => void;
  onOrderLunch: (childId: string, itemName: string, priceBhd: number) => void;
  onSetLunchLimit?: (childId: string, limitBhd: number) => void;
  onRedeemNadinar: (childId: string, itemId: string) => void;
  onListNadinarItem?: (title: string, category: string, costNadinars: number) => void;
  onSimulateSaleEarned?: (childId: string, itemId: string) => void;
  onPayInvoice: (
    invoiceId: string,
    method: 'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay' | 'External Link'
  ) => void;
}

export const VaultTab: React.FC<VaultTabProps> = ({
  user,
  childrenList,
  activeChildId,
  onSelectChild,
  activeSection,
  onSectionChange,
  documents,
  signForms,
  lunchTxs,
  nadinarItems,
  invoices,
  onSignForm,
  onUploadDocument,
  onTopUpLunch,
  onOrderLunch,
  onSetLunchLimit,
  onRedeemNadinar,
  onListNadinarItem,
  onSimulateSaleEarned,
  onPayInvoice,
}) => {
  const isParent = user.role === 'Parent';
  const isTeacher = user.role === 'Teacher';
  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
  const isStudent = user.role === 'Student' || user.role === 'StudentAdmin';
  const canSelfOrderLunch = isParent || (isStudent && !isYoungStudent);

  const [internalSection, setInternalSection] = useState<VaultSectionId>('Den');
  const section = activeSection ?? internalSection;
  const setSection = (next: VaultSectionId) => {
    setInternalSection(next);
    onSectionChange?.(next);
  };

  // Den state
  const [docFilter, setDocFilter] = useState<'All' | DenDocument['category']>('All');
  const [previewDoc, setPreviewDoc] = useState<DenDocument | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState<DenDocument['category']>('Identity / CPR');
  const [uploadSummary, setUploadSummary] = useState('');

  // Sign state
  const [signingForm, setSigningForm] = useState<SignPermissionForm | null>(null);
  const [typedSignature, setTypedSignature] = useState(user.name);
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const [consentChecked, setConsentChecked] = useState(true);
  const [auditForm, setAuditForm] = useState<SignPermissionForm | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  // Nadeen Pay complete flow state
  const [menuCategory, setMenuCategory] = useState<'All' | LunchMenuItem['category']>('All');
  const [lunchTray, setLunchTray] = useState<{ item: LunchMenuItem; qty: number }[]>([]);
  const [qrCheckoutOpen, setQrCheckoutOpen] = useState(false);
  const [lunchReceipt, setLunchReceipt] = useState<{
    itemsLabel: string;
    totalBhd: number;
  } | null>(null);
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState(20);
  const [topUpMethod, setTopUpMethod] = useState<'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay'>(
    'BenefitPay'
  );
  const [topUpReceiptBhd, setTopUpReceiptBhd] = useState<{ amount: number; method: string } | null>(
    null
  );
  const [limitSettingsOpen, setLimitSettingsOpen] = useState(false);

  // Shared proper checkout form details (Bahrain BenefitPay / Card / Apple Pay)
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardCvv, setCardCvv] = useState('•••');
  const [benefitMobile, setBenefitMobile] = useState('+973 3944 8210');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Nadinars complete buy/sell flow state
  const [nadinarTab, setNadinarTab] = useState<'Buy' | 'Sell'>('Buy');
  const [sellTitle, setSellTitle] = useState('');
  const [sellCategory, setSellCategory] = useState('Student Craft');
  const [sellPrice, setSellPrice] = useState('35');
  const [confirmBuyItem, setConfirmBuyItem] = useState<NadinarItem | null>(null);
  const [nadinarReceipt, setNadinarReceipt] = useState<{
    item: NadinarItem;
    orderId: string;
  } | null>(null);

  // payGCC checkout state
  const [checkoutInvoice, setCheckoutInvoice] = useState<FeeInvoice | null>(null);
  const [paidReceiptInvoice, setPaidReceiptInvoice] = useState<{
    invoice: FeeInvoice;
    method: string;
  } | null>(null);
  const [payMethod, setPayMethod] = useState<'BenefitPay' | 'Debit/Credit Card' | 'Apple Pay'>(
    'BenefitPay'
  );
  const [externalLinkInvoice, setExternalLinkInvoice] = useState<FeeInvoice | null>(null);
  const [externalRecipient, setExternalRecipient] = useState('hr-payroll@bapco.bh');
  const [externalChannel, setExternalChannel] = useState<'WhatsApp' | 'Email'>('WhatsApp');
  const [vaultToast, setVaultToast] = useState('');

  const visibleChildren = isParent
    ? childrenList.filter((c) => user.childrenIds.includes(c.id))
    : isStudent
    ? childrenList.filter((c) => user.childrenIds.includes(c.id))
    : childrenList.filter((c) => c.classCode === user.classCode);

  const activeChild =
    visibleChildren.find((c) => c.id === activeChildId) || visibleChildren[0] || childrenList[0];

  const childDocs = documents.filter(
    (d) => d.childId === activeChild.id && (docFilter === 'All' || d.category === docFilter)
  );
  const childForms = signForms.filter((f) => f.childId === activeChild.id);
  const childLunchTxs = lunchTxs.filter((t) => t.childId === activeChild.id);
  const childInvoices = invoices.filter((inv) => inv.childId === activeChild.id);

  const dailyLimit = activeChild.dailyLunchLimitBhd ?? 5.0;
  const spentTodayBhd = useMemo(
    () =>
      childLunchTxs
        .filter(
          (t) =>
            t.type === 'Meal Purchase' &&
            (t.dateLabel.includes('Today') || t.dateLabel === 'Just now')
        )
        .reduce((sum, t) => sum + Math.abs(t.amountBhd), 0),
    [childLunchTxs]
  );

  const trayTotalBhd = lunchTray.reduce((s, row) => s + row.item.priceBhd * row.qty, 0);
  const trayCount = lunchTray.reduce((s, row) => s + row.qty, 0);

  const filteredMenu = LUNCH_MENU.filter(
    (m) => menuCategory === 'All' || m.category === menuCategory
  );

  const showToast = (msg: string) => {
    setVaultToast(msg);
    window.setTimeout(() => setVaultToast(''), 3800);
  };

  // Signature Canvas Handlers
  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1B4332';
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    setHasDrawnSignature(true);
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
  };

  const handleConfirmSign = () => {
    if (!signingForm || !consentChecked) return;
    if (!typedSignature.trim() && !hasDrawnSignature) return;
    onSignForm(signingForm.id, typedSignature.trim() || user.name);
    setSigningForm(null);
    setHasDrawnSignature(false);
    showToast(`${signingForm.title} signed via ${signingForm.provider}.`);
  };

  const handleDownloadPdfSummary = (doc: DenDocument) => {
    const content = [
      'NADEEN WOLF — NADEEN DEN SECURE DOCUMENT',
      `Student: ${activeChild.fullName} (${activeChild.yearLabel})`,
      `Document: ${doc.title}`,
      `Category: ${doc.category}`,
      `M-Files Reference: ${doc.mFilesRef}`,
      `Updated: ${doc.updatedAt}`,
      '',
      doc.summary,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.toLowerCase().replace(/\s+/g, '_')}_${activeChild.name.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${doc.title} (${doc.mFilesRef}).`);
  };

  const addToTray = (item: LunchMenuItem) => {
    setLunchTray((prev) => {
      const existing = prev.find((r) => r.item.id === item.id);
      if (existing) {
        return prev.map((r) => (r.item.id === item.id ? { ...r, qty: r.qty + 1 } : r));
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const removeFromTray = (itemId: string) => {
    setLunchTray((prev) =>
      prev
        .map((r) => (r.item.id === itemId ? { ...r, qty: r.qty - 1 } : r))
        .filter((r) => r.qty > 0)
    );
  };

  const handleCompleteLunchQrPayment = () => {
    if (trayTotalBhd <= 0) return;
    if (activeChild.lunchBalanceBhd < trayTotalBhd) {
      showToast('Insufficient lunch balance. Parent top-up required.');
      return;
    }
    if (spentTodayBhd + trayTotalBhd > dailyLimit) {
      showToast(`Exceeds daily cafeteria cap (BHD ${dailyLimit.toFixed(3)}).`);
      return;
    }
    const summaryLabel = lunchTray
      .map((r) => (r.qty > 1 ? `${r.qty}x ${r.item.name}` : r.item.name))
      .join(' + ');
    const paidAmount = trayTotalBhd;
    onOrderLunch(activeChild.id, summaryLabel, paidAmount);
    setLunchTray([]);
    setLunchReceipt({ itemsLabel: summaryLabel, totalBhd: paidAmount });
  };

  const pendingFormsCount = childForms.filter((f) => f.status === 'Pending Signature').length;
  const unpaidInvoicesCount = childInvoices.filter((i) => i.status === 'Unpaid').length;

  const availableSubTabs: {
    id: VaultSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'Den', label: 'Docs', icon: FolderLock },
    { id: 'Sign', label: 'eSign', icon: PenTool, badge: pendingFormsCount },
    ...(!isTeacher
      ? [
          { id: 'Pay' as const, label: 'Lunch', icon: Utensils },
          { id: 'Nadinars' as const, label: 'Coins', icon: Coins },
        ]
      : []),
    ...(isParent
      ? [{ id: 'Fees' as const, label: 'Fees', icon: CreditCard, badge: unpaidInvoicesCount }]
      : []),
  ];

  return (
    <div className="space-y-4">
      {/* Child Context Card with Live Wallet, Forms & Coins Overview */}
      <div className="bg-gradient-to-br from-[#C6A464] to-[#B08C4C] text-white rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/85 font-semibold">
              {isTeacher ? 'Class 5B Student Vault' : 'Pay & Student Vault'}
            </p>
            <h2 className="text-base font-bold">
              {activeChild.name} · {activeChild.yearLabel}
            </h2>
          </div>
          <span className="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-lg">
            {activeChild.house}
          </span>
        </div>

        {!isTeacher && (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSection('Pay')}
              className="rounded-xl bg-white/15 hover:bg-white/25 p-2 text-left transition-colors"
            >
              <p className="text-[10px] text-white/85 flex items-center gap-1">
                <Utensils className="w-3 h-3" />
                <span>Lunch</span>
              </p>
              <p className="text-xs font-mono font-bold tabular-nums mt-0.5">
                {activeChild.lunchBalanceBhd.toFixed(2)} BHD
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSection('Sign')}
              className="rounded-xl bg-white/15 hover:bg-white/25 p-2 text-left transition-colors"
            >
              <p className="text-[10px] text-white/85 flex items-center gap-1">
                <PenTool className="w-3 h-3" />
                <span>Forms</span>
              </p>
              <p className="text-xs font-bold tabular-nums mt-0.5">
                {pendingFormsCount > 0 ? `${pendingFormsCount} to sign` : 'All signed'}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSection(isParent ? 'Fees' : 'Nadinars')}
              className="rounded-xl bg-white/15 hover:bg-white/25 p-2 text-left transition-colors"
            >
              <p className="text-[10px] text-white/85 flex items-center gap-1">
                {isParent ? <CreditCard className="w-3 h-3" /> : <Coins className="w-3 h-3" />}
                <span>{isParent ? 'Fees' : 'Nadinars'}</span>
              </p>
              <p className="text-xs font-mono font-bold tabular-nums mt-0.5">
                {isParent
                  ? unpaidInvoicesCount > 0
                    ? `${unpaidInvoicesCount} due`
                    : 'Paid ✓'
                  : `${activeChild.nadinarsBalance} ND`}
              </p>
            </button>
          </div>
        )}

        {visibleChildren.length > 1 && (
          <div className="pt-2.5 border-t border-white/25 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {visibleChildren.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => onSelectChild(child.id)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  child.id === activeChild.id
                    ? 'bg-white text-[#1B4332]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {child.name} · {child.yearLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Vault Sub-navigation with Icons */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {availableSubTabs.map((tab) => {
          const active = section === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-[#1B4332] text-white shadow-2xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
              }`}
            >
              <TabIcon className={`w-3.5 h-3.5 ${active ? 'text-[#D4B77E]' : 'text-[#1B4332]'}`} />
              <span>{tab.label}</span>
              {tab.badge && tab.badge > 0 ? (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                    active ? 'bg-[#C6A464] text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {vaultToast && (
        <div className="rounded-xl bg-[#1B4332] text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-2">
          <span>{vaultToast}</span>
          <button type="button" onClick={() => setVaultToast('')}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ================= NADEEN DEN (DOCUMENTS REPOSITORY) ================= */}
      {section === 'Den' && (
        <div className="space-y-3">
          {isParent && (
            <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden">
              <div className="bg-[#1B4332] text-white px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm font-semibold">Term 2 Invoice Summary</span>
                <button
                  type="button"
                  onClick={() => setSection('Fees')}
                  className="text-xs font-semibold text-[#D4B77E] hover:underline"
                >
                  Open Nadeen Fees →
                </button>
              </div>
              <div className="p-4 flex items-center justify-between text-sm">
                <span className="text-stone-700">
                  {childInvoices[0]?.title || 'Term 2 Tuition'}
                </span>
                <span className="font-mono font-semibold text-[#1B4332] tabular-nums">
                  BHD {(childInvoices[0]?.amountBhd ?? 1450).toFixed(3)} (
                  {childInvoices[0]?.status || 'Paid'})
                </span>
              </div>
            </div>
          )}

          {/* Category filter + Upload trigger */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(['All', 'Report Card', 'Identity / CPR', 'Medical', 'Letter'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDocFilter(cat)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      docFilter === cat
                        ? 'bg-[#C6A464] text-white'
                        : 'bg-white border border-stone-200 text-stone-600'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
            {onUploadDocument && (
              <button
                type="button"
                onClick={() => setUploadOpen((v) => !v)}
                className="min-h-[34px] px-3 rounded-lg bg-[#1B4332] text-white text-xs font-semibold flex items-center gap-1 shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>
            )}
          </div>

          {uploadOpen && onUploadDocument && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!uploadTitle.trim()) return;
                onUploadDocument(
                  activeChild.id,
                  uploadTitle.trim(),
                  uploadCategory,
                  uploadSummary.trim() || 'Submitted via Nadeen Den mobile upload for M-Files sync.'
                );
                setUploadTitle('');
                setUploadSummary('');
                setUploadOpen(false);
                showToast('Document uploaded and synced to M-Files repository.');
              }}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
            >
              <h3 className="text-sm font-semibold text-stone-900">
                Submit Student Document to M-Files
              </h3>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Document title (e.g. Renewed Bahrain CPR)"
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
              />
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as DenDocument['category'])}
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
              >
                <option value="Identity / CPR">Identity / CPR</option>
                <option value="Medical">Medical</option>
                <option value="Letter">Letter</option>
                <option value="Report Card">Report Card</option>
              </select>
              <input
                type="text"
                value={uploadSummary}
                onChange={(e) => setUploadSummary(e.target.value)}
                placeholder="Optional note for school admin..."
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
              />
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
              >
                Upload &amp; Sync to Nadeen Den
              </button>
            </form>
          )}

          {childDocs.map((doc) => (
            <article
              key={doc.id}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
            >
              <div className="bg-[#1B4332] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold truncate">{doc.title}</span>
                <span className="text-[11px] text-white/80 font-mono shrink-0">{doc.mFilesRef}</span>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs text-stone-500">
                    {doc.category} · {doc.updatedAt} · {doc.fileSize}
                  </p>
                  <p className="text-sm text-stone-800">{doc.statusText}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#EFECE5] hover:bg-[#e5e0d4] text-[#1B4332] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>View / PDF</span>
                </button>
              </div>
            </article>
          ))}

          <article className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden">
            <div className="bg-[#1B4332] text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-sm font-semibold">Medical &amp; Permission Forms</span>
              <button
                type="button"
                onClick={() => setSection('Sign')}
                className="text-xs text-[#D4B77E] font-semibold hover:underline"
              >
                Manage in Nadeen Sign →
              </button>
            </div>
            <div className="p-4 space-y-1.5 text-sm">
              <p className="text-stone-800">
                Pending eSignatures:{' '}
                <strong className="tabular-nums text-[#1B4332]">
                  {childForms.filter((f) => f.status === 'Pending Signature').length}
                </strong>
              </p>
              <p className="text-xs text-stone-500">
                Secured with DocuSign &amp; Adobe Sign · M-Files Synced
              </p>
            </div>
          </article>
        </div>
      )}

      {/* ================= NADEEN SIGN (ESIGNING PERMISSIONS) ================= */}
      {section === 'Sign' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-stone-900">Permission Slips · eSign</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Sign school trips and activity forms with DocuSign or Adobe Sign
              </p>
            </div>
          </div>

          {childForms.map((form) => (
            <article
              key={form.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-stone-500">
                    {form.provider} · {form.eventDate}
                  </p>
                  <h4 className="text-sm font-semibold text-stone-900 mt-0.5">{form.title}</h4>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    form.status === 'Signed' ? 'text-[#1B4332]' : 'text-amber-700'
                  }`}
                >
                  {form.status}
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{form.description}</p>

              {form.status === 'Signed' ? (
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-[#1B4332] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Signed by {form.signedBy} · {form.signedAt}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuditForm(form)}
                    className="text-[#1B4332] font-semibold hover:underline shrink-0"
                  >
                    View Audit
                  </button>
                </div>
              ) : isParent ? (
                <button
                  type="button"
                  onClick={() => {
                    setSigningForm(form);
                    setTypedSignature(user.name);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#1B4332] hover:bg-[#143325] text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Review &amp; eSign with {form.provider}</span>
                </button>
              ) : (
                <p className="text-xs text-stone-500 italic">
                  Awaiting parent/guardian signature.
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {/* ================= NADEEN PAY (COMPLETE END-TO-END FLOW) ================= */}
      {section === 'Pay' && !isTeacher && (
        <div className="space-y-4">
          {/* Step 1: Lunch Account Wallet + Controls + Quick Shortcuts */}
          <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-stone-500">
                  Nadeen Pay · Real-Money Lunch Account ({activeChild.name})
                </p>
                <h3 className="text-2xl font-bold font-mono text-[#1B4332] tabular-nums mt-0.5">
                  BHD {activeChild.lunchBalanceBhd.toFixed(3)}
                </h3>
                <p className="text-[11px] text-stone-500 tabular-nums mt-0.5">
                  Spent today: BHD {spentTodayBhd.toFixed(3)} / Daily limit BHD{' '}
                  {dailyLimit.toFixed(3)}
                </p>
              </div>
              <Utensils className="w-6 h-6 text-[#C6A464] shrink-0" />
            </div>

            <div className={isYoungStudent ? 'grid grid-cols-1' : 'grid grid-cols-2 gap-2'}>
              {isParent ? (
                <button
                  type="button"
                  onClick={() => setTopUpModalOpen(true)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Top Up Real Money</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLunchReceipt(null);
                    setQrCheckoutOpen(true);
                  }}
                  className="min-h-[42px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>My Lunch QR Pass</span>
                </button>
              )}
              {!isYoungStudent && (
                <button
                  type="button"
                  onClick={() =>
                    isParent
                      ? setLimitSettingsOpen((v) => !v)
                      : (setLunchReceipt(null), setQrCheckoutOpen(true))
                  }
                  className="min-h-[42px] px-3 rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {isParent ? (
                    <>
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Daily Spend Cap</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Tray ({trayCount})</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {isParent && limitSettingsOpen && onSetLunchLimit && (
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-2">
                <p className="text-xs font-semibold text-stone-800">
                  Set Daily Student Cafeteria Cap ({activeChild.name})
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {[2.5, 3.5, 5.0, 10.0].map((cap) => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => {
                        onSetLunchLimit(activeChild.id, cap);
                        setLimitSettingsOpen(false);
                        showToast(`Updated daily spending limit to BHD ${cap.toFixed(3)}.`);
                      }}
                      className={`min-h-[36px] rounded-lg text-xs font-mono font-semibold border ${
                        dailyLimit === cap
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-stone-700 border-stone-200'
                      }`}
                    >
                      {cap.toFixed(1)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#F6F0E3] px-3 py-2 text-[11px] text-stone-700 flex items-center justify-between gap-2">
              <span>Cafeteria Pass Active · Nut-Free Campus</span>
              {isParent && (
                <button
                  type="button"
                  onClick={() => setSection('Fees')}
                  className="font-semibold text-[#1B4332] hover:underline shrink-0"
                >
                  Tuition Fees →
                </button>
              )}
            </div>
          </section>

          {/* Step 2: Vendor Menu & Tray Builder */}
          <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-stone-900">
                  {isYoungStudent
                    ? 'Today’s Nut-Free Cafeteria Menu'
                    : 'Cafeteria Menu & Pre-Order'}
                </h4>
                <p className="text-[11px] text-stone-500">
                  {isYoungStudent
                    ? 'Show your Student Lunch QR pass at the counter during lunch.'
                    : 'Add meals to tray, then scan Student Lunch QR at counter'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(['All', 'Main', 'Snack', 'Drink'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMenuCategory(cat)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold ${
                    menuCategory === cat
                      ? 'bg-[#C6A464] text-white'
                      : 'bg-[#F5F4F0] text-stone-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-stone-100">
              {filteredMenu.map((item) => {
                const inTray = lunchTray.find((r) => r.item.id === item.id)?.qty || 0;
                return (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-stone-500">
                        {item.category} · {item.allergenNote} · BHD {item.priceBhd.toFixed(3)}
                      </p>
                    </div>
                    {canSelfOrderLunch && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {inTray > 0 && (
                          <button
                            type="button"
                            onClick={() => removeFromTray(item.id)}
                            className="w-7 h-7 rounded-lg bg-stone-100 text-stone-800 text-xs font-bold"
                          >
                            -
                          </button>
                        )}
                        {inTray > 0 && (
                          <span className="text-xs font-mono font-bold w-4 text-center tabular-nums">
                            {inTray}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => addToTray(item)}
                          className="min-h-[34px] px-3 rounded-lg bg-[#1B4332] text-white text-xs font-semibold"
                        >
                          {inTray > 0 ? '+' : 'Add'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tray Checkout Bar */}
            {canSelfOrderLunch && trayCount > 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setLunchReceipt(null);
                    setQrCheckoutOpen(true);
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#C6A464] hover:bg-[#b59353] text-white text-xs font-bold flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 text-left">
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>
                      Checkout Tray ({trayCount} {trayCount === 1 ? 'item' : 'items'}) via Lunch QR
                    </span>
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    BHD {trayTotalBhd.toFixed(3)}
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* Step 3: Daily Vendor & Admin Consumption Log */}
          <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-stone-900">
                Daily Vendor Consumption Report
              </h4>
              <span className="text-[11px] text-stone-500">{activeChild.name}</span>
            </div>
            <div className="divide-y divide-stone-100">
              {childLunchTxs.map((tx) => (
                <div
                  key={tx.id}
                  className="py-2 flex items-center justify-between text-xs text-stone-600 gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-stone-800 truncate">{tx.itemName}</p>
                    <p className="text-[11px] text-stone-400">
                      {tx.type} · {tx.dateLabel}
                    </p>
                  </div>
                  <span
                    className={`font-mono font-semibold tabular-nums shrink-0 ${
                      tx.amountBhd > 0 ? 'text-[#1B4332]' : 'text-stone-900'
                    }`}
                  >
                    {tx.amountBhd > 0 ? '+' : ''}
                    {tx.amountBhd.toFixed(3)} BHD
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= NADINARS VIRTUAL CURRENCY (COMPLETE BUY & SELL FLOW) ================= */}
      {section === 'Nadinars' && !isTeacher && (
        <div className="space-y-4">
          <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-stone-500">
                  Nadinars · School Community Currency
                </p>
                <h3 className="text-2xl font-bold font-mono text-[#8C6D32] tabular-nums mt-0.5">
                  {activeChild.nadinarsBalance} Nadinars
                </h3>
              </div>
              <Coins className="w-6 h-6 text-[#C6A464]" />
            </div>
            <div className="rounded-xl bg-[#F6F0E3] px-3 py-2 text-[11px] text-stone-700 flex items-center gap-2">
              <Coins className="w-3.5 h-3.5 text-[#8C6D32] shrink-0" />
              <span>
                Earn and spend Nadinars on student crafts, club items, and peer services.
              </span>
            </div>

            <div className="grid grid-cols-2 p-1 bg-[#EFECE5] rounded-xl">
              {(['Buy', 'Sell'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setNadinarTab(tab)}
                  className={`min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                    nadinarTab === tab ? 'bg-white text-[#1B4332] shadow-xs' : 'text-stone-600'
                  }`}
                >
                  {tab === 'Buy' ? 'Buy School Items' : 'Sell & Earn Nadinars'}
                </button>
              ))}
            </div>

            {nadinarTab === 'Buy' ? (
              <div className="divide-y divide-stone-100 pt-1">
                {nadinarItems
                  .filter((i) => !i.isMyListing)
                  .map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-stone-500 tabular-nums">
                          {item.category} · {item.sellerName || 'Nadeen School Store'} · {item.stock}{' '}
                          left
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={item.purchased || activeChild.nadinarsBalance < item.costNadinars}
                        onClick={() => setConfirmBuyItem(item)}
                        className="min-h-[36px] px-3 rounded-lg bg-[#C6A464] disabled:bg-stone-200 disabled:text-stone-500 text-white text-xs font-semibold tabular-nums shrink-0"
                      >
                        {item.purchased ? 'Claimed ✓' : `${item.costNadinars} ND`}
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                {onListNadinarItem && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const price = Math.max(5, Number(sellPrice) || 25);
                      if (!sellTitle.trim()) return;
                      const { censored } = censorBadWords(sellTitle.trim());
                      onListNadinarItem(censored, sellCategory, price);
                      showToast(`Listed "${censored}" for ${price} Nadinars.`);
                      setSellTitle('');
                    }}
                    className="space-y-2"
                  >
                    <p className="text-xs font-semibold text-stone-800">
                      List a School Product or Service
                    </p>
                    <input
                      type="text"
                      value={sellTitle}
                      onChange={(e) => setSellTitle(e.target.value)}
                      placeholder="Item or service (e.g. Origami Kit, Math Peer Help)"
                      className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
                    />
                    <div className="grid grid-cols-[1fr_84px_auto] gap-2">
                      <select
                        value={sellCategory}
                        onChange={(e) => setSellCategory(e.target.value)}
                        className="min-h-[40px] px-2.5 text-xs border border-stone-200 rounded-xl bg-white"
                      >
                        <option>Student Craft</option>
                        <option>Peer Tutoring</option>
                        <option>School Merch</option>
                      </select>
                      <input
                        type="number"
                        min={5}
                        value={sellPrice}
                        onChange={(e) => setSellPrice(e.target.value)}
                        className="min-h-[40px] px-2.5 text-xs font-mono border border-stone-200 rounded-xl"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                      >
                        List
                      </button>
                    </div>
                  </form>
                )}

                <div className="pt-2 border-t border-stone-100 space-y-2">
                  <p className="text-xs font-semibold text-stone-700">Your Active Listings</p>
                  {nadinarItems.filter((i) => i.isMyListing).length === 0 ? (
                    <p className="text-xs text-stone-500">
                      List a school item or peer tutoring offer above to earn Nadinars.
                    </p>
                  ) : (
                    nadinarItems
                      .filter((i) => i.isMyListing)
                      .map((myItem) => (
                        <div
                          key={myItem.id}
                          className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-stone-900 truncate">
                              {myItem.title}
                            </p>
                            <p className="text-[11px] text-stone-500 tabular-nums">
                              {myItem.costNadinars} ND · {myItem.stock} in stock
                            </p>
                          </div>
                          {onSimulateSaleEarned && (
                            <button
                              type="button"
                              disabled={myItem.stock <= 0}
                              onClick={() => {
                                onSimulateSaleEarned(activeChild.id, myItem.id);
                                showToast(
                                  `Sold "${myItem.title}"! +${myItem.costNadinars} Nadinars credited.`
                                );
                              }}
                              className="min-h-[34px] px-3 rounded-lg bg-[#1B4332] disabled:opacity-40 text-white text-[11px] font-semibold shrink-0"
                            >
                              Complete Sale (+{myItem.costNadinars} ND)
                            </button>
                          )}
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= NADEEN FEES (PARENT ONLY — PAYGCC CHECKOUT) ================= */}
      {section === 'Fees' && isParent && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-stone-900 truncate">Tuition &amp; Fees</h3>
                <p className="text-xs text-stone-500 truncate">
                  Bahrain payGCC &amp; employer link
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#1B4332] shrink-0">BHD · payGCC</span>
          </div>

          {childInvoices.map((inv) => (
            <article
              key={inv.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-stone-500">
                    Invoice #{inv.invoiceNumber} · {inv.termLabel}
                  </p>
                  <h4 className="text-sm font-semibold text-stone-900 mt-0.5">{inv.title}</h4>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    inv.status === 'Paid' ? 'text-[#1B4332]' : 'text-amber-700'
                  }`}
                >
                  {inv.status}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm pt-1">
                <span className="text-stone-600">
                  {inv.status === 'Paid'
                    ? `Paid via ${inv.paidMethod} · ${inv.paidAt}`
                    : `Due ${inv.dueDate}`}
                </span>
                <span className="font-mono font-bold text-stone-900 tabular-nums">
                  BHD {inv.amountBhd.toFixed(3)}
                </span>
              </div>

              {inv.status === 'Unpaid' ? (
                <div className="grid grid-cols-1 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutInvoice(inv)}
                    className="min-h-[44px] px-4 rounded-xl bg-[#1B4332] hover:bg-[#143325] text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay via payGCC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExternalLinkInvoice(inv)}
                    className="min-h-[42px] px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5 text-[#1B4332]" />
                    <span>Forward Payment Link (WhatsApp / Email)</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setPaidReceiptInvoice({
                      invoice: inv,
                      method: inv.paidMethod || 'payGCC',
                    })
                  }
                  className="w-full min-h-[38px] rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold"
                >
                  View Payment Receipt
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      {/* ================= FULL NADEEN PAY TOP-UP CHECKOUT SCREEN ================= */}
      {(topUpModalOpen || topUpReceiptBhd) && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-[#F5F4F0] flex flex-col overflow-hidden"
        >
          <header className="bg-white border-b border-stone-200 px-4 h-14 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTopUpModalOpen(false);
                  setTopUpReceiptBhd(null);
                  setProcessingPayment(false);
                }}
                aria-label="Back to Nadeen Pay"
                className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center hover:bg-stone-100"
              >
                <X className="w-4 h-4 text-stone-800" />
              </button>
              <span className="text-sm font-semibold text-stone-900">
                Nadeen Pay · Wallet Checkout
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-teal-600 text-white text-xs font-bold">
              payGCC
            </span>
          </header>

          {topUpReceiptBhd ? (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-center">
              <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Wallet Top-Up Successful</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Funds credited immediately to {activeChild.fullName}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 text-left space-y-1.5 text-xs">
                  <p className="flex justify-between">
                    <span className="text-stone-500">Top-Up Amount</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      BHD {topUpReceiptBhd.amount.toFixed(3)}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-stone-500">Payment Method</span>
                    <span className="font-semibold">{topUpReceiptBhd.method}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-stone-500">Updated Lunch Balance</span>
                    <span className="font-mono font-bold">
                      BHD {activeChild.lunchBalanceBhd.toFixed(3)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTopUpReceiptBhd(null)}
                  className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                >
                  Back to Nadeen Pay
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Order Summary */}
              <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
                <p className="text-xs font-semibold text-stone-900">Lunch Wallet Order Summary</p>
                <p className="text-xs text-stone-600">
                  Student: {activeChild.fullName} ({activeChild.yearLabel})
                </p>
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[5, 10, 20, 50].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopUpAmount(amt)}
                      className={`min-h-[40px] rounded-xl font-mono text-xs font-bold border ${
                        topUpAmount === amt
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-[#FAF9F6] text-stone-800 border-stone-200'
                      }`}
                    >
                      {amt} BHD
                    </button>
                  ))}
                </div>
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-500">New Balance After Top-Up</span>
                  <span className="font-mono font-bold text-[#1B4332] tabular-nums">
                    BHD {(activeChild.lunchBalanceBhd + topUpAmount).toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                <p className="text-xs font-semibold text-stone-900">
                  Select Payment Method (Bahrain payGCC)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['BenefitPay', 'Debit/Credit Card', 'Apple Pay'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTopUpMethod(m)}
                      className={`min-h-[46px] px-2 rounded-xl text-[11px] font-semibold border ${
                        topUpMethod === m
                          ? 'border-[#1B4332] bg-[#1B4332]/10 text-[#1B4332]'
                          : 'border-stone-200 text-stone-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {topUpMethod === 'BenefitPay' && (
                  <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-1.5 text-xs">
                    <label className="block font-medium text-stone-700">
                      BenefitPay Registered Mobile
                    </label>
                    <input
                      type="text"
                      value={benefitMobile}
                      onChange={(e) => setBenefitMobile(e.target.value)}
                      className="w-full min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                    />
                  </div>
                )}

                {topUpMethod === 'Debit/Credit Card' && (
                  <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-2 text-xs">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card Number"
                      className="w-full min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                      />
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        className="min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                      />
                    </div>
                  </div>
                )}

                {topUpMethod === 'Apple Pay' && (
                  <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 text-xs text-stone-700">
                    Confirm with Face ID or Side Button when paying via Apple Pay.
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={processingPayment}
                onClick={() => {
                  setProcessingPayment(true);
                  window.setTimeout(() => {
                    onTopUpLunch(activeChild.id, topUpAmount, topUpMethod);
                    setProcessingPayment(false);
                    setTopUpModalOpen(false);
                    setTopUpReceiptBhd({ amount: topUpAmount, method: topUpMethod });
                  }, 450);
                }}
                className="w-full min-h-[48px] rounded-xl bg-[#1B4332] hover:bg-[#143325] disabled:opacity-60 text-white text-sm font-semibold font-mono tabular-nums"
              >
                {processingPayment
                  ? 'Authorizing via payGCC...'
                  : `Pay BHD ${topUpAmount.toFixed(3)} Now`}
              </button>

              <p className="text-[11px] text-center text-stone-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                <span>Secured by payGCC · SSL Certified · Safe Payment</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* ================= FULL CAFETERIA QR CHECKOUT & RECEIPT SCREEN ================= */}
      {qrCheckoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-[#F5F4F0] flex flex-col overflow-hidden"
        >
          <header className="bg-white border-b border-stone-200 px-4 h-14 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setQrCheckoutOpen(false);
                  setLunchReceipt(null);
                }}
                aria-label="Back to Cafeteria"
                className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center hover:bg-stone-100"
              >
                <X className="w-4 h-4 text-stone-800" />
              </button>
              <span className="text-sm font-semibold text-stone-900">
                Nadeen Pay · {lunchReceipt ? 'Meal Receipt' : 'Cafeteria Checkout'}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-[#1B4332]">
              BHD {activeChild.lunchBalanceBhd.toFixed(3)}
            </span>
          </header>

          {lunchReceipt ? (
            <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-center">
              <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Cafeteria Order Paid</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Logged to Daily Vendor Consumption Report
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 text-left space-y-1.5 text-xs">
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500 shrink-0">Student</span>
                    <span className="font-semibold text-right">{activeChild.fullName}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500 shrink-0">Items</span>
                    <span className="font-medium text-right">{lunchReceipt.itemsLabel}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500 shrink-0">Paid via Lunch QR</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      BHD {lunchReceipt.totalBhd.toFixed(3)}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2 pt-1.5 border-t border-stone-200">
                    <span className="text-stone-500">Remaining Balance</span>
                    <span className="font-mono font-bold">
                      BHD {activeChild.lunchBalanceBhd.toFixed(3)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLunchReceipt(null);
                    setQrCheckoutOpen(false);
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col items-center text-center space-y-2">
                <p className="text-xs font-semibold text-stone-900">
                  {activeChild.fullName} · Student Lunch Card
                </p>
                <div className="w-28 h-28 bg-white p-2.5 rounded-xl border border-stone-200 flex items-center justify-center">
                  <svg viewBox="0 0 32 32" className="w-full h-full text-[#1B4332]">
                    <rect x="2" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <rect x="5" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="20" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <rect x="23" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="2" y="20" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <rect x="5" y="23" width="4" height="4" fill="currentColor" />
                    <rect x="15" y="4" width="3" height="3" fill="currentColor" />
                    <rect x="14" y="14" width="4" height="4" fill="#C6A464" />
                    <rect x="20" y="15" width="3" height="5" fill="currentColor" />
                    <rect x="25" y="20" width="5" height="5" fill="currentColor" />
                    <rect x="15" y="22" width="4" height="8" fill="currentColor" />
                  </svg>
                </div>
                <p className="text-xs font-mono font-semibold text-stone-600">
                  PASS #{activeChild.id.toUpperCase()} · Daily Limit BHD {dailyLimit.toFixed(3)}
                </p>
              </div>

              {lunchTray.length > 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                  <p className="text-xs font-semibold text-stone-900">Tray Order Summary</p>
                  <div className="space-y-1.5 text-xs">
                    {lunchTray.map((row) => (
                      <div key={row.item.id} className="flex justify-between">
                        <span className="text-stone-700">
                          {row.qty}x {row.item.name}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          BHD {(row.item.priceBhd * row.qty).toFixed(3)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-stone-200 flex justify-between font-bold text-[#1B4332]">
                      <span>Total Deducted from Lunch Wallet</span>
                      <span className="font-mono tabular-nums">BHD {trayTotalBhd.toFixed(3)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCompleteLunchQrPayment}
                    className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                  >
                    Scan &amp; Pay BHD {trayTotalBhd.toFixed(3)}
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-stone-200 p-4 text-xs text-center text-stone-600">
                  {isYoungStudent
                    ? 'Show this Student Lunch Pass at the Dilmunia Cafeteria counter so staff can scan your parent-funded meal.'
                    : 'Present this pass at the Nadeen Cafeteria counter or add menu items to your tray to pre-order.'}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= NADINARS CONFIRM PURCHASE & RECEIPT MODAL ================= */}
      {(confirmBuyItem || nadinarReceipt) && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            {nadinarReceipt ? (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[#C6A464]/15 text-[#8C6D32] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Nadinars Order Confirmed</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Ready for collection at Dilmunia Student Store · Break Time
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 text-left space-y-1.5 text-xs">
                  <p className="flex justify-between">
                    <span className="text-stone-500">Order Reference</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      {nadinarReceipt.orderId}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500">Item</span>
                    <span className="font-semibold text-right">{nadinarReceipt.item.title}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-stone-500">Spent</span>
                    <span className="font-mono font-bold text-[#8C6D32]">
                      {nadinarReceipt.item.costNadinars} ND
                    </span>
                  </p>
                  <p className="flex justify-between pt-1.5 border-t border-stone-200">
                    <span className="text-stone-500">Remaining Balance</span>
                    <span className="font-mono font-bold text-stone-900">
                      {activeChild.nadinarsBalance} ND
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNadinarReceipt(null)}
                  className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            ) : (
              confirmBuyItem && (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-stone-900">
                      Confirm Nadinars Exchange
                    </h3>
                    <button
                      type="button"
                      onClick={() => setConfirmBuyItem(null)}
                      className="p-2 rounded-xl hover:bg-stone-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1 text-xs">
                    <p className="text-sm font-semibold text-stone-900">{confirmBuyItem.title}</p>
                    <p className="text-stone-600">
                      Seller: {confirmBuyItem.sellerName || 'Nadeen School Community'}
                    </p>
                    <p className="font-mono font-bold text-[#8C6D32] pt-1">
                      Price: {confirmBuyItem.costNadinars} Nadinars · Balance after:{' '}
                      {Math.max(0, activeChild.nadinarsBalance - confirmBuyItem.costNadinars)} ND
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const bought = confirmBuyItem;
                      onRedeemNadinar(activeChild.id, bought.id);
                      setConfirmBuyItem(null);
                      setNadinarReceipt({
                        item: bought,
                        orderId: `#ND-${Math.floor(1000 + Math.random() * 8999)}`,
                      });
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-[#C6A464] text-white text-sm font-semibold"
                  >
                    Confirm Purchase ({confirmBuyItem.costNadinars} ND)
                  </button>
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* ================= DOCUMENT PDF PREVIEW MODAL ================= */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#1B4332]" />
                <h3 className="text-base font-semibold text-stone-900">{previewDoc.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2 text-xs text-stone-700">
              <p className="font-semibold text-[#1B4332]">
                {activeChild.fullName} · {activeChild.yearLabel}
              </p>
              <p className="font-mono text-stone-500">
                M-Files Document ID: {previewDoc.mFilesRef} · {previewDoc.fileSize}
              </p>
              <p className="text-sm text-stone-800 leading-relaxed pt-1">{previewDoc.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDownloadPdfSummary(previewDoc)}
              className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Verified Copy</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= ESIGNATURE AUDIT TRAIL MODAL ================= */}
      {auditForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">
                {auditForm.provider} Certificate
              </h3>
              <button
                type="button"
                onClick={() => setAuditForm(null)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1.5 text-xs text-stone-700">
              <p className="font-semibold text-stone-900">{auditForm.title}</p>
              <p>Student: {activeChild.fullName}</p>
              <p>Signed by: {auditForm.signedBy}</p>
              <p>Timestamp: {auditForm.signedAt}</p>
              <p className="font-mono text-[11px] text-[#1B4332]">
                Envelope ID: {auditForm.id.toUpperCase()}-VERIFIED-M-FILES
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= ESIGNATURE MODAL (NADEEN SIGN) ================= */}
      {signingForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1B4332]">{signingForm.provider}</p>
                <h3 className="text-base font-semibold text-stone-900">{signingForm.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSigningForm(null)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{signingForm.description}</p>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-600">
                <span>Draw signature below</span>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="text-[#1B4332] font-semibold hover:underline"
                >
                  Clear
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={360}
                height={110}
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
                className="w-full h-28 rounded-xl border border-stone-300 bg-[#FAF9F6] touch-none cursor-crosshair"
              />
              <input
                type="text"
                value={typedSignature}
                onChange={(e) => setTypedSignature(e.target.value)}
                placeholder="Full legal guardian name"
                className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-stone-700">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I legally authorize {activeChild.fullName} to participate and accept electronic
                signing via {signingForm.provider}.
              </span>
            </label>

            <button
              type="button"
              disabled={!consentChecked}
              onClick={handleConfirmSign}
              className="w-full min-h-[46px] rounded-xl bg-[#1B4332] disabled:opacity-50 text-white text-sm font-semibold"
            >
              Sign &amp; Submit Permission
            </button>
          </div>
        </div>
      )}

      {/* ================= FULL-SCREEN PAYGCC FEE CHECKOUT (MATCHING PAGE 4 SCREENSHOT) ================= */}
      {checkoutInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-[#F5F4F0] flex flex-col overflow-hidden"
        >
          <header className="bg-[#1B4332] text-white px-4 h-14 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCheckoutInvoice(null);
                  setProcessingPayment(false);
                }}
                aria-label="Back to Fees"
                className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={NADEEN_ASSETS.wolfCrest}
                alt="Nadeen Wolf"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="text-sm font-semibold truncate">Nadeen Wolf - Fee Payment</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-teal-500 text-white text-xs font-bold shrink-0">
              payGCC
            </span>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Invoice Summary Card matching Page 4 */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-1.5">
              <p className="text-xs font-bold text-stone-900">Invoice Summary</p>
              <p className="text-xs text-stone-700">
                Student: {activeChild.fullName} ({activeChild.yearLabel})
              </p>
              <p className="text-xs text-stone-700">{checkoutInvoice.title}</p>
              <p className="text-xs font-mono text-stone-500">
                Invoice #{checkoutInvoice.invoiceNumber}
              </p>
              <div className="mt-2 pt-2 border-t border-stone-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-700">Total Amount</span>
                <span className="px-3 py-1 rounded-lg bg-[#1B4332] text-white font-mono text-sm font-bold tabular-nums">
                  BHD {checkoutInvoice.amountBhd.toFixed(3)}
                </span>
              </div>
            </div>

            {/* Payment Methods Grid matching Page 4 */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
              <p className="text-xs font-semibold text-stone-800">
                Select Payment Method (Local Bahrain Options)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['BenefitPay', 'Debit/Credit Card', 'Apple Pay'] as const).map((method) => {
                  const active = payMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPayMethod(method)}
                      className={`min-h-[58px] p-3 rounded-xl border text-left transition-colors ${
                        active
                          ? 'border-[#1B4332] bg-[#1B4332]/8'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-stone-900">{method}</p>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {active ? 'SELECTED' : 'Tap to choose'}
                      </p>
                    </button>
                  );
                })}
                <div className="min-h-[58px] p-3 rounded-xl border border-stone-200 bg-stone-50 flex flex-col justify-center">
                  <p className="text-xs font-bold text-stone-700">Benefit / Visa / MC</p>
                  <p className="text-[11px] text-stone-500">Bahrain Local Gateway</p>
                </div>
              </div>

              {payMethod === 'BenefitPay' && (
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-1.5 text-xs">
                  <label className="block font-medium text-stone-700">
                    BenefitPay Registered Bahrain Mobile
                  </label>
                  <input
                    type="text"
                    value={benefitMobile}
                    onChange={(e) => setBenefitMobile(e.target.value)}
                    className="w-full min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                  />
                </div>
              )}

              {payMethod === 'Debit/Credit Card' && (
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-2 text-xs">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="Card Number"
                    className="w-full min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                    />
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      className="min-h-[38px] px-3 rounded-lg border border-stone-200 bg-white font-mono"
                    />
                  </div>
                </div>
              )}

              {payMethod === 'Apple Pay' && (
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 text-xs text-stone-700">
                  Apple Pay Express — double-click side button &amp; authenticate with Face ID.
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={processingPayment}
              onClick={() => {
                const paidInv = checkoutInvoice;
                setProcessingPayment(true);
                window.setTimeout(() => {
                  onPayInvoice(paidInv.id, payMethod);
                  setProcessingPayment(false);
                  setCheckoutInvoice(null);
                  setPaidReceiptInvoice({ invoice: paidInv, method: payMethod });
                }, 450);
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#1B4332] hover:bg-[#143325] disabled:opacity-60 text-white text-sm font-semibold font-mono tabular-nums"
            >
              {processingPayment
                ? 'Processing via payGCC...'
                : `Pay BHD ${checkoutInvoice.amountBhd.toFixed(3)} Now`}
            </button>

            <p className="text-[11px] text-center text-stone-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
              <span>Secured by payGCC · SSL Certified · Safe Payment</span>
            </p>
          </div>
        </div>
      )}

      {/* ================= FEE PAYMENT RECEIPT MODAL ================= */}
      {paidReceiptInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">payGCC Payment Confirmed</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Receipt synced to Finance Portal &amp; {activeChild.name}’s Nadeen Den
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 text-left space-y-1.5 text-xs">
              <p className="flex justify-between">
                <span className="text-stone-500">Invoice</span>
                <span className="font-mono font-semibold">
                  #{paidReceiptInvoice.invoice.invoiceNumber}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-stone-500">Student</span>
                <span className="font-semibold">{activeChild.fullName}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-stone-500">Method</span>
                <span className="font-semibold">{paidReceiptInvoice.method}</span>
              </p>
              <p className="flex justify-between pt-1.5 border-t border-stone-200 font-bold text-[#1B4332]">
                <span>Total Paid</span>
                <span className="font-mono tabular-nums">
                  BHD {paidReceiptInvoice.invoice.amountBhd.toFixed(3)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPaidReceiptInvoice(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* ================= EXTERNAL PAYER LINK MODAL (WHATSAPP / MANDRILL EMAIL) ================= */}
      {externalLinkInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">
                External Payer Link (No Login Required)
              </h3>
              <button
                type="button"
                onClick={() => setExternalLinkInvoice(null)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Send this direct payGCC link to an employer or sponsor via <strong>WhatsApp</strong>{' '}
              or <strong>Mandrill Email</strong>—no Nadeen Wolf app or login needed to pay.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(['WhatsApp', 'Email'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setExternalChannel(ch)}
                  className={`min-h-[38px] rounded-xl text-xs font-semibold border ${
                    externalChannel === ch
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'border-stone-200 text-stone-700'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={externalRecipient}
              onChange={(e) => setExternalRecipient(e.target.value)}
              placeholder={externalChannel === 'WhatsApp' ? '+973 3900 0000' : 'employer@company.bh'}
              className="w-full min-h-[42px] px-3 text-xs border border-stone-200 rounded-xl"
            />
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 font-mono text-xs text-[#1B4332] break-all">
              https://pay.nadeen.bh/paygcc/{externalLinkInvoice.invoiceNumber}?amt=
              {externalLinkInvoice.amountBhd.toFixed(3)}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  showToast(
                    `Sent ${externalChannel} payGCC link to ${externalRecipient} for #${externalLinkInvoice.invoiceNumber}.`
                  );
                  setExternalLinkInvoice(null);
                }}
                className="min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Smartphone className="w-4 h-4" />
                <span>Send via {externalChannel}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const inv = externalLinkInvoice;
                  onPayInvoice(inv.id, 'External Link');
                  setExternalLinkInvoice(null);
                  setPaidReceiptInvoice({ invoice: inv, method: 'External Link (Employer)' });
                }}
                className="min-h-[44px] rounded-xl border border-stone-300 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Payer Link</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
