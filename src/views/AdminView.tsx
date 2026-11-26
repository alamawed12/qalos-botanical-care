import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, Order, Ingredient, FaqItem, SiteSettings } from '../types';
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
  Clock,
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
  Check,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const {
    products,
    ingredients,
    faqs,
    siteSettings,
    orders,
    contactSubmissions,
    subscribers,
    updateProduct,
    addProduct,
    deleteProduct,
    updateIngredient,
    addIngredient,
    deleteIngredient,
    updateFaq,
    addFaq,
    deleteFaq,
    updateSiteSettings,
    resetAllToDefault,
    updateOrderStatus,
    deleteOrder,
    markMessageReviewed,
    deleteContactMessage,
    formatPrice,
    showNotification,
  } = useStore();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  type AdminTab = 'appearance' | 'products' | 'ingredients' | 'faqs' | 'orders' | 'settings';
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  // Products state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  // Orders state
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  // Ingredients state
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isCreatingIngredient, setIsCreatingIngredient] = useState(false);
  const [ingredientSearch, setIngredientSearch] = useState('');

  // FAQs state
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isCreatingFaq, setIsCreatingFaq] = useState(false);

  // Site Settings draft state
  const [draftSettings, setDraftSettings] = useState<SiteSettings>({ ...siteSettings });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === 'qalos2026' || passcode === 'admin') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid passcode. Default is "qalos2026" or click Demo Access.');
    }
  };

  const handleDemoAccess = () => {
    setIsAuthenticated(true);
    setAuthError('');
  };

  // Metrics
  const totalRevenueETB = orders.reduce((sum, o) => (o.status !== 'Cancelled' ? sum + o.totalETB : sum), 0);
  const totalOrdersCount = orders.length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const unreadMessagesCount = contactSubmissions.filter((m) => m.status !== 'Reviewed').length;

  // Filtered lists
  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.nameAmharic.toLowerCase().includes(q);
  });

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'all') return true;
    return o.status.toLowerCase() === orderFilter.toLowerCase();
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
    if (isCreatingProduct) {
      addProduct(editingProduct);
      showNotification(`Added new product: ${editingProduct.name}`);
    } else {
      updateProduct(editingProduct);
      showNotification(`Saved changes to ${editingProduct.name}`);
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
      ritualStage: 'Step 1: Botanical Ritual',
      tagline: 'Pure botanical care.',
      shortDescription: '',
      fullDescription: '',
      primaryImage: '/images/before-wash-oil-botanical.jpg',
      galleryImages: ['/images/before-wash-oil-botanical.jpg'],
      sizes: [{ name: 'Standard Size', volume: '100 mL', priceETB: 1200, priceUSD: 23 }],
      priceETB: 1200,
      priceUSD: 23,
      stock: 25,
      inStock: true,
      featured: false,
      rating: 5.0,
      reviewCount: 1,
      ingredients: ['Natural Botanical Infusion'],
      directionsEN: 'Apply to hair and scalp as needed.',
      directionsAM: 'እንደ አስፈላጊነቱ በፀጉር እና ጭንቅላት ላይ ይቀቡ።',
      caution: 'For external use only. Patch test before use.',
      packagingDetails: 'Bottled in Ethiopia.'
    };
    setEditingProduct(newTemplate);
    setIsCreatingProduct(true);
  };

  // Ingredient CRUD
  const handleSaveIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIngredient) return;
    if (isCreatingIngredient) {
      addIngredient(editingIngredient);
      showNotification(`Added ingredient: ${editingIngredient.commonName}`);
    } else {
      updateIngredient(editingIngredient);
      showNotification(`Updated ingredient: ${editingIngredient.commonName}`);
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
      showNotification('Added new FAQ item');
    } else {
      updateFaq(editingFaq);
      showNotification('Updated FAQ item');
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

  // Settings Save
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(draftSettings);
    setSettingsSaved(true);
    showNotification('Site appearance and business settings saved successfully');
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-forest-dark min-h-[85vh] flex items-center justify-center p-4 text-cream">
        <div className="w-full max-w-md bg-forest p-8 border border-gold/40 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-gold/15 flex items-center justify-center text-gold">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif text-cream">QALOS Business Portal</h1>
            <p className="text-xs text-cream/70">
              Admin dashboard to edit the entire website: products, prices, images, hero, and orders.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                Admin Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode (default: qalos2026)"
                className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
              />
            </div>

            {authError && <p className="text-xs text-red-400">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light transition-all"
            >
              Sign In to Dashboard
            </button>

            <button
              type="button"
              onClick={handleDemoAccess}
              className="w-full py-2 border border-gold/40 text-gold hover:bg-gold/10 text-[11px] uppercase tracking-widest font-medium transition-all"
            >
              Quick Demo Access (One-Click)
            </button>
          </form>

          <p className="text-[10px] text-cream/50 text-center">
            Default manager code: <code className="text-gold">qalos2026</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Top Admin Header */}
      <div className="bg-[#0b1b11] border-b border-forest-light/30 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center text-gold">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-serif text-cream">QALOS Botanical Care Management</h1>
              <span className="text-[10px] text-gold uppercase tracking-wider">
                Full-Website Master CMS · Live Real-Time Control
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (window.confirm('Reset all catalog, hero copy, and settings to original defaults?')) {
                  resetAllToDefault();
                  setDraftSettings({ ...siteSettings });
                  showNotification('Store reset to defaults');
                }
              }}
              className="px-3 py-1.5 border border-forest-light/50 text-cream/70 hover:text-white text-xs flex items-center gap-1.5 transition-colors"
              title="Reset catalog, hero, and orders to default demo data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="px-3 py-1.5 bg-forest-surface text-gold border border-gold/30 hover:bg-gold hover:text-forest-dark text-xs uppercase tracking-wider font-semibold transition-all"
            >
              Exit Portal
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
            <div className="flex items-center justify-between text-cream/60 text-xs">
              <span>Total Revenue</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-serif font-bold text-gold">
              {formatPrice(totalRevenueETB)}
            </p>
            <p className="text-[10px] text-cream/50">From processed Ethiopian orders</p>
          </div>

          <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
            <div className="flex items-center justify-between text-cream/60 text-xs">
              <span>Orders Placed</span>
              <ShoppingBag className="w-4 h-4 text-gold" />
            </div>
            <p className="text-2xl font-serif font-bold text-cream">
              {totalOrdersCount} Orders
            </p>
            <p className="text-[10px] text-cream/50">Online & WhatsApp checkout requests</p>
          </div>

          <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
            <div className="flex items-center justify-between text-cream/60 text-xs">
              <span>Catalog SKUs</span>
              <Package className="w-4 h-4 text-gold" />
            </div>
            <p className="text-2xl font-serif font-bold text-cream">
              {products.length} Products
            </p>
            <p className="text-[10px] text-cream/50">Editable prices, photos & copy</p>
          </div>

          <div className="p-5 bg-forest border border-forest-light/30 space-y-1">
            <div className="flex items-center justify-between text-cream/60 text-xs">
              <span>Inquiries & Subscribers</span>
              <Users className="w-4 h-4 text-gold" />
            </div>
            <p className="text-2xl font-serif font-bold text-cream">
              {subscribers.length} subs · {unreadMessagesCount} unread
            </p>
            <p className="text-[10px] text-cream/50">Customer concierge messages</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-forest-light/30 text-xs uppercase tracking-wider font-semibold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'appearance'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Homepage & Design</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'products'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Product Catalog ({products.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('ingredients')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'ingredients'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Ingredients Encyclopedia ({ingredients.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('faqs')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'faqs'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQs ({faqs.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders & Inquiries ({orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-3 border-b-2 whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'border-gold text-gold bg-forest/40'
                : 'border-transparent text-cream/70 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Telebirr & Business Info</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: HOMEPAGE & DESIGN EDITOR                                            */}
        {/* ========================================================================= */}
        {activeTab === 'appearance' && (
          <form onSubmit={handleSaveSettings} className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-serif text-cream">Homepage & Live Theme Editor</h2>
                <p className="text-xs text-cream/60">
                  Update headlines, descriptions, call-to-actions, and background photography without touching code.
                </p>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save All Site Changes</span>
              </button>
            </div>

            {settingsSaved && (
              <div className="p-3 bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Changes saved! Your website has been updated live.</span>
              </div>
            )}

            {/* Brand Logo & Title */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Brand Identity & Logo
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Amharic Script</label>
                  <input
                    type="text"
                    value={draftSettings.brandAmharic}
                    onChange={(e) => setDraftSettings({ ...draftSettings, brandAmharic: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Custom Logo Image (Optional - overrides botanical leaf emblem if provided)"
                value={draftSettings.customLogoUrl || ''}
                onChange={(url) => setDraftSettings({ ...draftSettings, customLogoUrl: url })}
                allowClear
                helperText="Upload PNG or SVG logo with transparent background"
              />
            </div>

            {/* Hero Section */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Full-Width Hero Section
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

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Hero Script Quote (Right Side)</label>
                <input
                  type="text"
                  value={draftSettings.heroItalicQuote}
                  onChange={(e) => setDraftSettings({ ...draftSettings, heroItalicQuote: e.target.value })}
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              {/* Hero Images */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <ImageUploadField
                  label="Hero Background Photography"
                  value={draftSettings.heroBackgroundImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroBackgroundImage: url })}
                  helperText="Cinematic botanical foliage background image"
                />
                <ImageUploadField
                  label="Hero Staged Product Bottle Photo (Before-Wash Oil)"
                  value={draftSettings.heroProduct1Image}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroProduct1Image: url })}
                  helperText="Primary product bottle displayed in hero right side"
                />
              </div>

              <div className="pt-2">
                <ImageUploadField
                  label="Hero Staged Mask Product Photo (Herbal Mask)"
                  value={draftSettings.heroProduct2Image}
                  onChange={(url) => setDraftSettings({ ...draftSettings, heroProduct2Image: url })}
                  helperText="Secondary product jar/pouch displayed alongside bottle"
                />
              </div>
            </div>

            {/* Product Showcase Section */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Product Showcase Section (Immediately below hero)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Showcase Product 1</label>
                  <select
                    value={draftSettings.showcaseProduct1Id}
                    onChange={(e) => setDraftSettings({ ...draftSettings, showcaseProduct1Id: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.nameAmharic})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Showcase Product 2</label>
                  <select
                    value={draftSettings.showcaseProduct2Id}
                    onChange={(e) => setDraftSettings({ ...draftSettings, showcaseProduct2Id: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.nameAmharic})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Editorial About Section */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Editorial Brand Story Section
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Section Label</label>
                  <input
                    type="text"
                    value={draftSettings.aboutEyebrow}
                    onChange={(e) => setDraftSettings({ ...draftSettings, aboutEyebrow: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Headline</label>
                  <input
                    type="text"
                    value={draftSettings.aboutTitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, aboutTitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Brand Description</label>
                <textarea
                  rows={3}
                  value={draftSettings.aboutDescription}
                  onChange={(e) => setDraftSettings({ ...draftSettings, aboutDescription: e.target.value })}
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploadField
                  label="Botanical Bowl Photography (Left)"
                  value={draftSettings.aboutBotanicalImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, aboutBotanicalImage: url })}
                  helperText="Wooden bowl with black seeds & hibiscus"
                />
                <ImageUploadField
                  label="Editorial Lifestyle Model Photo (Right)"
                  value={draftSettings.aboutModelImage}
                  onChange={(url) => setDraftSettings({ ...draftSettings, aboutModelImage: url })}
                  helperText="Editorial portrait of model with healthy hair"
                />
              </div>
            </div>

            {/* Newsletter Section */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Newsletter & Social Bar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Newsletter Title</label>
                  <input
                    type="text"
                    value={draftSettings.newsletterTitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, newsletterTitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={draftSettings.newsletterSubtitle}
                    onChange={(e) => setDraftSettings({ ...draftSettings, newsletterSubtitle: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={draftSettings.socialInstagram}
                    onChange={(e) => setDraftSettings({ ...draftSettings, socialInstagram: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">TikTok URL</label>
                  <input
                    type="text"
                    value={draftSettings.socialTikTok}
                    onChange={(e) => setDraftSettings({ ...draftSettings, socialTikTok: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">YouTube URL</label>
                  <input
                    type="text"
                    value={draftSettings.socialYouTube}
                    onChange={(e) => setDraftSettings({ ...draftSettings, socialYouTube: e.target.value })}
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
                <span>Save All Site Changes</span>
              </button>
            </div>
          </form>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PRODUCTS & PRICING                                                 */}
        {/* ========================================================================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Product Catalog & Pricing</h2>
                <p className="text-xs text-cream/60">
                  Update product titles, Amharic labels, ETB/USD prices, stock quantities, and photography.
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
                    <th className="p-4">Image</th>
                    <th className="p-4">Product Name</th>
                    <th className="p-4">Category & Stage</th>
                    <th className="p-4">Price (ETB)</th>
                    <th className="p-4">Price (USD)</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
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
                        <span className="capitalize text-cream/80">{p.category}</span>
                        <div className="text-[10px] text-cream/50">{p.ritualStage}</div>
                      </td>
                      <td className="p-4 font-mono font-bold text-gold">
                        {p.priceETB.toLocaleString()} ETB
                      </td>
                      <td className="p-4 font-mono text-cream/70">
                        ${p.priceUSD}
                      </td>
                      <td className="p-4">
                        <span
                          className={`font-mono font-semibold ${
                            p.stock <= 5 ? 'text-red-400' : p.stock <= 15 ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {p.stock} units
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-sm ${
                            p.inStock
                              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40'
                              : 'bg-red-900/60 text-red-300 border border-red-500/40'
                          }`}
                        >
                          {p.inStock ? 'In Stock' : 'Sold Out'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingProduct({ ...p });
                              setIsCreatingProduct(false);
                            }}
                            className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete "${p.name}" from catalog?`)) {
                                deleteProduct(p.id);
                                showNotification(`Deleted product: ${p.name}`);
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

            {/* Product Edit Modal */}
            {editingProduct && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-forest border border-gold/40 w-full max-w-3xl my-8 p-6 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-forest-light/30 pb-4">
                    <div>
                      <h3 className="text-lg font-serif text-cream">
                        {isCreatingProduct ? 'Add New Product' : `Edit Product: ${editingProduct.name}`}
                      </h3>
                      <p className="text-[11px] text-cream/60">
                        Changes update the website shop, details pages, and cart immediately.
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingProduct(null)}
                      className="p-1 text-cream/60 hover:text-white"
                    >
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

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          value={editingProduct.subtitle}
                          onChange={(e) => setEditingProduct({ ...editingProduct, subtitle: e.target.value })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Price in ETB *
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.priceETB}
                          onChange={(e) => setEditingProduct({ ...editingProduct, priceETB: Number(e.target.value) })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Price in USD *
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.priceUSD}
                          onChange={(e) => setEditingProduct({ ...editingProduct, priceUSD: Number(e.target.value) })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Inventory Stock
                        </label>
                        <input
                          type="number"
                          required
                          value={editingProduct.stock}
                          onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Category
                        </label>
                        <select
                          value={editingProduct.category}
                          onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as any })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                        >
                          <option value="oil">Oil</option>
                          <option value="mask">Hair Mask</option>
                          <option value="set">Ritual Set</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Ritual Stage
                        </label>
                        <input
                          type="text"
                          value={editingProduct.ritualStage}
                          onChange={(e) => setEditingProduct({ ...editingProduct, ritualStage: e.target.value })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                        />
                      </div>
                    </div>

                    {/* Image Upload Component */}
                    <div className="pt-2">
                      <ImageUploadField
                        label="Product Photography (Upload new photo or pick from Brand Library)"
                        value={editingProduct.primaryImage}
                        onChange={(url) => setEditingProduct({ ...editingProduct, primaryImage: url })}
                        helperText="Used on shop grid, hero showcase, and product details page"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                        Short Description (Card Summary)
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                          Directions for Use (English)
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
                          Directions for Use (Amharic)
                        </label>
                        <textarea
                          rows={2}
                          value={editingProduct.directionsAM}
                          onChange={(e) => setEditingProduct({ ...editingProduct, directionsAM: e.target.value })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={editingProduct.inStock}
                          onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                          className="w-4 h-4 accent-gold"
                        />
                        <span>Product is In Stock</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={editingProduct.featured}
                          onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                          className="w-4 h-4 accent-gold"
                        />
                        <span>Feature on Homepage</span>
                      </label>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-forest-light/30">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 border border-forest-light/40 text-cream/70 hover:text-white text-xs uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Product</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: INGREDIENTS ENCYCLOPEDIA                                           */}
        {/* ========================================================================= */}
        {activeTab === 'ingredients' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Botanical Ingredients Encyclopedia</h2>
                <p className="text-xs text-cream/60">
                  Manage botanical elements, botanical descriptions, benefits, and macro photography.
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
                <div key={ing.id} className="bg-forest border border-forest-light/30 p-4 space-y-3 relative group">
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
                          showNotification(`Deleted ingredient: ${ing.commonName}`);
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
                          onChange={(e) => setEditingIngredient({ ...editingIngredient, category: e.target.value as any })}
                          className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                        >
                          <option value="Oil">Carrier Oil</option>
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
                      helperText="Macro photo of the botanical ingredient"
                    />

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Traditional Ethiopian Wisdom</label>
                      <textarea
                        rows={2}
                        value={editingIngredient.traditionalEthiopianWisdom}
                        onChange={(e) => setEditingIngredient({ ...editingIngredient, traditionalEthiopianWisdom: e.target.value })}
                        className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">How QALOS Formulates It</label>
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
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: FAQS                                                               */}
        {/* ========================================================================= */}
        {activeTab === 'faqs' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Frequently Asked Questions</h2>
                <p className="text-xs text-cream/60">
                  Update customer care questions and answers displayed on the FAQ and Contact pages.
                </p>
              </div>

              <button
                onClick={handleStartNewFaq}
                className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light flex items-center gap-1.5 transition-all self-start"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <div key={faq.id} className="bg-forest border border-forest-light/30 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="font-serif text-cream text-sm font-medium">{faq.question}</h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setEditingFaq({ ...faq });
                          setIsCreatingFaq(false);
                        }}
                        className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors"
                        title="Edit FAQ"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this FAQ question?')) {
                            deleteFaq(faq.id);
                            showNotification('Deleted FAQ item');
                          }
                        }}
                        className="p-1.5 hover:bg-red-900/30 text-cream/60 hover:text-red-400 transition-colors"
                        title="Delete FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-cream/80 bg-forest-dark/40 p-3 rounded">{faq.answer}</p>
                </div>
              ))}
            </div>

            {/* FAQ Edit Modal */}
            {editingFaq && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                <div className="bg-forest border border-gold/40 w-full max-w-xl p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                    <h3 className="text-lg font-serif text-cream">
                      {isCreatingFaq ? 'Add New Question' : 'Edit Question'}
                    </h3>
                    <button onClick={() => setEditingFaq(null)} className="p-1 text-cream/60 hover:text-white">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveFaq} className="space-y-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Question (English) *</label>
                      <input
                        type="text"
                        required
                        value={editingFaq.question}
                        onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                        className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">Answer (English) *</label>
                      <textarea
                        rows={3}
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
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: ORDERS & CUSTOMER MESSAGES                                         */}
        {/* ========================================================================= */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-cream">Orders & Fulfillment</h2>
                <p className="text-xs text-cream/60">
                  Track online checkouts, Telebirr confirmations, and WhatsApp ordering requests.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderFilter(status)}
                    className={`px-3 py-1 text-xs uppercase tracking-wider capitalize transition-all ${
                      orderFilter === status
                        ? 'bg-gold text-forest-dark font-bold'
                        : 'border border-forest-light/40 text-cream/70 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-forest border border-forest-light/30 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-forest-light/30 text-cream/60 uppercase tracking-wider text-[10px]">
                    <th className="p-4">Order ID & Date</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Delivery & Destination</th>
                    <th className="p-4">Payment Method</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total (ETB)</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-light/20">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-cream/50">
                        No orders found in this filter category.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-forest-light/10 transition-colors">
                        <td className="p-4 font-mono">
                          <div className="font-bold text-cream">{ord.orderNumber}</div>
                          <div className="text-[10px] text-cream/50">
                            {new Date(ord.createdAt).toLocaleDateString()} {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-cream">{ord.customerName}</div>
                          <div className="text-gold font-mono">{ord.customerPhone}</div>
                          <div className="text-[10px] text-cream/60">{ord.customerEmail}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-cream/90">{ord.city}</div>
                          <div className="text-[10px] text-cream/50 truncate max-w-[140px]">{ord.subcityOrAddress}</div>
                        </td>
                        <td className="p-4">
                          <span className="uppercase font-mono text-[11px] text-emerald-400 font-medium">
                            {ord.paymentMethod}
                          </span>
                          {ord.paymentReference && (
                            <div className="text-[10px] text-cream/50 font-mono">Ref: {ord.paymentReference}</div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="text-cream font-medium">
                            {ord.items.reduce((s, it) => s + it.quantity, 0)} items
                          </div>
                          <div className="text-[10px] text-cream/50 truncate max-w-[150px]">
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
                            className="bg-forest-dark border border-forest-light/40 px-2 py-1 text-[11px] text-cream focus:outline-none focus:border-gold uppercase"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={`https://wa.me/${ord.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Hello ${ord.customerName}, this is QALOS Botanical Care regarding your order ${ord.orderNumber}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-800/40 text-emerald-300 hover:bg-emerald-700/60 transition-colors rounded"
                              title="Chat on WhatsApp with Customer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                            <button
                              onClick={() => setSelectedOrderDetails(ord)}
                              className="p-1.5 hover:bg-forest-light/30 text-cream/80 hover:text-gold transition-colors"
                              title="View Order Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete order record ${ord.orderNumber}?`)) {
                                  deleteOrder(ord.id);
                                  showNotification(`Deleted order ${ord.orderNumber}`);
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
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Customer Inquiries Table */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-serif text-cream">Customer Contact Submissions</h3>
                  <p className="text-xs text-cream/60">Messages submitted through the contact page form.</p>
                </div>
                <span className="text-xs text-gold">{contactSubmissions.length} messages total</span>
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
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-cream">{msg.name}</span>
                            <span className="text-[10px] text-cream/50">{msg.email}</span>
                            <span className="text-[10px] text-gold font-mono">{msg.phone}</span>
                          </div>
                          <p className="text-xs font-serif text-gold mt-1">{msg.subject}</p>
                          <p className="text-xs text-cream/80 mt-1 whitespace-pre-wrap">{msg.message}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {msg.status !== 'Reviewed' && (
                            <button
                              onClick={() => markMessageReviewed(msg.id)}
                              className="px-2.5 py-1 bg-gold/20 text-gold hover:bg-gold hover:text-forest-dark text-[10px] uppercase font-bold tracking-wider transition-all"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          <button
                            onClick={() => deleteContactMessage(msg.id)}
                            className="p-1 text-cream/40 hover:text-red-400 transition-colors"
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
                  <h3 className="text-base font-serif text-cream">Newsletter Subscriber Emails</h3>
                  <p className="text-xs text-cream/60">Subscribers who opted in via the homepage newsletter bar.</p>
                </div>
                <button
                  onClick={() => {
                    const csv = subscribers.map((s) => `${s.email},${s.subscribedAt}`).join('\n');
                    navigator.clipboard.writeText(csv);
                    showNotification('Copied subscriber list to clipboard');
                  }}
                  className="px-3 py-1.5 border border-forest-light/40 text-xs text-cream/80 hover:text-white"
                >
                  Copy CSV ({subscribers.length})
                </button>
              </div>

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
            </div>

            {/* Order Detail Modal */}
            {selectedOrderDetails && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                <div className="bg-forest border border-gold/40 w-full max-w-lg p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-forest-light/30 pb-3">
                    <h3 className="text-lg font-serif text-cream">
                      Order #{selectedOrderDetails.orderNumber}
                    </h3>
                    <button
                      onClick={() => setSelectedOrderDetails(null)}
                      className="p-1 text-cream/60 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2 text-cream/70">
                      <div>Customer: <strong className="text-cream">{selectedOrderDetails.customerName}</strong></div>
                      <div>Phone: <strong className="text-gold font-mono">{selectedOrderDetails.customerPhone}</strong></div>
                      <div>Email: <strong className="text-cream">{selectedOrderDetails.customerEmail}</strong></div>
                      <div>City / Destination: <strong className="text-cream">{selectedOrderDetails.city}</strong></div>
                      <div className="col-span-2">Address: <strong className="text-cream">{selectedOrderDetails.subcityOrAddress}</strong></div>
                    </div>

                    <div className="border-t border-forest-light/20 pt-3">
                      <h4 className="font-semibold text-gold uppercase text-[10px] tracking-wider mb-2">Order Items</h4>
                      <div className="space-y-2">
                        {selectedOrderDetails.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span>
                              {it.productName} × {it.quantity}
                              <span className="text-[10px] text-cream/50 ml-1">({it.sizeName})</span>
                            </span>
                            <span className="font-mono text-gold">{formatPrice(it.unitPriceETB * it.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-forest-light/20 pt-3 flex justify-between font-bold text-sm">
                      <span>Total Paid:</span>
                      <span className="text-gold font-mono">{formatPrice(selectedOrderDetails.totalETB)}</span>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      onClick={() => setSelectedOrderDetails(null)}
                      className="px-4 py-2 bg-gold text-forest-dark text-xs uppercase font-bold hover:bg-gold-light"
                    >
                      Close Details
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: TELEBIRR, PAYMENTS & STORE INFO                                    */}
        {/* ========================================================================= */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-serif text-cream">Business & Payment Settings</h2>
                <p className="text-xs text-cream/60">
                  Update merchant accounts (Telebirr, CBE Birr), concierge contacts, and address.
                </p>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-lg"
              >
                <Save className="w-4 h-4" />
                <span>Save Payment Settings</span>
              </button>
            </div>

            {settingsSaved && (
              <div className="p-3 bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Settings updated successfully!</span>
              </div>
            )}

            {/* Official Brand Contact Info */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Verified Brand Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Customer Service Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.contactPhone}
                    onChange={(e) => setDraftSettings({ ...draftSettings, contactPhone: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                  <p className="text-[10px] text-cream/50 mt-1">Official: +251 959 631 562</p>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    WhatsApp Concierge Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.whatsappPhone}
                    onChange={(e) => setDraftSettings({ ...draftSettings, whatsappPhone: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                  />
                  <p className="text-[10px] text-cream/50 mt-1">Used for 1-click WhatsApp orders</p>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Official Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={draftSettings.contactEmail}
                    onChange={(e) => setDraftSettings({ ...draftSettings, contactEmail: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                  <p className="text-[10px] text-cream/50 mt-1">Official: info@qalosnaturals.com</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Store Address / Location
                  </label>
                  <input
                    type="text"
                    value={draftSettings.businessAddress}
                    onChange={(e) => setDraftSettings({ ...draftSettings, businessAddress: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                    Operating Hours
                  </label>
                  <input
                    type="text"
                    value={draftSettings.operatingHours}
                    onChange={(e) => setDraftSettings({ ...draftSettings, operatingHours: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>

            {/* Ethiopian Payment Methods */}
            <div className="p-6 bg-forest border border-forest-light/30 space-y-4">
              <h3 className="text-sm uppercase tracking-wider text-gold font-medium border-b border-forest-light/20 pb-2">
                Ethiopian Payment Merchant Credentials
              </h3>
              <p className="text-xs text-cream/60">
                Customers receive these verified account numbers on the checkout screen to complete payments.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Telebirr */}
                <div className="p-4 bg-forest-dark/60 border border-forest-light/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-cream">Telebirr Merchant Payment</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-900/50 text-emerald-300 font-mono">
                      Active
                    </span>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      Telebirr Phone / Merchant ID
                    </label>
                    <input
                      type="text"
                      value={draftSettings.telebirrNumber}
                      onChange={(e) => setDraftSettings({ ...draftSettings, telebirrNumber: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      Account Registered Name
                    </label>
                    <input
                      type="text"
                      value={draftSettings.telebirrAccountName}
                      onChange={(e) => setDraftSettings({ ...draftSettings, telebirrAccountName: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                {/* CBE Birr */}
                <div className="p-4 bg-forest-dark/60 border border-forest-light/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-cream">Commercial Bank of Ethiopia (CBE)</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-900/50 text-emerald-300 font-mono">
                      Active
                    </span>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      CBE Account Number
                    </label>
                    <input
                      type="text"
                      value={draftSettings.cbeAccountNumber}
                      onChange={(e) => setDraftSettings({ ...draftSettings, cbeAccountNumber: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/70 mb-1">
                      CBE Account Name
                    </label>
                    <input
                      type="text"
                      value={draftSettings.cbeAccountName}
                      onChange={(e) => setDraftSettings({ ...draftSettings, cbeAccountName: e.target.value })}
                      className="w-full bg-forest border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-[11px] uppercase tracking-wider text-cream/70 mb-1">
                  Free Shipping Minimum Threshold (ETB)
                </label>
                <input
                  type="number"
                  value={draftSettings.freeShippingThresholdETB}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, freeShippingThresholdETB: Number(e.target.value) })
                  }
                  className="w-48 bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-8 py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold hover:bg-gold-light flex items-center gap-2 transition-all shadow-xl"
              >
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
