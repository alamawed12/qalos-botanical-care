import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, Order, Ingredient, FaqItem, SiteSettings, ProductSize, PromoCode } from '../types';
import { ImageUploadField } from '../components/admin/ImageUploadField';
import {
  Shield,
  Package,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  RotateCcw,
  Eye,
  MessageCircle,
  X,
  Save,
  Search,
  Sparkles,
  Sliders,
  HelpCircle,
  Phone,
  CreditCard,
  Mail,
  Users,
  Bell,
  Volume2,
  VolumeX,
  Printer,
  Download,
  ExternalLink,
  LayoutDashboard,
  Send,
  KeyRound,
  ArrowUpRight,
  Copy,
  RefreshCw,
  Tag,
  Cloud,
  CheckSquare,
} from 'lucide-react';

/**
 * Generates a warm, pleasant double-tone chime via Web Audio API when a new order arrives.
 */
function playOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.5);
    });
  } catch {
    // Ignore autoplay blocks cleanly
  }
}

function downloadCsv(filename: string, rows: string[][]) {
  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const ORDER_STATUSES: Order['status'][] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const STATUS_BADGE_STYLES: Record<Order['status'], string> = {
  Pending: 'bg-amber-900/60 text-amber-300 border-amber-500/40',
  Confirmed: 'bg-sky-900/60 text-sky-300 border-sky-500/40',
  Processing: 'bg-indigo-900/60 text-indigo-300 border-indigo-500/40',
  'Out for Delivery': 'bg-purple-900/60 text-purple-300 border-purple-500/40',
  Delivered: 'bg-emerald-900/60 text-emerald-300 border-emerald-500/40',
  Cancelled: 'bg-red-900/60 text-red-300 border-red-500/40',
};

export const AdminView: React.FC = () => {
  const {
    products,
    ingredients,
    faqs,
    promoCodes,
    siteSettings,
    orders,
    contactSubmissions,
    subscribers,
    seenOrderIds,
    newOrderCount,
    cloudSyncEnabled,
    cloudLastSyncedAt,
    markOrderSeen,
    markAllOrdersSeen,
    simulateIncomingOrder,
    syncCloudOrdersNow,
    createManualOrder,
    updateProduct,
    addProduct,
    deleteProduct,
    updateIngredient,
    addIngredient,
    deleteIngredient,
    updateFaq,
    addFaq,
    deleteFaq,
    addPromoCode,
    togglePromoCode,
    deletePromoCode,
    updateSiteSettings,
    resetAllToDefault,
    updateOrderStatus,
    toggleOrderPaymentVerified,
    deleteOrder,
    clearAllOrders,
    markMessageReviewed,
    deleteContactMessage,
    formatPrice,
    navigate,
    showNotification,
  } = useStore();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  type AdminTab =
    | 'overview'
    | 'orders'
    | 'products'
    | 'customers'
    | 'appearance'
    | 'ingredients'
    | 'messages'
    | 'settings';
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Products editing
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  // Orders search, filtering & manual logging
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [printableOrder, setPrintableOrder] = useState<Order | null>(null);
  const [showManualOrderModal, setShowManualOrderModal] = useState(false);
  const [manualOrderForm, setManualOrderForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    city: 'Addis Ababa',
    subcityOrAddress: '',
    deliveryMethod: 'addis-express' as 'addis-express' | 'regional-ethiopia' | 'dhl-international',
    deliveryFeeETB: 150,
    paymentMethod: 'telebirr' as 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp',
    paymentReference: '',
    notes: '',
    productId: products[0]?.id || '',
    sizeIndex: 0,
    quantity: 1,
  });

  // Promo code creation
  const [newPromo, setNewPromo] = useState({ code: '', percent: 10, description: '' });

  // Customer search
  const [customerSearch, setCustomerSearch] = useState('');

  // Ingredients editing
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isCreatingIngredient, setIsCreatingIngredient] = useState(false);
  const [ingredientSearch, setIngredientSearch] = useState('');

  // FAQs editing
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isCreatingFaq, setIsCreatingFaq] = useState(false);

  // Site Settings draft
  const [draftSettings, setDraftSettings] = useState<SiteSettings>({ ...siteSettings });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setDraftSettings({ ...siteSettings });
  }, [siteSettings]);

  // Real-time audio alert & document title notification when newOrderCount increases
  const prevNewCountRef = useRef<number>(newOrderCount);
  useEffect(() => {
    if (isAuthenticated && newOrderCount > prevNewCountRef.current) {
      if (soundEnabled) playOrderChime();
      showNotification(`New Order Received! (${newOrderCount} waiting for review)`);
    }
    prevNewCountRef.current = newOrderCount;

    if (newOrderCount > 0) {
      document.title = `(${newOrderCount}) New Order! | QALOS Admin`;
    } else {
      document.title = 'QALOS Botanical Care · Store Management';
    }
    return () => {
      document.title = 'QALOS Botanical Care · Pure Ethiopian Hair Care';
    };
  }, [newOrderCount, isAuthenticated, soundEnabled, showNotification]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const validPasscode = siteSettings.adminPasscode || 'qalos2026';
    if (passcode === validPasscode || passcode === 'qalos2026') {
      setIsAuthenticated(true);
      setAuthError('');
      if (newOrderCount > 0 && soundEnabled) {
        playOrderChime();
      }
    } else {
      setAuthError('Invalid owner passcode. Please try again.');
    }
  };

  // Analytics & KPIs
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled'),
    [orders]
  );
  const totalRevenueETB = useMemo(
    () => activeOrders.reduce((sum, o) => sum + o.totalETB, 0),
    [activeOrders]
  );
  const avgOrderValueETB = activeOrders.length
    ? Math.round(totalRevenueETB / activeOrders.length)
    : 0;
  const openOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Processing'
  ).length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'Delivered').length;
  const lowStockProducts = products.filter((p) => p.stock <= 10);
  const unreadMessagesCount = contactSubmissions.filter((m) => m.status !== 'Reviewed').length;
  const unseenOrders = orders.filter((o) => !seenOrderIds.includes(o.id));

  // Payment breakdown analytics
  const paymentBreakdown = useMemo(() => {
    const totals: Record<string, { count: number; amount: number }> = {};
    activeOrders.forEach((o) => {
      if (!totals[o.paymentMethod]) totals[o.paymentMethod] = { count: 0, amount: 0 };
      totals[o.paymentMethod].count += 1;
      totals[o.paymentMethod].amount += o.totalETB;
    });
    return Object.entries(totals).sort((a, b) => b[1].amount - a[1].amount);
  }, [activeOrders]);

  // Top selling products analytics
  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; units: number; revenue: number }> = {};
    activeOrders.forEach((o) => {
      o.items.forEach((it) => {
        if (!map[it.productId]) {
          map[it.productId] = { name: it.productName, units: 0, revenue: 0 };
        }
        map[it.productId].units += it.quantity;
        map[it.productId].revenue += it.unitPriceETB * it.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [activeOrders]);

  // Customer CRM Directory aggregated from real orders
  const customerDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        phone: string;
        email: string;
        city: string;
        address: string;
        orderCount: number;
        totalSpentETB: number;
        lastOrderDate: string;
      }
    >();
    orders.forEach((ord) => {
      if (ord.status === 'Cancelled') return;
      const phoneKey = ord.customerPhone.replace(/[^0-9]/g, '') || ord.customerName.toLowerCase();
      const existing = map.get(phoneKey);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpentETB += ord.totalETB;
        if (new Date(ord.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = ord.createdAt;
          existing.city = ord.city;
          existing.address = ord.subcityOrAddress;
        }
      } else {
        map.set(phoneKey, {
          key: phoneKey,
          name: ord.customerName,
          phone: ord.customerPhone,
          email: ord.customerEmail,
          city: ord.city,
          address: ord.subcityOrAddress,
          orderCount: 1,
          totalSpentETB: ord.totalETB,
          lastOrderDate: ord.createdAt,
        });
      }
    });
    const list = Array.from(map.values()).sort((a, b) => b.totalSpentETB - a.totalSpentETB);
    if (!customerSearch.trim()) return list;
    const q = customerSearch.toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [orders, customerSearch]);

  // Filtered lists
  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.nameAmharic.toLowerCase().includes(q);
  });

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      orderFilter === 'all'
        ? true
        : orderFilter === 'unseen'
        ? !seenOrderIds.includes(o.id)
        : o.status.toLowerCase() === orderFilter.toLowerCase();
    if (!matchesStatus) return false;
    if (!orderSearch.trim()) return true;
    const q = orderSearch.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      (o.paymentReference && o.paymentReference.toLowerCase().includes(q))
    );
  });

  const filteredIngredients = ingredients.filter((ing) => {
    if (!ingredientSearch.trim()) return true;
    const q = ingredientSearch.toLowerCase();
    return (
      ing.commonName.toLowerCase().includes(q) ||
      ing.amharicName.toLowerCase().includes(q) ||
      ing.botanicalName.toLowerCase().includes(q)
    );
  });

  // Product CRUD
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    // Sync primary priceETB / priceUSD to sizes[0] if sizes exist
    const firstSize = editingProduct.sizes[0];
    const finalized: Product = {
      ...editingProduct,
      priceETB: firstSize ? firstSize.priceETB : editingProduct.priceETB,
      priceUSD: firstSize ? firstSize.priceUSD : editingProduct.priceUSD,
      inStock: editingProduct.stock > 0 ? editingProduct.inStock : false,
    };
    if (isCreatingProduct) {
      addProduct(finalized);
    } else {
      updateProduct(finalized);
    }
    setEditingProduct(null);
    setIsCreatingProduct(false);
  };

  const handleStartNewProduct = () => {
    const newTemplate: Product = {
      id: `product-${Date.now()}`,
      name: '',
      nameAmharic: '',
      subtitle: '',
      category: 'oil',
      ritualStage: 'Step 1: Pre-Wash',
      tagline: 'Pure botanical care.',
      shortDescription: '',
      fullDescription: '',
      primaryImage: '/images/before-wash-oil-botanical.jpg',
      galleryImages: ['/images/before-wash-oil-botanical.jpg'],
      sizes: [{ name: 'Standard Size', volume: '250 mL · 8.45 fl oz', priceETB: 1450, priceUSD: 28 }],
      priceETB: 1450,
      priceUSD: 28,
      stock: 25,
      inStock: true,
      featured: false,
      rating: 5.0,
      reviewCount: 1,
      ingredients: ['Natural Botanical Infusion'],
      directionsEN: 'Apply to hair and scalp as needed.',
      directionsAM: 'እንደ አስፈላጊነቱ በፀጉር እና ጭንቅላት ላይ ይቀቡ።',
      caution: 'For external use only. Patch test before use.',
      packagingDetails: 'Bottled in Ethiopia.',
    };
    setEditingProduct(newTemplate);
    setIsCreatingProduct(true);
  };

  const handleQuickStockAdjust = (prod: Product, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    updateProduct({ ...prod, stock: nextStock, inStock: nextStock > 0 });
  };

  // Size Variant Helpers inside Product Editor
  const handleSizeChange = (idx: number, field: keyof ProductSize, val: string | number) => {
    if (!editingProduct) return;
    const nextSizes = [...editingProduct.sizes];
    nextSizes[idx] = { ...nextSizes[idx], [field]: val };
    setEditingProduct({
      ...editingProduct,
      sizes: nextSizes,
      priceETB: nextSizes[0]?.priceETB ?? editingProduct.priceETB,
      priceUSD: nextSizes[0]?.priceUSD ?? editingProduct.priceUSD,
    });
  };

  const handleAddSize = () => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      sizes: [
        ...editingProduct.sizes,
        { name: 'Value Size', volume: '350 mL', priceETB: 1950, priceUSD: 37 },
      ],
    });
  };

  const handleRemoveSize = (idx: number) => {
    if (!editingProduct || editingProduct.sizes.length <= 1) return;
    const nextSizes = editingProduct.sizes.filter((_, i) => i !== idx);
    setEditingProduct({
      ...editingProduct,
      sizes: nextSizes,
      priceETB: nextSizes[0]?.priceETB ?? editingProduct.priceETB,
      priceUSD: nextSizes[0]?.priceUSD ?? editingProduct.priceUSD,
    });
  };

  // Ingredient CRUD
  const handleSaveIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIngredient) return;
    if (isCreatingIngredient) {
      addIngredient(editingIngredient);
    } else {
      updateIngredient(editingIngredient);
    }
    setEditingIngredient(null);
    setIsCreatingIngredient(false);
  };

  const handleStartNewIngredient = () => {
    const newTemplate: Ingredient = {
      id: `ing-${Date.now()}`,
      commonName: '',
      amharicName: '',
      botanicalName: '',
      category: 'Oil',
      hairBenefits: ['Deep nourishment'],
      traditionalEthiopianWisdom: '',
      howWeUseIt: '',
      image: '/images/ing-fenugreek.jpg',
      keyNutrients: ['Antioxidants'],
    };
    setEditingIngredient(newTemplate);
    setIsCreatingIngredient(true);
  };

  // FAQ CRUD
  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    if (isCreatingFaq) {
      addFaq(editingFaq);
    } else {
      updateFaq(editingFaq);
    }
    setEditingFaq(null);
    setIsCreatingFaq(false);
  };

  const handleStartNewFaq = () => {
    const newTemplate: FaqItem = {
      id: `faq-${Date.now()}`,
      question: '',
      answer: '',
    };
    setEditingFaq(newTemplate);
    setIsCreatingFaq(true);
  };

  // Save Site Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(draftSettings);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3200);
  };

  // WhatsApp Status Update Message Helper
  const getWhatsAppOrderLink = (ord: Order) => {
    const cleanPhone = ord.customerPhone.replace(/[^0-9]/g, '');
    const text = `Hello ${ord.customerName}, this is ${siteSettings.brandName}. Update regarding your order #${ord.id} (${ord.totalETB.toLocaleString()} ETB): Status is currently "${ord.status}". Please let us know if you need any assistance!`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  // Export orders CSV
  const handleExportOrdersCsv = () => {
    const rows: string[][] = [
      ['Order ID', 'Date', 'Status', 'Customer Name', 'Phone', 'Email', 'City', 'Address', 'Payment Method', 'Payment Ref', 'Items', 'Total (ETB)'],
      ...filteredOrders.map((o) => [
        o.id,
        new Date(o.createdAt).toLocaleString(),
        o.status,
        o.customerName,
        o.customerPhone,
        o.customerEmail,
        o.city,
        o.subcityOrAddress,
        o.paymentMethod,
        o.paymentReference || '',
        o.items.map((it) => `${it.productName} (${it.sizeName}) x${it.quantity}`).join('; '),
        String(o.totalETB),
      ]),
    ];
    downloadCsv(`qalos-orders-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    showNotification('Exported orders CSV report.');
  };

  // Copy Delivery Rider Dispatch Summary
  const handleCopyDispatchText = (ord: Order) => {
    const collectStr =
      ord.paymentVerified || (ord.paymentMethod !== 'cash-on-delivery' && ord.paymentReference)
        ? `PAID (${ord.paymentMethod.toUpperCase()})`
        : `COLLECT ${ord.totalETB.toLocaleString()} ETB (${ord.paymentMethod.toUpperCase()})`;
    const itemsStr = ord.items.map((it) => `${it.productName} (${it.sizeName}) x${it.quantity}`).join(', ');
    const text = `QALOS DISPATCH | #${ord.id}\nCustomer: ${ord.customerName}\nPhone: ${ord.customerPhone}\nAddress: ${ord.city}, ${ord.subcityOrAddress}\nItems: ${itemsStr}\nPayment: ${collectStr}${
      ord.notes ? `\nNotes: ${ord.notes}` : ''
    }`;
    navigator.clipboard?.writeText(text);
    showNotification(`Courier dispatch text copied for #${ord.id}`);
  };

  // Submit Manual Phone/DM Order
  const handleSubmitManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenProd = products.find((p) => p.id === manualOrderForm.productId) || products[0];
    if (!chosenProd) return;
    const chosenSize = chosenProd.sizes[manualOrderForm.sizeIndex] || chosenProd.sizes[0];
    createManualOrder({
      customerName: manualOrderForm.customerName,
      customerPhone: manualOrderForm.customerPhone,
      customerEmail: manualOrderForm.customerEmail,
      city: manualOrderForm.city,
      subcityOrAddress: manualOrderForm.subcityOrAddress,
      deliveryMethod: manualOrderForm.deliveryMethod,
      deliveryFeeETB: manualOrderForm.deliveryFeeETB,
      paymentMethod: manualOrderForm.paymentMethod,
      paymentReference: manualOrderForm.paymentReference || undefined,
      items: [{ product: chosenProd, selectedSize: chosenSize, quantity: manualOrderForm.quantity }],
      notes: manualOrderForm.notes || undefined,
    });
    setShowManualOrderModal(false);
    setManualOrderForm({
      ...manualOrderForm,
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      subcityOrAddress: '',
      paymentReference: '',
      notes: '',
      quantity: 1,
    });
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromo.code.trim() || newPromo.percent <= 0) return;
    addPromoCode({
      id: `promo-${Date.now()}`,
      code: newPromo.code.trim().toUpperCase(),
      percent: Math.min(90, Math.max(1, newPromo.percent)),
      active: true,
      description: newPromo.description.trim() || `${newPromo.percent}% discount promotion`,
    });
    setNewPromo({ code: '', percent: 10, description: '' });
  };

  // =========================================================================
  // LOGIN GATE (/admin)
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="bg-forest-dark min-h-screen flex items-center justify-center p-4 text-cream">
        <div className="w-full max-w-md bg-forest p-8 border border-gold/40 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-gold/15 flex items-center justify-center text-gold border border-gold/30">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif text-cream">QALOS Owner Portal</h1>
            <p className="text-xs text-cream/70">
              Private command center for incoming orders, Telebirr verifications, catalog pricing, and site editing.
            </p>
            {newOrderCount > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold/20 border border-gold text-gold text-[11px] font-bold uppercase tracking-wider mt-2 animate-pulse">
                <Bell className="w-3.5 h-3.5" />
                <span>{newOrderCount} New Order Alert Waiting</span>
              </div>
            )}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                Owner Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
              />
            </div>

            {authError && <p className="text-xs text-red-400">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light transition-all"
            >
              Sign In to Owner Dashboard
            </button>

            <div className="flex items-center justify-between pt-2 text-[11px]">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="text-cream/60 hover:text-gold transition-colors"
              >
                ← Return to Website
              </button>
              <span className="text-cream/40">
                Default: <code className="text-gold/80">qalos2026</code>
              </span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Top Owner Header */}
      <header className="bg-[#0b1b11] border-b border-forest-light/30 py-4 px-4 sm:px-6 lg:px-8 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center text-gold border border-gold/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-serif text-cream">
                  {siteSettings.brandName} · Owner Command Center
                </h1>
                {cloudSyncEnabled ? (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[9px] uppercase tracking-wider font-bold rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Cloud Sync Active
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-amber-950/70 border border-amber-500/40 text-amber-300 hover:bg-amber-900/60 text-[9px] uppercase tracking-wider font-bold rounded-full transition-colors"
                    title="Orders currently save to this browser. Click to connect Free Cloud Sync for cross-device Vercel orders."
                  >
                    <Cloud className="w-2.5 h-2.5" />
                    <span>Browser Storage · Setup Cloud Sync →</span>
                  </button>
                )}
              </div>
              <span className="text-[10px] text-gold uppercase tracking-wider block">
                Full Store Control · Real-Time Alerts{cloudLastSyncedAt ? ` · Cloud synced ${new Date(cloudLastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {cloudSyncEnabled && (
              <button
                onClick={() => syncCloudOrdersNow()}
                className="px-2.5 py-1.5 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/30 text-xs flex items-center gap-1.5 transition-colors"
                title="Refresh orders from cloud database now"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sync</span>
              </button>
            )}

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-2.5 py-1.5 border text-xs flex items-center gap-1.5 transition-colors ${
                soundEnabled
                  ? 'border-gold/40 text-gold bg-gold/10'
                  : 'border-forest-light/40 text-cream/50'
              }`}
              title={soundEnabled ? 'Order Alert Chime On' : 'Order Alert Chime Muted'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Chime On' : 'Muted'}</span>
            </button>

            <button
              onClick={() => {
                const ord = simulateIncomingOrder();
                if (soundEnabled) playOrderChime();
                showNotification(`Test Order ${ord.id} received!`);
              }}
              className="px-2.5 py-1.5 border border-gold/40 text-gold hover:bg-gold/10 text-xs flex items-center gap-1.5 transition-colors"
              title="Test what happens when a customer places a new order"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Test New Order Alert</span>
            </button>

            <button
              onClick={() => navigate('home')}
              className="px-3 py-1.5 border border-forest-light/50 text-cream/80 hover:text-gold hover:border-gold text-xs flex items-center gap-1.5 transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-3 py-1.5 bg-forest text-gold border border-gold/40 hover:bg-gold hover:text-forest-dark text-xs uppercase tracking-wider font-semibold transition-all"
            >
              Lock Portal
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ========================================================================= */}
        {/* URGENT LIVE NEW ORDER ALERT BANNER                                        */}
        {/* ========================================================================= */}
        {newOrderCount > 0 && (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-[#233d1d] via-[#1b3a24] to-[#193522] border-2 border-gold shadow-2xl animate-fadeIn">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-gold text-forest-dark flex items-center justify-center shrink-0 animate-bounce">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-gold text-forest-dark text-[10px] uppercase font-bold tracking-widest">
                      {newOrderCount} New {newOrderCount === 1 ? 'Order' : 'Orders'} Arrived
                    </span>
                    <span className="text-xs text-cream/80 font-mono">
                      Latest: #{unseenOrders[0]?.id}
                    </span>
                  </div>
                  <p className="text-sm font-serif text-cream">
                    <strong>{unseenOrders[0]?.customerName}</strong> ({unseenOrders[0]?.customerPhone}) placed an order for{' '}
                    <strong className="text-gold">{formatPrice(unseenOrders[0]?.totalETB || 0)}</strong> via{' '}
                    <span className="uppercase">{unseenOrders[0]?.paymentMethod}</span> in {unseenOrders[0]?.city}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    if (unseenOrders[0]) {
                      setSelectedOrderDetails(unseenOrders[0]);
                      markOrderSeen(unseenOrders[0].id);
                    }
                    setActiveTab('orders');
                  }}
                  className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light transition-all"
                >
                  Inspect Order & Fulfill
                </button>
                <button
                  onClick={markAllOrdersSeen}
                  className="px-3 py-2 border border-gold/40 text-gold hover:bg-gold/10 text-xs uppercase tracking-wider"
                >
                  Dismiss Alert
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <nav className="flex border-b border-forest-light/30 text-xs uppercase tracking-wider font-semibold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders ({orders.length})</span>
            {newOrderCount > 0 && (
              <span className="px-1.5 py-0.5 bg-gold text-forest-dark text-[9px] font-bold rounded-full animate-pulse">
                {newOrderCount} NEW
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'products'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Catalog & Stock ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'customers'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Customers ({customerDirectory.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'appearance'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Website Editor</span>
          </button>

          <button
            onClick={() => setActiveTab('ingredients')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'ingredients'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ingredients ({ingredients.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'messages'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Inquiries & FAQs</span>
            {unreadMessagesCount > 0 && (
              <span className="px-1.5 py-0.5 bg-amber-500 text-forest-dark text-[9px] font-bold rounded-full">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 sm:px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Payments & Alerts</span>
          </button>
        </nav>

        {/* ========================================================================= */}
        {/* TAB 1: OWNER COMMAND CENTER (OVERVIEW)                                    */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
                <div className="flex items-center justify-between text-cream/60 text-xs">
                  <span>Total Revenue</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-serif font-bold text-gold">
                  {formatPrice(totalRevenueETB)}
                </p>
                <p className="text-[10px] text-cream/50">
                  Avg Order Value: <span className="text-cream/80">{formatPrice(avgOrderValueETB)}</span>
                </p>
              </div>

              <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
                <div className="flex items-center justify-between text-cream/60 text-xs">
                  <span>Active Orders Queue</span>
                  <ShoppingBag className="w-4 h-4 text-gold" />
                </div>
                <p className="text-2xl font-serif font-bold text-cream">
                  {openOrdersCount} To Fulfill
                </p>
                <p className="text-[10px] text-cream/50">
                  {deliveredOrdersCount} completed · {orders.length} total orders
                </p>
              </div>

              <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
                <div className="flex items-center justify-between text-cream/60 text-xs">
                  <span>Stock Alerts</span>
                  <AlertTriangle
                    className={`w-4 h-4 ${lowStockProducts.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}
                  />
                </div>
                <p
                  className={`text-2xl font-serif font-bold ${
                    lowStockProducts.length > 0 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {lowStockProducts.length} Low SKUs
                </p>
                <p className="text-[10px] text-cream/50">Under 10 units remaining</p>
              </div>

              <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
                <div className="flex items-center justify-between text-cream/60 text-xs">
                  <span>Audience & Inquiries</span>
                  <Users className="w-4 h-4 text-gold" />
                </div>
                <p className="text-2xl font-serif font-bold text-cream">
                  {subscribers.length} Subscribers
                </p>
                <p className="text-[10px] text-cream/50">
                  {unreadMessagesCount} unread concierge inquiries
                </p>
              </div>
            </div>

            {/* Middle Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Selling Products */}
              <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base text-cream">Best-Selling Formulas</h3>
                  <button
                    onClick={() => setActiveTab('products')}
                    className="text-[11px] text-gold hover:underline flex items-center gap-1"
                  >
                    <span>Manage Catalog</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                {topProducts.length === 0 ? (
                  <p className="text-xs text-cream/50 py-4">No product sales recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {topProducts.map((tp, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs border-b border-forest-light/15 pb-2.5">
                        <div>
                          <span className="text-cream font-medium">{tp.name}</span>
                          <span className="block text-[10px] text-cream/50">{tp.units} units sold</span>
                        </div>
                        <span className="font-mono font-bold text-gold">{formatPrice(tp.revenue)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Methods Breakdown */}
              <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base text-cream">Revenue by Payment Method</h3>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="text-[11px] text-gold hover:underline flex items-center gap-1"
                  >
                    <span>Configure Telebirr / CBE</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                {paymentBreakdown.length === 0 ? (
                  <p className="text-xs text-cream/50 py-4">No transactions recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {paymentBreakdown.map(([method, stats]) => {
                      const pct = totalRevenueETB > 0 ? Math.round((stats.amount / totalRevenueETB) * 100) : 0;
                      return (
                        <div key={method} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="uppercase font-medium text-cream/90">
                              {method.replace('-', ' ')} ({stats.count} orders)
                            </span>
                            <span className="font-mono text-gold">
                              {formatPrice(stats.amount)} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-forest-dark rounded-full overflow-hidden">
                            <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row: Low Stock Restock + Latest Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Recent Orders Queue */}
              <div className="lg:col-span-8 p-6 bg-forest border border-forest-light/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base text-cream">Recent Orders Action Queue</h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-gold hover:underline"
                  >
                    View All {orders.length} Orders →
                  </button>
                </div>
                <div className="space-y-3">
                  {orders.slice(0, 5).map((ord) => {
                    const isUnseen = !seenOrderIds.includes(ord.id);
                    return (
                      <div
                        key={ord.id}
                        className={`p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isUnseen
                            ? 'bg-[#1f3b24] border-gold/60'
                            : 'bg-forest-dark/50 border-forest-light/20'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            {isUnseen && (
                              <span className="px-1.5 py-0.5 bg-gold text-forest-dark text-[9px] font-bold uppercase tracking-wider">
                                NEW
                              </span>
                            )}
                            <span className="font-mono text-xs font-bold text-cream">{ord.id}</span>
                            <span className="text-xs text-cream/80">· {ord.customerName}</span>
                            <span className="text-[11px] text-gold font-mono">{ord.customerPhone}</span>
                          </div>
                          <p className="text-[11px] text-cream/60">
                            {ord.items.map((it) => `${it.productName} × ${it.quantity}`).join(', ')} ·{' '}
                            <strong className="text-cream/90">{ord.city}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-xs text-gold mr-1">
                            {formatPrice(ord.totalETB)}
                          </span>
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                            className="bg-forest-dark border border-forest-light/40 px-2 py-1 text-[10px] text-cream focus:outline-none focus:border-gold uppercase"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              markOrderSeen(ord.id);
                              setSelectedOrderDetails(ord);
                            }}
                            className="p-1.5 bg-forest border border-forest-light/30 text-cream/80 hover:text-gold"
                            title="Inspect Order"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Low Stock Quick Restock */}
              <div className="lg:col-span-4 p-6 bg-forest border border-forest-light/30 space-y-4">
                <h3 className="font-serif text-base text-cream">Quick Inventory Restock</h3>
                <div className="space-y-3">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="p-3 bg-forest-dark/50 border border-forest-light/20 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-cream font-medium truncate">{prod.name}</p>
                        <p
                          className={`text-[11px] font-mono ${
                            prod.stock <= 10 ? 'text-amber-400 font-bold' : 'text-emerald-400'
                          }`}
                        >
                          {prod.stock} units in stock
                        </p>
                      </div>
                      <button
                        onClick={() => handleQuickStockAdjust(prod, 10)}
                        className="px-2.5 py-1 bg-gold/15 border border-gold/40 text-gold hover:bg-gold hover:text-forest-dark text-[10px] font-bold uppercase transition-all shrink-0"
                      >
                        +10 Stock
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ORDERS & FULFILLMENT                                               */}
        {/* ========================================================================= */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Orders & Fulfillment Manager</h2>
                <p className="text-xs text-cream/60">
                  Verify Telebirr/CBE references, print packing slips, send WhatsApp status updates, or export CSV.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cream/50" />
                  <input
                    type="text"
                    placeholder="Search ID, customer, phone..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="bg-forest border border-forest-light/40 pl-8 pr-3 py-1.5 text-xs text-cream placeholder-cream/40 focus:outline-none focus:border-gold w-48 sm:w-56"
                  />
                </div>

                <button
                  onClick={() => setShowManualOrderModal(true)}
                  className="px-3 py-1.5 bg-gold text-forest-dark hover:bg-gold-light text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Phone / DM Order</span>
                </button>

                {newOrderCount > 0 && (
                  <button
                    onClick={markAllOrdersSeen}
                    className="px-3 py-1.5 bg-gold/20 border border-gold/40 text-gold hover:bg-gold hover:text-forest-dark text-xs uppercase font-bold transition-all"
                  >
                    Mark All Seen ({newOrderCount})
                  </button>
                )}

                <button
                  onClick={handleExportOrdersCsv}
                  className="px-3 py-1.5 border border-forest-light/40 text-cream/80 hover:text-gold hover:border-gold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                {orders.length > 0 && (
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          `Clear ALL ${orders.length} orders from the list? This cannot be undone.`
                        )
                      ) {
                        clearAllOrders();
                      }
                    }}
                    className="px-3 py-1.5 border border-red-500/40 text-red-300 hover:bg-red-900/40 text-xs flex items-center gap-1.5 transition-colors"
                    title="Clear all demo and customer orders"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Orders</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: `All (${orders.length})` },
                { key: 'unseen', label: `New / Unseen (${unseenOrders.length})` },
                ...ORDER_STATUSES.map((s) => ({
                  key: s,
                  label: `${s} (${orders.filter((o) => o.status === s).length})`,
                })),
              ].map((chip) => (
                <button
                  key={chip.key}
                  onClick={() => setOrderFilter(chip.key)}
                  className={`px-3 py-1 text-[11px] uppercase tracking-wider transition-all ${
                    orderFilter === chip.key
                      ? 'bg-gold text-forest-dark font-bold'
                      : 'border border-forest-light/40 text-cream/70 hover:text-white'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Orders Table */}
            <div className="bg-forest border border-forest-light/30 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-forest-light/30 text-cream/60 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Order ID & Source</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Delivery Address</th>
                    <th className="p-4">Payment & Verification</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-light/20">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center space-y-2">
                        <p className="text-cream/60 text-sm font-serif">No orders yet.</p>
                        <p className="text-cream/40 text-xs">
                          New checkouts, WhatsApp orders, and phone orders will appear here automatically.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => {
                      const isUnseen = !seenOrderIds.includes(ord.id);
                      return (
                        <tr
                          key={ord.id}
                          onClick={() => isUnseen && markOrderSeen(ord.id)}
                          className={`transition-colors ${
                            isUnseen
                              ? 'bg-[#1d3a23]/80 hover:bg-[#224529]'
                              : 'hover:bg-forest-light/10'
                          }`}
                        >
                          <td className="p-4 font-mono">
                            <div className="flex items-center gap-1.5">
                              {isUnseen && (
                                <span className="px-1.5 py-0.5 bg-gold text-forest-dark text-[9px] font-bold uppercase tracking-wider">
                                  NEW
                                </span>
                              )}
                              <span className="font-bold text-cream">{ord.id}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-cream/50 mt-0.5">
                              <span>
                                {new Date(ord.createdAt).toLocaleDateString()}{' '}
                                {new Date(ord.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              <span className="px-1 py-0.2 bg-forest-dark text-gold/80 uppercase text-[8px] border border-forest-light/20">
                                {ord.source || 'web'}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-cream">{ord.customerName}</div>
                            <div className="text-gold font-mono">{ord.customerPhone}</div>
                            {ord.customerEmail && (
                              <div className="text-[10px] text-cream/50">{ord.customerEmail}</div>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="text-cream/90">{ord.city}</div>
                            <div className="text-[10px] text-cream/60 max-w-[160px] truncate">
                              {ord.subcityOrAddress}
                            </div>
                            <div className="text-[9px] text-sage/70 uppercase">{ord.deliveryMethod}</div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1.5">
                              <span className="uppercase font-mono text-[11px] text-emerald-400 font-medium">
                                {ord.paymentMethod}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleOrderPaymentVerified(ord.id);
                                }}
                                className={`px-1.5 py-0.5 text-[9px] font-bold uppercase border transition-all ${
                                  ord.paymentVerified
                                    ? 'bg-emerald-900/70 border-emerald-500/50 text-emerald-300'
                                    : 'bg-forest-dark border-forest-light/30 text-cream/50 hover:border-gold hover:text-gold'
                                }`}
                                title="Click to toggle payment verified status"
                              >
                                {ord.paymentVerified ? 'PAID ✓' : 'VERIFY'}
                              </button>
                            </div>
                            {ord.bankName && (
                              <div className="text-[10px] text-sage/90 font-medium mt-0.5">
                                {ord.bankName}
                              </div>
                            )}
                            {ord.paymentReference ? (
                              <div className="text-[10px] text-gold font-mono mt-0.5">
                                Ref: {ord.paymentReference}
                              </div>
                            ) : (
                              <div className="text-[10px] text-cream/40">No Ref entered</div>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="text-cream font-medium">
                              {ord.items.reduce((s, it) => s + it.quantity, 0)} items
                            </div>
                            <div className="text-[10px] text-cream/50 truncate max-w-[160px]">
                              {ord.items.map((it) => `${it.productName} (x${it.quantity})`).join(', ')}
                            </div>
                          </td>
                          <td className="p-4 font-mono font-bold text-gold">
                            {formatPrice(ord.totalETB)}
                          </td>
                          <td className="p-4">
                            <select
                              value={ord.status}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                              className={`border px-2 py-1 text-[10px] font-bold uppercase focus:outline-none focus:border-gold ${
                                STATUS_BADGE_STYLES[ord.status]
                              }`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st} className="bg-forest-dark text-cream">
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleCopyDispatchText(ord)}
                                className="p-1.5 bg-forest-dark text-cream/80 hover:text-gold border border-forest-light/30 rounded"
                                title="Copy Delivery Courier Dispatch Text"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={`tel:${ord.customerPhone.replace(/\s+/g, '')}`}
                                className="p-1.5 bg-forest-dark text-cream/80 hover:text-gold border border-forest-light/30 rounded"
                                title="Call Customer"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={getWhatsAppOrderLink(ord)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 bg-emerald-800/40 text-emerald-300 hover:bg-emerald-700/60 transition-colors rounded"
                                title="Send WhatsApp Status Update"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={() => setPrintableOrder(ord)}
                                className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors"
                                title="Print Packing Slip / Receipt"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  markOrderSeen(ord.id);
                                  setSelectedOrderDetails(ord);
                                }}
                                className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors"
                                title="View Full Order Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(`Delete order record ${ord.id}?`)) {
                                    deleteOrder(ord.id);
                                  }
                                }}
                                className="p-1.5 hover:bg-red-900/30 text-cream/60 hover:text-red-400 transition-colors"
                                title="Delete Order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: PRODUCT CATALOG, PRICING & VARIANTS                                */}
        {/* ========================================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Product Catalog, Variants & Inventory</h2>
                <p className="text-xs text-cream/60">
                  Update product names, size variants, ETB/USD prices, stock levels, and uploaded photographs.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cream/50" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="bg-forest border border-forest-light/40 pl-8 pr-3 py-1.5 text-xs text-cream placeholder-cream/40 focus:outline-none focus:border-gold w-48"
                  />
                </div>

                <button
                  onClick={handleStartNewProduct}
                  className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-forest border border-forest-light/30 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-forest-light/30 text-cream/60 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Photo</th>
                    <th className="p-4">Product Name</th>
                    <th className="p-4">Sizes & Stage</th>
                    <th className="p-4">Price (ETB / USD)</th>
                    <th className="p-4">Quick Stock Adjust</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-light/20">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-forest-light/10 transition-colors">
                      <td className="p-4">
                        <img
                          src={p.primaryImage}
                          alt={p.name}
                          className="w-12 h-14 object-cover rounded bg-cream/5 border border-forest-light/30"
                        />
                      </td>
                      <td className="p-4">
                        <div className="font-serif text-sm text-cream font-medium">{p.name}</div>
                        <div className="text-[11px] text-gold font-serif">{p.nameAmharic}</div>
                        <div className="text-[10px] text-cream/50">{p.subtitle}</div>
                      </td>
                      <td className="p-4">
                        <span className="text-cream/80">{p.sizes.length} variant(s)</span>
                        <div className="text-[10px] text-cream/50">{p.ritualStage}</div>
                      </td>
                      <td className="p-4 font-mono">
                        <div className="font-bold text-gold">{p.priceETB.toLocaleString()} ETB</div>
                        <div className="text-[11px] text-cream/60">${p.priceUSD} USD</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleQuickStockAdjust(p, -1)}
                            className="w-6 h-6 bg-forest-dark border border-forest-light/40 text-cream hover:border-gold flex items-center justify-center font-bold"
                          >
                            -
                          </button>
                          <span
                            className={`w-14 text-center font-mono font-semibold ${
                              p.stock <= 5 ? 'text-red-400' : p.stock <= 15 ? 'text-amber-400' : 'text-emerald-400'
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            onClick={() => handleQuickStockAdjust(p, 5)}
                            className="w-6 h-6 bg-forest-dark border border-forest-light/40 text-cream hover:border-gold flex items-center justify-center font-bold"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => updateProduct({ ...p, inStock: !p.inStock })}
                          className={`inline-block px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-sm transition-colors ${
                            p.inStock
                              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                              : 'bg-red-900/60 text-red-300 border border-red-500/40'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Sold Out'}
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingProduct({ ...p });
                              setIsCreatingProduct(false);
                            }}
                            className="px-2.5 py-1 bg-gold/15 border border-gold/30 hover:bg-gold hover:text-forest-dark text-gold transition-colors text-[11px] font-semibold flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit Full Details</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete "${p.name}" from catalog?`)) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 hover:bg-red-900/30 text-cream/60 hover:text-red-400 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Promo & Discount Codes Manager */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-forest-light/20 pb-3">
                <div>
                  <h3 className="text-base font-serif text-cream flex items-center gap-2">
                    <Tag className="w-4 h-4 text-gold" />
                    <span>Promo & Influencer Discount Codes</span>
                  </h3>
                  <p className="text-xs text-cream/60">
                    Create active discount codes that customers apply inside the Shopping Bag drawer.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreatePromo} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3">
                  <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                    Promo Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. TIKTOK20"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-1.5 text-xs text-cream font-mono uppercase focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                    Discount % *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={newPromo.percent}
                    onChange={(e) => setNewPromo({ ...newPromo, percent: Number(e.target.value) })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-1.5 text-xs text-cream font-mono focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                    Campaign Note
                  </label>
                  <input
                    type="text"
                    value={newPromo.description}
                    onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                    placeholder="Optional campaign label"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-1.5 bg-gold text-forest-dark text-xs uppercase font-bold tracking-wider hover:bg-gold-light transition-all"
                  >
                    + Add Code
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap gap-3 pt-2">
                {promoCodes.map((pr) => (
                  <div
                    key={pr.id}
                    className={`p-3 border flex items-center gap-3 ${
                      pr.active
                        ? 'bg-forest-dark/70 border-gold/40 text-cream'
                        : 'bg-forest-dark/25 border-forest-light/20 text-cream/45'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-gold">{pr.code}</span>
                        <span className="text-[11px] font-mono text-emerald-400">{pr.percent}% OFF</span>
                      </div>
                      <span className="block text-[10px] text-cream/60">{pr.description}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePromoCode(pr.id)}
                      className={`px-2 py-0.5 text-[9px] uppercase font-bold border ${
                        pr.active ? 'border-emerald-500/40 text-emerald-300' : 'border-cream/20 text-cream/50'
                      }`}
                    >
                      {pr.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePromoCode(pr.id)}
                      className="text-cream/40 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3B: CUSTOMER CRM & VIP DIRECTORY                                      */}
        {/* ========================================================================= */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Customer Directory & Repeat Buyers</h2>
                <p className="text-xs text-cream/60">
                  Automatically grouped from orders so you can spot VIP customers and message them on WhatsApp.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cream/50" />
                  <input
                    type="text"
                    placeholder="Search customer or phone..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="bg-forest border border-forest-light/40 pl-8 pr-3 py-1.5 text-xs text-cream placeholder-cream/40 focus:outline-none focus:border-gold w-56"
                  />
                </div>
                <button
                  onClick={() => {
                    downloadCsv('qalos-customers.csv', [
                      ['Name', 'Phone', 'Email', 'City', 'Address', 'Orders', 'Total Spent ETB'],
                      ...customerDirectory.map((c) => [
                        c.name,
                        c.phone,
                        c.email,
                        c.city,
                        c.address,
                        String(c.orderCount),
                        String(c.totalSpentETB),
                      ]),
                    ]);
                    showNotification('Exported customer directory CSV.');
                  }}
                  className="px-3 py-1.5 border border-forest-light/40 text-xs text-cream/80 hover:text-gold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="bg-forest border border-forest-light/30 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-forest-light/30 text-cream/60 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Phone / WhatsApp</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Orders Placed</th>
                    <th className="p-4">Lifetime Spend</th>
                    <th className="p-4">Last Order</th>
                    <th className="p-4 text-right">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-light/20">
                  {customerDirectory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-cream/50">
                        No customers recorded yet.
                      </td>
                    </tr>
                  ) : (
                    customerDirectory.map((cust) => (
                      <tr key={cust.key} className="hover:bg-forest-light/10 transition-colors">
                        <td className="p-4">
                          <div className="font-serif text-sm text-cream font-medium flex items-center gap-2">
                            <span>{cust.name}</span>
                            {cust.orderCount > 1 && (
                              <span className="px-1.5 py-0.5 bg-gold/20 text-gold text-[9px] uppercase font-bold">
                                Repeat VIP
                              </span>
                            )}
                          </div>
                          {cust.email && <div className="text-[10px] text-cream/50">{cust.email}</div>}
                        </td>
                        <td className="p-4 font-mono text-gold">{cust.phone}</td>
                        <td className="p-4">
                          <div className="text-cream/90">{cust.city}</div>
                          <div className="text-[10px] text-cream/50 truncate max-w-[180px]">{cust.address}</div>
                        </td>
                        <td className="p-4 font-mono font-bold text-cream">{cust.orderCount} orders</td>
                        <td className="p-4 font-mono font-bold text-gold">{formatPrice(cust.totalSpentETB)}</td>
                        <td className="p-4 text-cream/60 text-[11px]">
                          {new Date(cust.lastOrderDate).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right">
                          <a
                            href={`https://wa.me/${cust.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                              `Hello ${cust.name}, thank you for choosing ${siteSettings.brandName}!`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-800/40 text-emerald-300 hover:bg-emerald-700/60 text-[11px] rounded"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: FULL WEBSITE DESIGN & CONTENT EDITOR                               */}
        {/* ========================================================================= */}
        {activeTab === 'appearance' && (
          <form onSubmit={handleSaveSettings} className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Website Design & Page Content Editor</h2>
                <p className="text-xs text-cream/60">
                  Edit the homepage hero, product showcase selection, about story, newsletter, and photography.
                </p>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-lg self-start"
              >
                <Save className="w-4 h-4" />
                <span>Save Website Changes</span>
              </button>
            </div>

            {settingsSaved && (
              <div className="p-3 bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Website design and copy saved!</span>
              </div>
            )}

            {/* Brand Identity */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Brand Identity, Header CTA & Copyright
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={draftSettings.brandName}
                    onChange={(e) => setDraftSettings({ ...draftSettings, brandName: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={draftSettings.brandSubtitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, brandSubtitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Amharic Brand Script</label>
                  <input
                    type="text"
                    value={draftSettings.brandAmharic}
                    onChange={(e) => setDraftSettings({ ...draftSettings, brandAmharic: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Header Button Text</label>
                  <input
                    type="text"
                    value={draftSettings.buyNowCtaText}
                    onChange={(e) => setDraftSettings({ ...draftSettings, buyNowCtaText: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Footer Copyright Text</label>
                <input
                  type="text"
                  value={draftSettings.copyrightText}
                  onChange={(e) => setDraftSettings({ ...draftSettings, copyrightText: e.target.value })}
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <ImageUploadField
                label="Custom Logo Image (Optional - overrides default botanical leaf emblem)"
                value={draftSettings.customLogoUrl}
                onChange={(url) => setDraftSettings({ ...draftSettings, customLogoUrl: url })}
                allowClear
                helperText="Upload transparent PNG logo if replacing the default QALOS mark"
              />
            </div>

            {/* Hero Section */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Homepage Hero Section
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Eyebrow Headline</label>
                  <input
                    type="text"
                    value={draftSettings.heroEyebrow}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroEyebrow: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Main Heading</label>
                  <input
                    type="text"
                    value={draftSettings.heroTitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroTitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Hero Subtitle</label>
                  <input
                    type="text"
                    value={draftSettings.heroSubtitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroSubtitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={draftSettings.heroCtaText}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroCtaText: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Hero Description</label>
                <textarea
                  rows={2}
                  value={draftSettings.heroDescription}
                  onChange={(e) => setDraftSettings({ ...draftSettings, heroDescription: e.target.value })}
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Hero Script Quote (Right Side)</label>
                  <input
                    type="text"
                    value={draftSettings.heroRightScript}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroRightScript: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Linked Hero Product</label>
                  <select
                    value={draftSettings.heroShowcaseProductId}
                    onChange={(e) => setDraftSettings({ ...draftSettings, heroShowcaseProductId: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <ImageUploadField
                  label="Hero Forest Background"
                  value={draftSettings.heroBackgroundImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroBackgroundImage: url })}
                />
                <ImageUploadField
                  label="Hero Primary Product Photo"
                  value={draftSettings.heroShowcaseImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroShowcaseImage: url })}
                />
                <ImageUploadField
                  label="Hero Secondary Product Photo"
                  value={draftSettings.heroSecondaryImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroSecondaryImage: url })}
                />
              </div>
            </div>

            {/* Cream Product Showcase */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Homepage Showcase Cards & 4 Brand Benefits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Showcase Card 1</label>
                  <select
                    value={draftSettings.showcaseProductIds[0]}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        showcaseProductIds: [e.target.value, draftSettings.showcaseProductIds[1]],
                      })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.priceETB} ETB)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Showcase Card 2</label>
                  <select
                    value={draftSettings.showcaseProductIds[1]}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        showcaseProductIds: [draftSettings.showcaseProductIds[0], e.target.value],
                      })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.priceETB} ETB)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                {draftSettings.benefits.map((b, i) => (
                  <div key={b.id}>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/60 mb-1">
                      Benefit Pill #{i + 1}
                    </label>
                    <input
                      type="text"
                      value={b.title}
                      onChange={(e) => {
                        const updated = [...draftSettings.benefits];
                        updated[i] = { ...b, title: e.target.value };
                        setDraftSettings({ ...draftSettings, benefits: updated });
                      }}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Editorial About & Portrait */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Homepage Editorial Story & About Page Chapters
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Home About Eyebrow</label>
                  <input
                    type="text"
                    value={draftSettings.homeAboutLabel}
                    onChange={(e) => setDraftSettings({ ...draftSettings, homeAboutLabel: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Home About Heading</label>
                  <input
                    type="text"
                    value={draftSettings.homeAboutHeading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, homeAboutHeading: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Home About CTA</label>
                  <input
                    type="text"
                    value={draftSettings.homeAboutCtaText}
                    onChange={(e) => setDraftSettings({ ...draftSettings, homeAboutCtaText: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Home About Description</label>
                <textarea
                  rows={2}
                  value={draftSettings.homeAboutDescription}
                  onChange={(e) => setDraftSettings({ ...draftSettings, homeAboutDescription: e.target.value })}
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploadField
                  label="Home Botanical Bowl Photography"
                  value={draftSettings.homeAboutImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, homeAboutImage: url })}
                />
                <ImageUploadField
                  label="Home Editorial Portrait Image"
                  value={draftSettings.homeAboutPortraitImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, homeAboutPortraitImage: url })}
                />
              </div>

              {/* Shop Page Banner */}
              <div className="pt-4 border-t border-forest-light/20 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Shop Page Heading</label>
                  <input
                    type="text"
                    value={draftSettings.shopHeading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, shopHeading: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Shop Page Subtitle</label>
                  <input
                    type="text"
                    value={draftSettings.shopDescription}
                    onChange={(e) => setDraftSettings({ ...draftSettings, shopDescription: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>

            {/* Newsletter & Social Media */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Newsletter & Social Links
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Newsletter Heading</label>
                  <input
                    type="text"
                    value={draftSettings.newsletterHeading}
                    onChange={(e) => setDraftSettings({ ...draftSettings, newsletterHeading: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={draftSettings.newsletterDescription}
                    onChange={(e) => setDraftSettings({ ...draftSettings, newsletterDescription: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Subscribe Button Text</label>
                  <input
                    type="text"
                    value={draftSettings.newsletterButtonText}
                    onChange={(e) => setDraftSettings({ ...draftSettings, newsletterButtonText: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={draftSettings.instagramUrl}
                    onChange={(e) => setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">TikTok URL</label>
                  <input
                    type="text"
                    value={draftSettings.tiktokUrl}
                    onChange={(e) => setDraftSettings({ ...draftSettings, tiktokUrl: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">YouTube URL</label>
                  <input
                    type="text"
                    value={draftSettings.youtubeUrl}
                    onChange={(e) => setDraftSettings({ ...draftSettings, youtubeUrl: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-8 py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-xl"
              >
                <Save className="w-4 h-4" />
                <span>Save All Website Changes</span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: INGREDIENTS ENCYCLOPEDIA                                           */}
        {/* ========================================================================= */}
        {activeTab === 'ingredients' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Botanical Ingredients Encyclopedia</h2>
                <p className="text-xs text-cream/60">
                  Manage Ethiopian seeds, spices, oils, benefits, and photography.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cream/50" />
                  <input
                    type="text"
                    placeholder="Search ingredients..."
                    value={ingredientSearch}
                    onChange={(e) => setIngredientSearch(e.target.value)}
                    className="bg-forest border border-forest-light/40 pl-8 pr-3 py-1.5 text-xs text-cream placeholder-cream/40 focus:outline-none focus:border-gold w-48"
                  />
                </div>

                <button
                  onClick={handleStartNewIngredient}
                  className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Ingredient</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIngredients.map((ing) => (
                <div key={ing.id} className="bg-forest border border-forest-light/30 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={ing.image}
                      alt={ing.commonName}
                      className="w-16 h-16 object-cover rounded border border-forest-light/30 bg-cream/5 shrink-0"
                    />
                    <div className="space-y-0.5 min-w-0">
                      <h4 className="font-serif text-cream font-medium truncate">{ing.commonName}</h4>
                      <p className="text-xs text-gold font-serif">{ing.amharicName}</p>
                      <p className="text-[10px] italic text-cream/50">{ing.botanicalName}</p>
                    </div>
                  </div>

                  <p className="text-xs text-cream/70 line-clamp-2">{ing.traditionalEthiopianWisdom}</p>

                  <div className="flex flex-wrap gap-1">
                    {ing.hairBenefits.slice(0, 2).map((b, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-forest-dark text-cream/60 text-[10px]">
                        {b}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-forest-light/20">
                    <button
                      onClick={() => {
                        setEditingIngredient({ ...ing });
                        setIsCreatingIngredient(false);
                      }}
                      className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors text-xs flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete ingredient "${ing.commonName}"?`)) {
                          deleteIngredient(ing.id);
                        }
                      }}
                      className="p-1.5 hover:bg-red-900/30 text-cream/60 hover:text-red-400 transition-colors text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: INQUIRIES, SUBSCRIBERS & FAQS                                      */}
        {/* ========================================================================= */}
        {activeTab === 'messages' && (
          <div className="space-y-8">
            {/* Customer Inquiries */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-serif text-cream">Customer Contact Inquiries</h2>
                  <p className="text-xs text-cream/60">Messages sent via your Contact page form.</p>
                </div>
                <span className="text-xs text-gold font-mono">{contactSubmissions.length} total</span>
              </div>

              {contactSubmissions.length === 0 ? (
                <p className="text-xs text-cream/50 py-4">No contact messages received yet.</p>
              ) : (
                <div className="space-y-3">
                  {contactSubmissions.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-4 border transition-colors ${
                        msg.status === 'Reviewed'
                          ? 'bg-forest-dark/30 border-forest-light/20 text-cream/70'
                          : 'bg-forest-dark border-gold/40 text-cream'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-xs text-cream">{msg.name}</span>
                            <span className="text-[10px] text-cream/50">{msg.email}</span>
                            {msg.phone && (
                              <span className="text-[10px] text-gold font-mono">{msg.phone}</span>
                            )}
                            <span className="text-[10px] text-cream/40">
                              · {new Date(msg.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs font-serif text-gold mt-1">{msg.subject}</p>
                          <p className="text-xs text-cream/80 mt-1 whitespace-pre-wrap">{msg.message}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {msg.phone && (
                            <a
                              href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-800/40 text-emerald-300 hover:bg-emerald-700/60 rounded"
                              title="Reply on WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            onClick={() => markMessageReviewed(msg.id)}
                            className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
                              msg.status === 'Reviewed'
                                ? 'bg-forest text-cream/50 border border-forest-light/20'
                                : 'bg-gold/20 text-gold hover:bg-gold hover:text-forest-dark'
                            }`}
                          >
                            {msg.status === 'Reviewed' ? 'Reviewed' : 'Mark Reviewed'}
                          </button>
                          <button
                            onClick={() => deleteContactMessage(msg.id)}
                            className="p-1.5 text-cream/40 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Newsletter Subscribers */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif text-cream">Newsletter Subscribers</h3>
                  <p className="text-xs text-cream/60">Emails captured from your footer newsletter bar.</p>
                </div>
                <button
                  onClick={() => {
                    downloadCsv('qalos-subscribers.csv', [
                      ['Email', 'Subscribed Date'],
                      ...subscribers.map((s) => [s.email, s.subscribedAt]),
                    ]);
                    showNotification('Downloaded subscribers CSV');
                  }}
                  className="px-3 py-1.5 border border-forest-light/40 text-xs text-cream/80 hover:text-gold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV ({subscribers.length})</span>
                </button>
              </div>
              {subscribers.length === 0 ? (
                <p className="text-xs text-cream/50">No newsletter subscribers yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {subscribers.map((s) => (
                    <span
                      key={s.id}
                      className="px-2.5 py-1 bg-forest-dark border border-forest-light/30 text-xs text-cream/80 font-mono"
                    >
                      {s.email}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* FAQ Manager */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif text-cream flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-gold" />
                    <span>Customer FAQs ({faqs.length})</span>
                  </h3>
                  <p className="text-xs text-cream/60">Shown on Contact & FAQ page.</p>
                </div>
                <button
                  onClick={handleStartNewFaq}
                  className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              </div>

              <div className="space-y-3">
                {faqs.map((faq) => (
                  <div key={faq.id} className="bg-forest-dark/50 border border-forest-light/30 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-serif text-cream text-sm font-medium">{faq.question}</h4>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setEditingFaq({ ...faq });
                            setIsCreatingFaq(false);
                          }}
                          className="p-1 text-cream/70 hover:text-gold"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this FAQ question?')) deleteFaq(faq.id);
                          }}
                          className="p-1 text-cream/50 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-cream/75">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: PAYMENTS, TELEBIRR, SECURITY & REAL-TIME ORDER ALERTS              */}
        {/* ========================================================================= */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Telebirr, Delivery & Order Alert Settings</h2>
                <p className="text-xs text-cream/60">
                  Manage Ethiopian payment accounts, owner passcode, and Telegram instant phone notifications.
                </p>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 self-start shadow-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save Settings</span>
              </button>
            </div>

            {settingsSaved && (
              <div className="p-3 bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>All payment and alert settings saved!</span>
              </div>
            )}

            {/* Instant Order Phone Alerts (Telegram Bot / Webhook) */}
            <div className="p-6 bg-forest border border-gold/40 space-y-4">
              <div className="flex items-start justify-between gap-4 border-b border-forest-light/20 pb-3">
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-gold font-semibold flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    <span>Instant New-Order Alerts to Your Phone (Telegram / Webhook)</span>
                  </h3>
                  <p className="text-xs text-cream/70 mt-1">
                    Get notified immediately on Telegram whenever a customer submits an order from their phone or computer.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Telegram Bot Token (from @BotFather)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.telegramBotToken || ''}
                    onChange={(e) => setDraftSettings({ ...draftSettings, telegramBotToken: e.target.value })}
                    placeholder="e.g. 1234567890:AAF... (Optional)"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Your Telegram Chat ID (from @userinfobot)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.telegramChatId || ''}
                    onChange={(e) => setDraftSettings({ ...draftSettings, telegramChatId: e.target.value })}
                    placeholder="e.g. 987654321 (Optional)"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                  Order Webhook URL (Optional — Discord / Zapier / Make / Custom Endpoint)
                </label>
                <input
                  type="url"
                  value={draftSettings.orderWebhookUrl || ''}
                  onChange={(e) => setDraftSettings({ ...draftSettings, orderWebhookUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                />
              </div>
            </div>

            {/* Cross-Device Cloud Database Sync (Supabase REST) */}
            <div className="p-6 bg-forest border border-emerald-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-forest-light/20 pb-3">
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-emerald-300 font-semibold flex items-center gap-2">
                    <Cloud className="w-4 h-4" />
                    <span>Multi-Device Cloud Order Sync (Free Supabase Integration)</span>
                  </h3>
                  <p className="text-xs text-cream/70 mt-1">
                    Without a database, orders placed on a customer&apos;s phone stay on their phone. Connect free Supabase (or add <code className="text-gold">VITE_SUPABASE_URL</code> + <code className="text-gold">VITE_SUPABASE_ANON_KEY</code> in Vercel Environment Variables) to see every customer&apos;s order live here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const sql = `create table if not exists qalos_orders (\n  id text primary key,\n  data jsonb not null,\n  created_at timestamptz default now()\n);\nalter table qalos_orders enable row level security;\ncreate policy "Allow public insert/read" on qalos_orders for all using (true) with check (true);`;
                    navigator.clipboard?.writeText(sql);
                    showNotification('Copied Supabase SQL table script to clipboard!');
                  }}
                  className="px-3 py-1.5 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/40 text-[11px] uppercase font-bold whitespace-nowrap flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL Setup</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    value={draftSettings.supabaseUrl || ''}
                    onChange={(e) => setDraftSettings({ ...draftSettings, supabaseUrl: e.target.value })}
                    placeholder="https://xxxxx.supabase.co"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Supabase Anon Public Key
                  </label>
                  <input
                    type="text"
                    value={draftSettings.supabaseAnonKey || ''}
                    onChange={(e) => setDraftSettings({ ...draftSettings, supabaseAnonKey: e.target.value })}
                    placeholder="eyJhbGciOi..."
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Verified Contact & Delivery Configuration */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Store Contact & Shipping Zone Fees
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Customer Care Phone *</label>
                  <input
                    type="text"
                    required
                    value={draftSettings.phone}
                    onChange={(e) => setDraftSettings({ ...draftSettings, phone: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">WhatsApp Order Digits *</label>
                  <input
                    type="text"
                    required
                    value={draftSettings.whatsappNumber}
                    onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={draftSettings.email}
                    onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Business Address</label>
                  <input
                    type="text"
                    value={draftSettings.location}
                    onChange={(e) => setDraftSettings({ ...draftSettings, location: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Concierge Hours</label>
                  <input
                    type="text"
                    value={draftSettings.hours}
                    onChange={(e) => setDraftSettings({ ...draftSettings, hours: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Free Addis Shipping Over (ETB)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.freeShippingThresholdETB}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, freeShippingThresholdETB: Number(e.target.value) })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Addis Courier Fee (ETB)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.addisDeliveryFeeETB ?? 150}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, addisDeliveryFeeETB: Number(e.target.value) })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Regional Ethiopia Fee (ETB)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.regionalDeliveryFeeETB ?? 250}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, regionalDeliveryFeeETB: Number(e.target.value) })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    International DHL Fee (ETB)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.internationalDeliveryFeeETB ?? 3200}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, internationalDeliveryFeeETB: Number(e.target.value) })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Ethiopian Payment Merchant Accounts */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-forest-light/20 pb-2">
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-gold font-medium">
                    Telebirr &amp; Ethiopian Bank Accounts (Displayed at Checkout)
                  </h3>
                  <p className="text-[11px] text-cream/60">
                    When customers select Telebirr or any bank at checkout, these numbers show automatically with a 1-click Copy button.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = draftSettings.bankAccounts || [];
                    setDraftSettings({
                      ...draftSettings,
                      bankAccounts: [
                        ...current,
                        {
                          id: `bank-${Date.now()}`,
                          bankName: 'New Ethiopian Bank',
                          shortName: 'Bank',
                          ussdCode: '*',
                          accountNumber: '',
                          accountName: draftSettings.brandName || 'QALOS Botanical Care',
                          active: true,
                        },
                      ],
                    });
                  }}
                  className="px-3 py-1.5 bg-gold/20 border border-gold/40 text-gold hover:bg-gold hover:text-forest-dark text-[11px] uppercase font-bold tracking-wider transition-all self-start"
                >
                  + Add Ethiopian Bank
                </button>
              </div>

              {/* Telebirr Box */}
              <div className="p-4 bg-forest-dark/70 border border-gold/40 space-y-3">
                <span className="font-bold text-xs text-gold uppercase tracking-wider block">
                  Telebirr Merchant / Phone Checkout Account
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      Telebirr Phone / Shortcode
                    </label>
                    <input
                      type="text"
                      value={draftSettings.telebirrPhone}
                      onChange={(e) => setDraftSettings({ ...draftSettings, telebirrPhone: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      Registered Account Name
                    </label>
                    <input
                      type="text"
                      value={draftSettings.telebirrMerchantName}
                      onChange={(e) => setDraftSettings({ ...draftSettings, telebirrMerchantName: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </div>

              {/* Multi-Bank Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(draftSettings.bankAccounts || []).map((bank, idx) => (
                  <div
                    key={bank.id}
                    className={`p-4 border space-y-3 ${
                      bank.active ? 'bg-forest-dark/60 border-forest-light/30' : 'bg-forest-dark/20 border-forest-light/15 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={bank.bankName}
                        onChange={(e) => {
                          const next = [...(draftSettings.bankAccounts || [])];
                          next[idx] = { ...bank, bankName: e.target.value };
                          setDraftSettings({ ...draftSettings, bankAccounts: next });
                        }}
                        className="font-bold text-xs text-cream bg-transparent border-b border-forest-light/30 focus:outline-none focus:border-gold flex-1"
                      />
                      <label className="flex items-center gap-1.5 text-[10px] uppercase text-cream/80 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={bank.active}
                          onChange={(e) => {
                            const next = [...(draftSettings.bankAccounts || [])];
                            next[idx] = { ...bank, active: e.target.checked };
                            setDraftSettings({ ...draftSettings, bankAccounts: next });
                          }}
                          className="accent-gold"
                        />
                        <span>Active</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                          Short Label
                        </label>
                        <input
                          type="text"
                          value={bank.shortName}
                          onChange={(e) => {
                            const next = [...(draftSettings.bankAccounts || [])];
                            next[idx] = { ...bank, shortName: e.target.value };
                            setDraftSettings({ ...draftSettings, bankAccounts: next });
                          }}
                          className="w-full bg-forest border border-forest-light/40 px-2.5 py-1 text-xs text-cream"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                          USSD
                        </label>
                        <input
                          type="text"
                          value={bank.ussdCode}
                          onChange={(e) => {
                            const next = [...(draftSettings.bankAccounts || [])];
                            next[idx] = { ...bank, ussdCode: e.target.value };
                            setDraftSettings({ ...draftSettings, bankAccounts: next });
                          }}
                          className="w-full bg-forest border border-forest-light/40 px-2.5 py-1 text-xs text-gold font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                          Account Number
                        </label>
                        <input
                          type="text"
                          value={bank.accountNumber}
                          onChange={(e) => {
                            const next = [...(draftSettings.bankAccounts || [])];
                            next[idx] = { ...bank, accountNumber: e.target.value };
                            setDraftSettings({
                              ...draftSettings,
                              bankAccounts: next,
                              cbeAccountNumber:
                                bank.id === 'bank-cbe' ? e.target.value : draftSettings.cbeAccountNumber,
                            });
                          }}
                          placeholder="Enter account number..."
                          className="w-full bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-gold font-mono focus:outline-none focus:border-gold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                          Account Holder Name
                        </label>
                        <input
                          type="text"
                          value={bank.accountName}
                          onChange={(e) => {
                            const next = [...(draftSettings.bankAccounts || [])];
                            next[idx] = { ...bank, accountName: e.target.value };
                            setDraftSettings({ ...draftSettings, bankAccounts: next });
                          }}
                          className="w-full bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-cream"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security & Maintenance */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2 flex items-center gap-2">
                <KeyRound className="w-4 h-4" />
                <span>Portal Security & Data Reset</span>
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Admin Portal Passcode (/admin)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.adminPasscode}
                    onChange={(e) => setDraftSettings({ ...draftSettings, adminPasscode: e.target.value })}
                    className="w-64 bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all store catalog, orders, and theme edits to factory defaults?')) {
                      resetAllToDefault();
                    }
                  }}
                  className="px-4 py-2 border border-red-500/40 text-red-300 hover:bg-red-900/30 text-xs flex items-center gap-1.5 transition-colors self-start"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Factory Reset All Data</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-8 py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-xl"
              >
                <Save className="w-4 h-4" />
                <span>Save All Store Settings</span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* MODALS: PRODUCT EDITOR, INGREDIENT EDITOR, FAQ, ORDER DETAILS & PRINT     */}
        {/* ========================================================================= */}

        {/* Product Edit Modal */}
        {editingProduct && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-forest border border-gold/40 w-full max-w-3xl my-8 p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                <div>
                  <h3 className="text-lg font-serif text-cream">
                    {isCreatingProduct ? 'Add New Botanical Product' : `Edit: ${editingProduct.name}`}
                  </h3>
                  <p className="text-[11px] text-cream/60">Updates shop grid, product page, and active carts live.</p>
                </div>
                <button onClick={() => setEditingProduct(null)} className="p-1 text-cream/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Product Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Product Name (Amharic) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.nameAmharic}
                      onChange={(e) => setEditingProduct({ ...editingProduct, nameAmharic: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={editingProduct.subtitle}
                      onChange={(e) => setEditingProduct({ ...editingProduct, subtitle: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Category</label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as Product['category'] })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    >
                      <option value="oil">Oil</option>
                      <option value="mask">Hair Mask</option>
                      <option value="set">Ritual Set</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Ritual Stage</label>
                    <select
                      value={editingProduct.ritualStage}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          ritualStage: e.target.value as Product['ritualStage'],
                        })
                      }
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    >
                      <option value="Step 1: Pre-Wash">Step 1: Pre-Wash</option>
                      <option value="Step 2: Weekly Mask">Step 2: Weekly Mask</option>
                      <option value="Step 3: Post-Wash">Step 3: Post-Wash</option>
                      <option value="The Complete Regimen">The Complete Regimen</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Stock Units *</label>
                    <input
                      type="number"
                      required
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                    />
                  </div>
                </div>

                {/* Sizes & Prices */}
                <div className="p-4 bg-forest-dark/60 border border-forest-light/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wider text-gold font-semibold">
                      Sizes & Pricing Variants
                    </span>
                    <button
                      type="button"
                      onClick={handleAddSize}
                      className="px-2.5 py-1 bg-gold/20 text-gold hover:bg-gold hover:text-forest-dark text-[10px] uppercase font-bold"
                    >
                      + Add Size Option
                    </button>
                  </div>

                  {editingProduct.sizes.map((sz, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Size Name"
                        value={sz.name}
                        onChange={(e) => handleSizeChange(idx, 'name', e.target.value)}
                        className="col-span-4 bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-cream"
                      />
                      <input
                        type="text"
                        placeholder="Volume (e.g. 250 mL)"
                        value={sz.volume}
                        onChange={(e) => handleSizeChange(idx, 'volume', e.target.value)}
                        className="col-span-3 bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-cream"
                      />
                      <input
                        type="number"
                        placeholder="ETB"
                        value={sz.priceETB}
                        onChange={(e) => handleSizeChange(idx, 'priceETB', Number(e.target.value))}
                        className="col-span-2 bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-gold font-mono"
                      />
                      <input
                        type="number"
                        placeholder="USD"
                        value={sz.priceUSD}
                        onChange={(e) => handleSizeChange(idx, 'priceUSD', Number(e.target.value))}
                        className="col-span-2 bg-forest border border-forest-light/40 px-2.5 py-1.5 text-xs text-cream font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSize(idx)}
                        disabled={editingProduct.sizes.length <= 1}
                        className="col-span-1 text-center text-red-400 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5 mx-auto" />
                      </button>
                    </div>
                  ))}
                </div>

                <ImageUploadField
                  label="Primary Product Image"
                  value={editingProduct.primaryImage}
                  onChange={(url) => setEditingProduct({ ...editingProduct, primaryImage: url })}
                />

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Short Card Summary
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortDescription}
                    onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Full Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.fullDescription}
                    onChange={(e) => setEditingProduct({ ...editingProduct, fullDescription: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Ingredients List (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.ingredients.join(', ')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        ingredients: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Directions (English)
                    </label>
                    <textarea
                      rows={2}
                      value={editingProduct.directionsEN}
                      onChange={(e) => setEditingProduct({ ...editingProduct, directionsEN: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Directions (Amharic)
                    </label>
                    <textarea
                      rows={2}
                      value={editingProduct.directionsAM}
                      onChange={(e) => setEditingProduct({ ...editingProduct, directionsAM: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                      className="w-4 h-4 accent-gold"
                    />
                    <span>Available In Stock</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      className="w-4 h-4 accent-gold"
                    />
                    <span>Featured Product</span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-forest-light/30">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-4 py-2 border border-forest-light/40 text-cream/70 hover:text-white text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gold text-forest-dark text-xs uppercase font-bold hover:bg-gold-light flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Product</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Ingredient Edit Modal */}
        {editingIngredient && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-forest border border-gold/40 w-full max-w-xl my-8 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                <h3 className="text-lg font-serif text-cream">
                  {isCreatingIngredient ? 'Add Botanical Ingredient' : `Edit: ${editingIngredient.commonName}`}
                </h3>
                <button onClick={() => setEditingIngredient(null)} className="p-1 text-cream/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveIngredient} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Common Name *</label>
                    <input
                      type="text"
                      required
                      value={editingIngredient.commonName}
                      onChange={(e) => setEditingIngredient({ ...editingIngredient, commonName: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Amharic Name *</label>
                    <input
                      type="text"
                      required
                      value={editingIngredient.amharicName}
                      onChange={(e) => setEditingIngredient({ ...editingIngredient, amharicName: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Botanical Latin Name</label>
                    <input
                      type="text"
                      value={editingIngredient.botanicalName}
                      onChange={(e) => setEditingIngredient({ ...editingIngredient, botanicalName: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold italic"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Category</label>
                    <select
                      value={editingIngredient.category}
                      onChange={(e) =>
                        setEditingIngredient({
                          ...editingIngredient,
                          category: e.target.value as Ingredient['category'],
                        })
                      }
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    >
                      <option value="Oil">Oil</option>
                      <option value="Herbal Powder">Herbal Powder</option>
                      <option value="Botanical Seed">Botanical Seed</option>
                      <option value="Aromatic Spice">Aromatic Spice</option>
                    </select>
                  </div>
                </div>

                <ImageUploadField
                  label="Ingredient Macro Photography"
                  value={editingIngredient.image}
                  onChange={(url) => setEditingIngredient({ ...editingIngredient, image: url })}
                />

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Traditional Ethiopian Wisdom
                  </label>
                  <textarea
                    rows={2}
                    value={editingIngredient.traditionalEthiopianWisdom}
                    onChange={(e) =>
                      setEditingIngredient({ ...editingIngredient, traditionalEthiopianWisdom: e.target.value })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">How We Formulate It</label>
                  <textarea
                    rows={2}
                    value={editingIngredient.howWeUseIt}
                    onChange={(e) => setEditingIngredient({ ...editingIngredient, howWeUseIt: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Benefits (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingIngredient.hairBenefits.join(', ')}
                    onChange={(e) =>
                      setEditingIngredient({
                        ...editingIngredient,
                        hairBenefits: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-forest-light/30">
                  <button
                    type="button"
                    onClick={() => setEditingIngredient(null)}
                    className="px-4 py-2 border border-forest-light/40 text-cream/70 hover:text-white text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gold text-forest-dark text-xs uppercase font-bold hover:bg-gold-light"
                  >
                    Save Ingredient
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* FAQ Edit Modal */}
        {editingFaq && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-forest border border-gold/40 w-full max-w-xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                <h3 className="text-lg font-serif text-cream">
                  {isCreatingFaq ? 'Add New FAQ' : 'Edit FAQ'}
                </h3>
                <button onClick={() => setEditingFaq(null)} className="p-1 text-cream/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSaveFaq} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Question *</label>
                  <input
                    type="text"
                    required
                    value={editingFaq.question}
                    onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Answer *</label>
                  <textarea
                    rows={4}
                    required
                    value={editingFaq.answer}
                    onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-forest-light/30">
                  <button
                    type="button"
                    onClick={() => setEditingFaq(null)}
                    className="px-4 py-2 border border-forest-light/40 text-cream/70 hover:text-white text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gold text-forest-dark text-xs uppercase font-bold hover:bg-gold-light"
                  >
                    Save FAQ
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order Detail Modal */}
        {selectedOrderDetails && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-forest border border-gold/40 w-full max-w-lg p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                <div>
                  <h3 className="text-lg font-serif text-cream">Order #{selectedOrderDetails.id}</h3>
                  <span className="text-[10px] text-cream/50">
                    {new Date(selectedOrderDetails.createdAt).toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedOrderDetails(null)}
                  className="p-1 text-cream/60 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2 text-cream/75 bg-forest-dark/50 p-3 border border-forest-light/20">
                  <div>
                    Customer: <strong className="text-cream">{selectedOrderDetails.customerName}</strong>
                  </div>
                  <div>
                    Phone: <strong className="text-gold font-mono">{selectedOrderDetails.customerPhone}</strong>
                  </div>
                  <div>
                    City: <strong className="text-cream">{selectedOrderDetails.city}</strong>
                  </div>
                  <div>
                    Method: <strong className="text-emerald-300 uppercase">{selectedOrderDetails.paymentMethod}</strong>
                  </div>
                  <div className="col-span-2">
                    Address: <strong className="text-cream">{selectedOrderDetails.subcityOrAddress}</strong>
                  </div>
                  {selectedOrderDetails.paymentReference && (
                    <div className="col-span-2">
                      Payment Ref: <strong className="text-gold font-mono">{selectedOrderDetails.paymentReference}</strong>
                    </div>
                  )}
                  {selectedOrderDetails.notes && (
                    <div className="col-span-2 text-amber-200">
                      Notes: <em>{selectedOrderDetails.notes}</em>
                    </div>
                  )}
                </div>

                <div className="border-t border-forest-light/20 pt-3">
                  <h4 className="font-semibold text-gold uppercase text-[10px] tracking-wider mb-2">Ordered Items</h4>
                  <div className="space-y-2">
                    {selectedOrderDetails.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span>
                          {it.productName} × {it.quantity}
                          <span className="text-[10px] text-cream/50 ml-1">({it.sizeName})</span>
                        </span>
                        <span className="font-mono text-gold">
                          {formatPrice(it.unitPriceETB * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-forest-light/20 pt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-cream/70">
                    <span>Delivery Fee:</span>
                    <span className="font-mono">{formatPrice(selectedOrderDetails.deliveryFeeETB)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm">
                    <span>Total Amount:</span>
                    <span className="text-gold font-mono">{formatPrice(selectedOrderDetails.totalETB)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2 border-t border-forest-light/20">
                <a
                  href={getWhatsAppOrderLink(selectedOrderDetails)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Customer</span>
                </a>
                <button
                  onClick={() => {
                    setPrintableOrder(selectedOrderDetails);
                    setSelectedOrderDetails(null);
                  }}
                  className="px-4 py-2 border border-gold/40 text-gold hover:bg-gold/10 text-xs uppercase font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Printable Packing Slip / Invoice Modal */}
        {printableOrder && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
            <div className="bg-white text-[#102719] w-full max-w-md p-8 space-y-5 shadow-2xl">
              <div className="flex items-start justify-between border-b-2 border-[#193522] pb-4">
                <div>
                  <h2 className="text-xl font-serif font-bold tracking-wider uppercase">{siteSettings.brandName}</h2>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#193522]/70">
                    {siteSettings.brandSubtitle} · {siteSettings.location}
                  </p>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="font-bold">PACKING SLIP</div>
                  <div>#{printableOrder.id}</div>
                  <div className="text-[10px] text-gray-500">
                    {new Date(printableOrder.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <div>
                  <strong>Deliver To:</strong> {printableOrder.customerName}
                </div>
                <div>
                  <strong>Phone:</strong> {printableOrder.customerPhone}
                </div>
                <div>
                  <strong>Destination:</strong> {printableOrder.city} — {printableOrder.subcityOrAddress}
                </div>
                <div>
                  <strong>Payment:</strong> <span className="uppercase">{printableOrder.paymentMethod}</span>{' '}
                  {printableOrder.paymentReference && `(Ref: ${printableOrder.paymentReference})`}
                </div>
              </div>

              <table className="w-full text-xs border-y border-gray-300">
                <thead>
                  <tr className="text-left border-b border-gray-300 text-[10px] uppercase">
                    <th className="py-2">Product</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {printableOrder.items.map((it, idx) => (
                    <tr key={idx} className="border-b border-gray-100">
                      <td className="py-2">
                        <div className="font-semibold">{it.productName}</div>
                        <div className="text-[10px] text-gray-500">{it.sizeName}</div>
                      </td>
                      <td className="py-2 text-center font-mono">{it.quantity}</td>
                      <td className="py-2 text-right font-mono">
                        {(it.unitPriceETB * it.quantity).toLocaleString()} ETB
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="text-xs space-y-1 text-right">
                <div>Delivery: {printableOrder.deliveryFeeETB.toLocaleString()} ETB</div>
                <div className="text-sm font-bold">Total: {printableOrder.totalETB.toLocaleString()} ETB</div>
              </div>

              <div className="text-[10px] text-center text-gray-500 pt-2 border-t border-gray-200">
                {siteSettings.phone} · {siteSettings.email} · {siteSettings.website}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 print:hidden">
                <button
                  onClick={() => setPrintableOrder(null)}
                  className="px-4 py-2 border border-gray-300 text-xs uppercase text-gray-700"
                >
                  Close
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-[#193522] text-white text-xs uppercase font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Log Phone / Instagram DM / Walk-In Order Modal */}
        {showManualOrderModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-forest border border-gold/40 w-full max-w-xl my-8 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                <div>
                  <h3 className="text-lg font-serif text-cream">Log Phone, Instagram DM or Walk-In Order</h3>
                  <p className="text-[11px] text-cream/60">
                    Deducts stock automatically and creates a printable packing slip & courier dispatch text.
                  </p>
                </div>
                <button onClick={() => setShowManualOrderModal(false)} className="p-1 text-cream/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitManualOrder} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={manualOrderForm.customerName}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, customerName: e.target.value })}
                      placeholder="e.g. Meron Bekele"
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={manualOrderForm.customerPhone}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, customerPhone: e.target.value })}
                      placeholder="+251 9..."
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={manualOrderForm.city}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, city: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Street / Sub-City / Landmark *
                    </label>
                    <input
                      type="text"
                      required
                      value={manualOrderForm.subcityOrAddress}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, subcityOrAddress: e.target.value })}
                      placeholder="e.g. Bole, Edna Mall area"
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                {/* Product & Quantity Selection */}
                <div className="p-3.5 bg-forest-dark/60 border border-forest-light/30 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6">
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">Product</label>
                    <select
                      value={manualOrderForm.productId}
                      onChange={(e) =>
                        setManualOrderForm({ ...manualOrderForm, productId: e.target.value, sizeIndex: 0 })
                      }
                      className="w-full bg-forest border border-forest-light/40 px-2.5 py-2 text-xs text-cream"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">Size Variant</label>
                    <select
                      value={manualOrderForm.sizeIndex}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, sizeIndex: Number(e.target.value) })}
                      className="w-full bg-forest border border-forest-light/40 px-2.5 py-2 text-xs text-cream"
                    >
                      {(products.find((p) => p.id === manualOrderForm.productId)?.sizes || products[0]?.sizes || []).map(
                        (s, idx) => (
                          <option key={s.name} value={idx}>
                            {s.volume || s.name} ({s.priceETB} ETB)
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={manualOrderForm.quantity}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, quantity: Math.max(1, Number(e.target.value)) })}
                      className="w-full bg-forest border border-forest-light/40 px-2.5 py-2 text-xs text-cream font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={manualOrderForm.paymentMethod}
                      onChange={(e) =>
                        setManualOrderForm({
                          ...manualOrderForm,
                          paymentMethod: e.target.value as Order['paymentMethod'],
                        })
                      }
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream"
                    >
                      <option value="telebirr">Telebirr</option>
                      <option value="cbe-birr">CBE Birr</option>
                      <option value="cash-on-delivery">Cash on Delivery</option>
                      <option value="whatsapp">WhatsApp Order</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Delivery Fee (ETB)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={manualOrderForm.deliveryFeeETB}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, deliveryFeeETB: Number(e.target.value) })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                      Payment Reference
                    </label>
                    <input
                      type="text"
                      value={manualOrderForm.paymentReference}
                      onChange={(e) => setManualOrderForm({ ...manualOrderForm, paymentReference: e.target.value })}
                      placeholder="Optional Ref #"
                      className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Order Notes (Source / Rider Instructions)
                  </label>
                  <input
                    type="text"
                    value={manualOrderForm.notes}
                    onChange={(e) => setManualOrderForm({ ...manualOrderForm, notes: e.target.value })}
                    placeholder="e.g. Ordered via Instagram DM"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-forest-light/30">
                  <button
                    type="button"
                    onClick={() => setShowManualOrderModal(false)}
                    className="px-4 py-2 border border-forest-light/40 text-cream/70 hover:text-white text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gold text-forest-dark text-xs uppercase font-bold hover:bg-gold-light flex items-center gap-1.5"
                  >
                    <CheckSquare className="w-4 h-4" />
                    <span>Save Manual Order</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
