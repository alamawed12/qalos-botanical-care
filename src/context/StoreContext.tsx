import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  ProductSize,
  CartItem,
  Order,
  Ingredient,
  SiteSettings,
  FaqItem,
  ContactSubmission,
  NewsletterSubscriber,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_INGREDIENTS,
  INITIAL_FAQS,
  INITIAL_SITE_SETTINGS,
} from '../data/initialData';

export type ViewMode =
  | 'home'
  | 'shop'
  | 'product-detail'
  | 'ingredients'
  | 'about'
  | 'rituals'
  | 'contact'
  | 'checkout'
  | 'order-confirmation'
  | 'admin';

interface StoreContextType {
  products: Product[];
  ingredients: Ingredient[];
  faqs: FaqItem[];
  siteSettings: SiteSettings;
  orders: Order[];
  contactSubmissions: ContactSubmission[];
  subscribers: NewsletterSubscriber[];
  cart: CartItem[];
  currency: 'ETB' | 'USD';
  language: 'en' | 'am';
  activeView: ViewMode;
  selectedProductId: string | null;
  selectedOrderId: string | null;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  searchQuery: string;
  quickViewProduct: Product | null;
  notification: string | null;
  appliedPromo: { code: string; percent: number } | null;

  // Navigation
  navigate: (view: ViewMode, productId?: string, anchorId?: string) => void;
  setSearchQuery: (query: string) => void;
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  setCurrency: (currency: 'ETB' | 'USD') => void;
  setLanguage: (lang: 'en' | 'am') => void;
  showNotification: (msg: string) => void;

  // Cart operations
  addToCart: (product: Product, size?: ProductSize, quantity?: number) => void;
  removeFromCart: (productId: string, sizeName: string) => void;
  updateQuantity: (productId: string, sizeName: string, delta: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => boolean;
  cartCount: number;
  cartSubtotalETB: number;
  cartDiscountETB: number;
  cartTotalETB: number;

  // Customer Forms
  addSubscriber: (email: string) => boolean;
  submitContactMessage: (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => void;
  markMessageReviewed: (id: string) => void;
  deleteContactMessage: (id: string) => void;

  // Admin Order Alerts & Real-Time New Order Tracking
  seenOrderIds: string[];
  newOrderCount: number;
  markOrderSeen: (orderId: string) => void;
  markAllOrdersSeen: () => void;
  simulateIncomingOrder: () => Order;

  // Checkout & Orders
  placeOrder: (orderPayload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    city: string;
    subcityOrAddress: string;
    deliveryMethod: 'addis-express' | 'regional-ethiopia' | 'dhl-international';
    deliveryFeeETB: number;
    paymentMethod: 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp';
    paymentReference?: string;
    notes?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  deleteOrder: (orderId: string) => void;

  // Admin Full-Website Management
  updateProduct: (updated: Product) => void;
  addProduct: (newProduct: Product) => void;
  deleteProduct: (productId: string) => void;
  updateIngredient: (updated: Ingredient) => void;
  addIngredient: (newIng: Ingredient) => void;
  deleteIngredient: (id: string) => void;
  updateFaq: (updated: FaqItem) => void;
  addFaq: (newFaq: FaqItem) => void;
  deleteFaq: (id: string) => void;
  updateSiteSettings: (updated: Partial<SiteSettings>) => void;
  resetAllToDefault: () => void;

  // Formatting helpers
  formatPrice: (priceETB: number, priceUSD?: number) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LS_PRODUCTS = 'qalos_products_v2';
const LS_INGREDIENTS = 'qalos_ingredients_v2';
const LS_FAQS = 'qalos_faqs_v2';
const LS_SITE_SETTINGS = 'qalos_site_settings_v2';
const LS_ORDERS = 'qalos_orders_v2';
const LS_CART = 'qalos_cart_v2';
const LS_CONTACTS = 'qalos_contacts_v2';
const LS_SUBSCRIBERS = 'qalos_subscribers_v2';
const LS_SEEN_ORDERS = 'qalos_seen_orders_v2';

function resolveRouteFromUrl(): { view: ViewMode; productId?: string } {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const token = hash || path;

  if (!token || token === 'home') return { view: 'home' };
  if (token === 'admin') return { view: 'admin' };
  if (token === 'shop') return { view: 'shop' };
  if (token === 'about') return { view: 'about' };
  if (token === 'ingredients') return { view: 'ingredients' };
  if (token === 'rituals') return { view: 'rituals' };
  if (token === 'contact' || token === 'faq') return { view: 'contact' };
  if (token === 'checkout') return { view: 'checkout' };
  if (token.startsWith('product/')) {
    return { view: 'product-detail', productId: token.replace('product/', '') };
  }
  return { view: 'home' };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(LS_PRODUCTS);
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    try {
      const saved = localStorage.getItem(LS_INGREDIENTS);
      return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
    } catch {
      return INITIAL_INGREDIENTS;
    }
  });

  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    try {
      const saved = localStorage.getItem(LS_FAQS);
      return saved ? JSON.parse(saved) : INITIAL_FAQS;
    } catch {
      return INITIAL_FAQS;
    }
  });

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    try {
      const saved = localStorage.getItem(LS_SITE_SETTINGS);
      return saved ? { ...INITIAL_SITE_SETTINGS, ...JSON.parse(saved) } : INITIAL_SITE_SETTINGS;
    } catch {
      return INITIAL_SITE_SETTINGS;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(LS_ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmission[]>(() => {
    try {
      const saved = localStorage.getItem(LS_CONTACTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(() => {
    try {
      const saved = localStorage.getItem(LS_SUBSCRIBERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [seenOrderIds, setSeenOrderIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LS_SEEN_ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS.map((o) => o.id);
    } catch {
      return INITIAL_ORDERS.map((o) => o.id);
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LS_CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const newOrderCount = orders.filter(
    (o) => !seenOrderIds.includes(o.id) && o.status !== 'Cancelled'
  ).length;

  const initialRoute = resolveRouteFromUrl();
  const [currency, setCurrency] = useState<'ETB' | 'USD'>('ETB');
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const [activeView, setActiveView] = useState<ViewMode>(initialRoute.view);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialRoute.productId || null
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const route = resolveRouteFromUrl();
      setActiveView(route.view);
      if (route.productId) setSelectedProductId(route.productId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persistence helpers with safe quota handling
  const persist = (key: string, val: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error(`Failed to persist ${key}:`, e);
    }
  };

  useEffect(() => persist(LS_PRODUCTS, products), [products]);
  useEffect(() => persist(LS_INGREDIENTS, ingredients), [ingredients]);
  useEffect(() => persist(LS_FAQS, faqs), [faqs]);
  useEffect(() => persist(LS_SITE_SETTINGS, siteSettings), [siteSettings]);
  useEffect(() => persist(LS_ORDERS, orders), [orders]);
  useEffect(() => persist(LS_CONTACTS, contactSubmissions), [contactSubmissions]);
  useEffect(() => persist(LS_SUBSCRIBERS, subscribers), [subscribers]);
  useEffect(() => persist(LS_SEEN_ORDERS, seenOrderIds), [seenOrderIds]);
  useEffect(() => persist(LS_CART, cart), [cart]);

  // Real-time cross-tab synchronization so /admin gets live New Order notifications immediately
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (e.key === LS_ORDERS) setOrders(parsed);
        else if (e.key === LS_PRODUCTS) setProducts(parsed);
        else if (e.key === LS_SITE_SETTINGS) setSiteSettings({ ...INITIAL_SITE_SETTINGS, ...parsed });
        else if (e.key === LS_INGREDIENTS) setIngredients(parsed);
        else if (e.key === LS_FAQS) setFaqs(parsed);
        else if (e.key === LS_CONTACTS) setContactSubmissions(parsed);
        else if (e.key === LS_SUBSCRIBERS) setSubscribers(parsed);
        else if (e.key === LS_SEEN_ORDERS) setSeenOrderIds(parsed);
      } catch {
        // Ignore malformed payloads
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const navigate = (view: ViewMode, productId?: string, anchorId?: string) => {
    if (productId) {
      setSelectedProductId(productId);
    }
    setActiveView(view);

    // Update clean browser URL without full page reload
    const nextPath =
      view === 'home'
        ? '/'
        : view === 'product-detail' && (productId || selectedProductId)
        ? `/product/${productId || selectedProductId}`
        : `/${view}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }

    if (anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3800);
  };

  // Cart operations
  const addToCart = (product: Product, size?: ProductSize, quantity = 1) => {
    const chosenSize = size || product.sizes[0];
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize.name === chosenSize.name
      );
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], quantity: copy[existingIdx].quantity + quantity };
        return copy;
      }
      return [...prev, { product, selectedSize: chosenSize, quantity }];
    });
    showNotification(`Added "${product.name}" (${chosenSize.volume || chosenSize.name}) to cart.`);
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, sizeName: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.selectedSize.name === sizeName))
    );
  };

  const updateQuantity = (productId: string, sizeName: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedSize.name === sizeName) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const applyPromoCode = (code: string): boolean => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'BOTANICAL10') {
      setAppliedPromo({ code: 'BOTANICAL10', percent: 10 });
      showNotification('Promo code BOTANICAL10 applied: 10% discount!');
      return true;
    } else if (cleaned === 'HERITAGE15' || cleaned === 'HERITAGE') {
      setAppliedPromo({ code: 'HERITAGE15', percent: 15 });
      showNotification('Promo code HERITAGE15 applied: 15% discount!');
      return true;
    } else if (cleaned === 'QALOSFIRST') {
      setAppliedPromo({ code: 'QALOSFIRST', percent: 12 });
      showNotification('Promo code QALOSFIRST applied: 12% discount!');
      return true;
    }
    showNotification('Invalid promo code. Try "BOTANICAL10" or "HERITAGE15".');
    return false;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartSubtotalETB = cart.reduce((sum, item) => {
    const unitPrice = item.selectedSize.priceETB || item.product.priceETB;
    return sum + unitPrice * item.quantity;
  }, 0);

  const cartDiscountETB = appliedPromo ? Math.round((cartSubtotalETB * appliedPromo.percent) / 100) : 0;
  const cartTotalETB = Math.max(0, cartSubtotalETB - cartDiscountETB);

  // Customer interactions
  const addSubscriber = (email: string): boolean => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return false;
    setSubscribers((prev) => {
      if (prev.some((s) => s.email.toLowerCase() === trimmed)) return prev;
      return [{ id: `sub-${Date.now()}`, email: trimmed, subscribedAt: new Date().toISOString() }, ...prev];
    });
    showNotification('Thank you for subscribing to QALOS Botanical Care.');
    return true;
  };

  const submitContactMessage = (payload: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => {
    const entry: ContactSubmission = {
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'New',
      ...payload,
    };
    setContactSubmissions((prev) => [entry, ...prev]);
    showNotification('Thank you. Your inquiry has been received by our Addis Ababa concierge.');
  };

  const markMessageReviewed = (id: string) => {
    setContactSubmissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: m.status === 'New' ? 'Reviewed' : 'New' } : m))
    );
  };

  const deleteContactMessage = (id: string) => {
    setContactSubmissions((prev) => prev.filter((m) => m.id !== id));
  };

  // Orders
  const placeOrder = (orderPayload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    city: string;
    subcityOrAddress: string;
    deliveryMethod: 'addis-express' | 'regional-ethiopia' | 'dhl-international';
    deliveryFeeETB: number;
    paymentMethod: 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp';
    paymentReference?: string;
    notes?: string;
  }): Order => {
    const orderItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      sizeName: item.selectedSize.volume || item.selectedSize.name,
      quantity: item.quantity,
      unitPriceETB: item.selectedSize.priceETB,
      unitPriceUSD: item.selectedSize.priceUSD,
    }));

    const finalSubtotal = cartSubtotalETB;
    const finalDiscount = cartDiscountETB;
    const finalTotal = finalSubtotal - finalDiscount + orderPayload.deliveryFeeETB;

    const newOrder: Order = {
      id: `QAL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      customerName: orderPayload.customerName,
      customerEmail: orderPayload.customerEmail,
      customerPhone: orderPayload.customerPhone,
      city: orderPayload.city,
      subcityOrAddress: orderPayload.subcityOrAddress,
      deliveryMethod: orderPayload.deliveryMethod,
      deliveryFeeETB: orderPayload.deliveryFeeETB,
      paymentMethod: orderPayload.paymentMethod,
      paymentReference: orderPayload.paymentReference,
      items: orderItems,
      subtotalETB: finalSubtotal,
      discountETB: finalDiscount,
      totalETB: finalTotal,
      status: 'Pending',
      notes: orderPayload.notes,
    };

    // Decrement product inventory stock on order placement
    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        const boughtQty = cart
          .filter((c) => c.product.id === prod.id)
          .reduce((sum, c) => sum + c.quantity, 0);
        if (!boughtQty) return prod;
        const nextStock = Math.max(0, prod.stock - boughtQty);
        return { ...prod, stock: nextStock, inStock: nextStock > 0 };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);

    // Dispatch instant external alerts if configured by owner (Telegram Bot / Webhook)
    dispatchExternalOrderAlert(newOrder, siteSettings);

    clearCart();
    setSelectedOrderId(newOrder.id);
    navigate('order-confirmation');
    return newOrder;
  };

  const dispatchExternalOrderAlert = (order: Order, settings: SiteSettings) => {
    const itemLines = order.items
      .map((i) => `• ${i.productName} (${i.sizeName}) × ${i.quantity}`)
      .join('\n');
    const summaryText = `🌿 NEW QALOS ORDER #${order.id}\n👤 ${order.customerName} (${order.customerPhone})\n📍 ${order.city}, ${order.subcityOrAddress}\n💳 ${order.paymentMethod.toUpperCase()}${
      order.paymentReference ? ` (Ref: ${order.paymentReference})` : ''
    }\n📦 Items:\n${itemLines}\n💰 Total: ${order.totalETB.toLocaleString()} ETB`;

    if (settings.telegramBotToken?.trim() && settings.telegramChatId?.trim()) {
      fetch(`https://api.telegram.org/bot${settings.telegramBotToken.trim()}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: settings.telegramChatId.trim(),
          text: summaryText,
        }),
      }).catch(() => {});
    }

    if (settings.orderWebhookUrl?.trim()) {
      fetch(settings.orderWebhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'new_order',
          text: summaryText,
          order,
        }),
      }).catch(() => {});
    }
  };

  const markOrderSeen = (orderId: string) => {
    setSeenOrderIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
  };

  const markAllOrdersSeen = () => {
    setSeenOrderIds(orders.map((o) => o.id));
  };

  const simulateIncomingOrder = (): Order => {
    const sampleProduct = products[0] || INITIAL_PRODUCTS[0];
    const sampleSize = sampleProduct.sizes[0];
    const mockOrder: Order = {
      id: `QAL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      customerName: 'Samrawit Tadesse',
      customerEmail: 'samrawit.t@example.com',
      customerPhone: '+251 911 884 321',
      city: 'Addis Ababa',
      subcityOrAddress: 'Bole Rwanda, House #108',
      deliveryMethod: 'addis-express',
      deliveryFeeETB: 0,
      paymentMethod: 'telebirr',
      paymentReference: `TLB-${Math.floor(100000000 + Math.random() * 900000000)}`,
      items: [
        {
          productId: sampleProduct.id,
          productName: sampleProduct.name,
          sizeName: sampleSize.volume || sampleSize.name,
          quantity: 1,
          unitPriceETB: sampleSize.priceETB,
          unitPriceUSD: sampleSize.priceUSD,
        },
      ],
      subtotalETB: sampleSize.priceETB,
      discountETB: 0,
      totalETB: sampleSize.priceETB,
      status: 'Pending',
      notes: 'Simulated live storefront order test.',
    };
    setOrders((prev) => [mockOrder, ...prev]);
    dispatchExternalOrderAlert(mockOrder, siteSettings);
    return mockOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    markOrderSeen(orderId);
    showNotification(`Order ${orderId} status updated to ${status}.`);
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    showNotification(`Order ${orderId} removed.`);
  };

  // Admin Product Management (also syncs cart items referencing edited products!)
  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setCart((prevCart) =>
      prevCart.map((c) => {
        if (c.product.id !== updated.id) return c;
        const matchedSize =
          updated.sizes.find((s) => s.name === c.selectedSize.name) || updated.sizes[0] || c.selectedSize;
        return { ...c, product: updated, selectedSize: matchedSize };
      })
    );
    showNotification(`Product "${updated.name}" updated across the website.`);
  };

  const addProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    showNotification(`Product "${newProduct.name}" added to storefront.`);
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showNotification('Product removed from storefront.');
  };

  // Admin Ingredients Management
  const updateIngredient = (updated: Ingredient) => {
    setIngredients((prev) => prev.map((ing) => (ing.id === updated.id ? updated : ing)));
    showNotification(`Ingredient "${updated.commonName}" updated.`);
  };

  const addIngredient = (newIng: Ingredient) => {
    setIngredients((prev) => [newIng, ...prev]);
    showNotification(`Ingredient "${newIng.commonName}" added.`);
  };

  const deleteIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((ing) => ing.id !== id));
    showNotification('Ingredient removed.');
  };

  // Admin FAQ Management
  const updateFaq = (updated: FaqItem) => {
    setFaqs((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
    showNotification('FAQ updated.');
  };

  const addFaq = (newFaq: FaqItem) => {
    setFaqs((prev) => [...prev, newFaq]);
    showNotification('FAQ item added.');
  };

  const deleteFaq = (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    showNotification('FAQ item deleted.');
  };

  // Admin Full Website Content & Design Editor
  const updateSiteSettings = (updated: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...updated }));
    showNotification('Website appearance & content changes published.');
  };

  const resetAllToDefault = () => {
    setProducts(INITIAL_PRODUCTS);
    setIngredients(INITIAL_INGREDIENTS);
    setFaqs(INITIAL_FAQS);
    setSiteSettings(INITIAL_SITE_SETTINGS);
    setOrders(INITIAL_ORDERS);
    setSeenOrderIds(INITIAL_ORDERS.map((o) => o.id));
    [LS_PRODUCTS, LS_INGREDIENTS, LS_FAQS, LS_SITE_SETTINGS, LS_ORDERS, LS_SEEN_ORDERS].forEach((k) =>
      localStorage.removeItem(k)
    );
    showNotification('All website content, images, and catalog reset to defaults.');
  };

  const formatPrice = (priceETB: number, priceUSD?: number): string => {
    if (currency === 'USD') {
      const val = priceUSD ?? Math.round(priceETB / 52);
      return `$${val.toLocaleString()}`;
    }
    return `${priceETB.toLocaleString()} ETB`;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        ingredients,
        faqs,
        siteSettings,
        orders,
        contactSubmissions,
        subscribers,
        cart,
        currency,
        language,
        activeView,
        selectedProductId,
        selectedOrderId,
        isCartOpen,
        isSearchOpen,
        searchQuery,
        quickViewProduct,
        notification,
        appliedPromo,
        navigate,
        setSearchQuery,
        setIsCartOpen,
        setIsSearchOpen,
        setQuickViewProduct,
        setCurrency,
        setLanguage,
        showNotification,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyPromoCode,
        cartCount,
        cartSubtotalETB,
        cartDiscountETB,
        cartTotalETB,
        addSubscriber,
        submitContactMessage,
        markMessageReviewed,
        deleteContactMessage,
        seenOrderIds,
        newOrderCount,
        markOrderSeen,
        markAllOrdersSeen,
        simulateIncomingOrder,
        placeOrder,
        updateOrderStatus,
        deleteOrder,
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
        formatPrice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
};
