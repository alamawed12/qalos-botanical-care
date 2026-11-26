import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  CreditCard,
  Copy,
  Check,
  Smartphone,
  Landmark,
  Banknote,
  ShieldCheck,
} from 'lucide-react';

export const CheckoutView: React.FC = () => {
  const {
    cart,
    siteSettings,
    cartSubtotalETB,
    cartDiscountETB,
    cartTotalETB,
    formatPrice,
    placeOrder,
    placeWhatsAppOrder,
    navigate,
    showNotification,
  } = useStore();

  const activeBanks = (siteSettings.bankAccounts || []).filter((b) => b.active);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    city: 'Addis Ababa',
    subcityOrAddress: '',
    deliveryMethod: 'addis-express' as 'addis-express' | 'regional-ethiopia' | 'dhl-international',
    paymentMethod: 'telebirr' as 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp',
    selectedBankId: activeBanks[0]?.id || 'bank-cbe',
    paymentReference: '',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const selectedBank =
    activeBanks.find((b) => b.id === form.selectedBankId) ||
    activeBanks[0] || {
      id: 'bank-cbe',
      bankName: 'Commercial Bank of Ethiopia (CBE)',
      shortName: 'CBE',
      ussdCode: '*889#',
      accountNumber: siteSettings.cbeAccountNumber,
      accountName: siteSettings.cbeAccountName,
      active: true,
    };

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    showNotification(`${label} copied: ${value}`);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  // Delivery fee calculation driven dynamically by Admin settings
  const freeShippingLimit = siteSettings.freeShippingThresholdETB || 3000;
  const addisFee = siteSettings.addisDeliveryFeeETB ?? 150;
  const regionalFee = siteSettings.regionalDeliveryFeeETB ?? 250;
  const intlFee = siteSettings.internationalDeliveryFeeETB ?? 3200;

  const deliveryFee =
    form.deliveryMethod === 'addis-express'
      ? cartSubtotalETB >= freeShippingLimit
        ? 0
        : addisFee
      : form.deliveryMethod === 'regional-ethiopia'
      ? regionalFee
      : intlFee;

  const grandTotalETB = cartTotalETB + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="bg-forest-dark min-h-[70vh] flex flex-col items-center justify-center p-6 text-cream text-center space-y-4">
        <h2 className="text-2xl font-serif">Your shopping bag is empty</h2>
        <p className="text-xs text-cream/70">
          Please add products from our botanical collection before proceeding to checkout.
        </p>
        <button
          onClick={() => navigate('shop')}
          className="px-6 py-3 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.customerPhone || !form.subcityOrAddress) {
      showNotification('Please fill in required delivery information.');
      return;
    }

    setIsSubmitting(true);
    placeOrder({
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      city: form.city,
      subcityOrAddress: form.subcityOrAddress,
      deliveryMethod: form.deliveryMethod,
      deliveryFeeETB: deliveryFee,
      paymentMethod: form.paymentMethod,
      bankName: form.paymentMethod === 'cbe-birr' ? selectedBank.bankName : undefined,
      paymentReference: form.paymentReference || undefined,
      notes: form.notes || undefined,
    });
    setIsSubmitting(false);
  };

  const handleWhatsAppInstantCheckout = () => {
    const itemsList = cart
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.product.name} (${i.selectedSize.volume || i.selectedSize.name}) x${i.quantity} = ${formatPrice(i.selectedSize.priceETB * i.quantity)}`
      )
      .join('%0A');

    const recordedOrder = placeWhatsAppOrder({
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      city: form.city,
      subcityOrAddress: form.subcityOrAddress,
      deliveryMethod: form.deliveryMethod,
      deliveryFeeETB: deliveryFee,
      items: cart.map((c) => ({
        product: c.product,
        selectedSize: c.selectedSize,
        quantity: c.quantity,
      })),
      notes: form.notes || undefined,
      clearCartAfter: true,
    });

    const msg = `Hello ${siteSettings.brandName}!%0A%0AI would like to place Order *#${recordedOrder.id}*:%0A%0A*Customer:* ${form.customerName || 'Customer'}%0A*Phone:* ${form.customerPhone || 'Not provided'}%0A*Delivery City:* ${form.city}%0A*Address:* ${form.subcityOrAddress || 'To be specified'}%0A%0A*Items:*%0A${itemsList}%0A%0A*Subtotal:* ${formatPrice(cartSubtotalETB)}%0A*Delivery Fee:* ${formatPrice(deliveryFee)}%0A*Total:* ${formatPrice(grandTotalETB)}%0A*Payment Method:* ${form.paymentMethod}%0A%0APlease confirm my order. Thank you!`;
    const whatsappDigits = siteSettings.whatsappNumber.replace(/[^0-9]/g, '') || '251959631562';
    window.open(`https://wa.me/${whatsappDigits}?text=${msg}`, '_blank');
  };

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-b border-forest-light/20 flex items-center justify-between text-xs text-cream/70">
        <button
          onClick={() => navigate('shop')}
          className="flex items-center gap-1.5 hover:text-gold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping</span>
        </button>
        <div className="flex items-center gap-2 text-gold">
          <Lock className="w-3.5 h-3.5" />
          <span className="font-semibold uppercase tracking-wider text-[10px]">
            256-Bit Encrypted Secure Checkout
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-serif text-cream">
            Checkout & Order Finalization
          </h1>
          <p className="text-xs font-amharic text-sage/80 mt-1">
            ትዕዛዝዎን ያጠናቁ · በቴሌብር፣ በሲቢኢ ወይም በጥሬ ገንዘብ መክፈል ይችላሉ
          </p>
        </div>

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Form: Delivery & Payment Details (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Step 1: Customer Contact */}
            <div className="p-6 bg-forest-surface/60 border border-forest-light/30 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold flex items-center gap-2">
                <span>01. Customer Contact</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="e.g. Bethlehem Assefa"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="09... or +251 9..."
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                  Email Address (for Receipt)
                </label>
                <input
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="bethlehem@example.com"
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Step 2: Delivery Destination */}
            <div className="p-6 bg-forest-surface/60 border border-forest-light/30 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold flex items-center gap-2">
                <span>02. Delivery Location</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Addis Ababa"
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                    Delivery Speed Option
                  </label>
                  <select
                    value={form.deliveryMethod}
                    onChange={(e: any) => setForm({ ...form, deliveryMethod: e.target.value })}
                    className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  >
                    <option value="addis-express">
                      Addis Ababa Express Courier ({cartSubtotalETB >= freeShippingLimit ? 'Free' : formatPrice(addisFee)})
                    </option>
                    <option value="regional-ethiopia">
                      Regional Ethiopian Dispatch ({formatPrice(regionalFee)})
                    </option>
                    <option value="dhl-international">
                      International DHL Express Diaspora ({formatPrice(intlFee)})
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                  Specific Street / Sub-City / Building or Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={form.subcityOrAddress}
                  onChange={(e) => setForm({ ...form, subcityOrAddress: e.target.value })}
                  placeholder="e.g. Bole Medhanialem, behind Edna Mall, House 42"
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1">
                  Special Delivery Instructions
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Please deliver after 2:00 PM; call when near."
                  className="w-full bg-forest-dark border border-forest-light/40 px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Step 3: Ethiopian Payment Integration Selection */}
            <div className="p-6 bg-forest-surface/60 border border-forest-light/30 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold flex items-center gap-2">
                  <Landmark className="w-4 h-4" />
                  <span>03. Select Payment Method</span>
                </h3>
                <span className="text-[10px] text-sage/80 uppercase tracking-wider">
                  Ethiopian Mobile &amp; Bank Ready
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Telebirr */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'telebirr' })}
                  className={`p-4 text-left border transition-all relative ${
                    form.paymentMethod === 'telebirr'
                      ? 'border-gold bg-gold/15 text-cream shadow-lg'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                      <Smartphone className="w-4 h-4" />
                      <span>Telebirr</span>
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-emerald-900/70 text-emerald-300 border border-emerald-500/40 font-semibold uppercase">
                      Most Popular
                    </span>
                  </div>
                  <span className="block text-[11px] text-cream/85 mt-1 font-amharic">
                    በቴሌብር በፍጥነት ይክፈሉ
                  </span>
                  <span className="block text-[10px] text-gold/90 font-mono mt-1">
                    {siteSettings.telebirrPhone}
                  </span>
                </button>

                {/* Ethiopian Bank Transfer (All Banks) */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cbe-birr' })}
                  className={`p-4 text-left border transition-all ${
                    form.paymentMethod === 'cbe-birr'
                      ? 'border-gold bg-gold/15 text-cream shadow-lg'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                    <Landmark className="w-4 h-4" />
                    <span>Ethiopian Bank Transfer</span>
                  </span>
                  <span className="block text-[11px] text-cream/85 mt-1 font-amharic">
                    ሲቢኢ · አዋሽ · አቢሲኒያ · ዳሽን
                  </span>
                  <span className="block text-[10px] text-cream/55 mt-1">
                    {activeBanks.length} banks available
                  </span>
                </button>

                {/* Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cash-on-delivery' })}
                  className={`p-4 text-left border transition-all ${
                    form.paymentMethod === 'cash-on-delivery'
                      ? 'border-gold bg-gold/15 text-cream shadow-lg'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                    <Banknote className="w-4 h-4" />
                    <span>Cash / Mobile on Delivery</span>
                  </span>
                  <span className="block text-[11px] text-cream/85 mt-1 font-amharic">
                    ምርቱ ሲደርስዎ ይክፈሉ
                  </span>
                  <span className="block text-[10px] text-cream/55 mt-1">
                    Addis Ababa Doorstep Courier
                  </span>
                </button>

                {/* Chapa / Online Card */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'chapa' })}
                  className={`p-4 text-left border transition-all ${
                    form.paymentMethod === 'chapa'
                      ? 'border-gold bg-gold/15 text-cream shadow-lg'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                    <CreditCard className="w-4 h-4" />
                    <span>Chapa / Online Card</span>
                  </span>
                  <span className="block text-[11px] text-cream/85 mt-1">
                    Visa · Mastercard · Diaspora
                  </span>
                  <span className="block text-[10px] text-cream/55 mt-1">
                    Configured upon merchant link
                  </span>
                </button>
              </div>

              {/* Dynamic Banking Card: TELEBIRR */}
              {form.paymentMethod === 'telebirr' && (
                <div className="p-5 bg-[#0b1c12] border border-gold/50 text-xs space-y-4 shadow-xl animate-fadeIn">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-forest-light/20 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-emerald-800/60 border border-emerald-500/40 text-emerald-300 font-bold uppercase text-[10px] tracking-wider">
                        Telebirr Transfer
                      </span>
                      <span className="text-[11px] text-cream/65 font-mono">Dial *127# or SuperApp</span>
                    </div>
                    <span className="text-[10px] text-gold uppercase tracking-wider font-semibold">
                      Instant Mobile Pay
                    </span>
                  </div>

                  {/* Banking Number & Copy Card */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-forest border border-forest-light/30 p-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-cream/55">
                        Telebirr Number to Pay
                      </span>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-base sm:text-lg font-mono font-bold text-gold tracking-wide">
                          {siteSettings.telebirrPhone}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('telebirr', siteSettings.telebirrPhone, 'Telebirr number')}
                          className="px-2.5 py-1 bg-gold/20 hover:bg-gold text-gold hover:text-forest-dark border border-gold/40 text-[10px] uppercase font-bold flex items-center gap-1 transition-all shrink-0"
                        >
                          {copiedKey === 'telebirr' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedKey === 'telebirr' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <span className="block text-[11px] text-cream/80 mt-1">
                        Account Name: <strong>{siteSettings.telebirrMerchantName}</strong>
                      </span>
                    </div>

                    <div className="sm:border-l sm:border-forest-light/20 sm:pl-4">
                      <span className="block text-[10px] uppercase tracking-wider text-cream/55">
                        Exact Amount to Transfer
                      </span>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-base sm:text-lg font-serif font-bold text-cream">
                          {formatPrice(grandTotalETB)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('amount', String(grandTotalETB), 'Total amount')}
                          className="px-2.5 py-1 bg-forest-dark hover:bg-gold text-cream/85 hover:text-forest-dark border border-forest-light/40 text-[10px] uppercase font-bold flex items-center gap-1 transition-all shrink-0"
                        >
                          {copiedKey === 'amount' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedKey === 'amount' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <span className="block text-[10px] text-sage/75 mt-1">
                        Or send screenshot after placing order below
                      </span>
                    </div>
                  </div>

                  {/* Quick Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-cream/75">
                    <div className="p-2 bg-forest-dark/60 border border-forest-light/20">
                      <strong className="text-gold block">1. Copy Number</strong>
                      Open Telebirr App or dial *127# &amp; choose Transfer.
                    </div>
                    <div className="p-2 bg-forest-dark/60 border border-forest-light/20">
                      <strong className="text-gold block">2. Send {formatPrice(grandTotalETB)}</strong>
                      Verify name shows <span className="text-cream">{siteSettings.telebirrMerchantName}</span>.
                    </div>
                    <div className="p-2 bg-forest-dark/60 border border-forest-light/20">
                      <strong className="text-gold block">3. Enter Ref / Place Order</strong>
                      Paste SMS Ref ID below or confirm via WhatsApp next.
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/75 mb-1">
                      Telebirr SMS Reference / Transaction ID (Optional — can also send on next screen):
                    </label>
                    <input
                      type="text"
                      value={form.paymentReference}
                      onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                      placeholder="e.g. BHG7392K or TLB-..."
                      className="w-full bg-forest-surface border border-forest-light/40 px-3 py-2 text-xs text-cream font-mono focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Banking Card: ALL ETHIOPIAN BANKS */}
              {form.paymentMethod === 'cbe-birr' && (
                <div className="p-5 bg-[#0b1c12] border border-gold/50 text-xs space-y-4 shadow-xl animate-fadeIn">
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b border-forest-light/20 pb-2">
                    <span className="font-bold text-gold uppercase tracking-wider text-[11px]">
                      Choose Your Ethiopian Bank:
                    </span>
                    <span className="text-[10px] text-cream/60">Tap any bank to view details</span>
                  </div>

                  {/* Clickable Bank Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {activeBanks.map((bank) => {
                      const isSel = selectedBank.id === bank.id;
                      return (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setForm({ ...form, selectedBankId: bank.id })}
                          className={`p-2.5 text-center border transition-all ${
                            isSel
                              ? 'border-gold bg-gold text-forest-dark font-bold shadow-md'
                              : 'border-forest-light/40 bg-forest text-cream/80 hover:border-gold/60'
                          }`}
                        >
                          <span className="block text-xs font-bold">{bank.shortName}</span>
                          <span className={`block text-[9px] font-mono ${isSel ? 'text-forest-dark/80' : 'text-gold/75'}`}>
                            {bank.ussdCode}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Bank Account Details */}
                  <div className="p-4 bg-forest border border-forest-light/30 space-y-3">
                    <div className="flex items-center justify-between border-b border-forest-light/20 pb-2">
                      <span className="font-serif text-sm text-cream font-medium">{selectedBank.bankName}</span>
                      <span className="text-[10px] font-mono text-gold">Mobile Banking: {selectedBank.ussdCode}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-cream/55">
                          Account Number
                        </span>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="font-mono font-bold text-sm text-gold break-all">
                            {selectedBank.accountNumber || 'Provided upon confirmation'}
                          </span>
                          {selectedBank.accountNumber &&
                            !selectedBank.accountNumber.toLowerCase().includes('provided') && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    'bankAcc',
                                    selectedBank.accountNumber,
                                    `${selectedBank.shortName} account number`
                                  )
                                }
                                className="px-2.5 py-1 bg-gold/20 hover:bg-gold text-gold hover:text-forest-dark border border-gold/40 text-[10px] uppercase font-bold flex items-center gap-1 transition-all shrink-0"
                              >
                                {copiedKey === 'bankAcc' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedKey === 'bankAcc' ? 'Copied' : 'Copy'}</span>
                              </button>
                            )}
                        </div>
                        <span className="block text-[11px] text-cream/80 mt-1">
                          Account Holder: <strong>{selectedBank.accountName}</strong>
                        </span>
                      </div>

                      <div className="sm:border-l sm:border-forest-light/20 sm:pl-4">
                        <span className="block text-[10px] uppercase tracking-wider text-cream/55">
                          Exact Amount to Send
                        </span>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="text-base font-serif font-bold text-cream">
                            {formatPrice(grandTotalETB)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy('bankAmount', String(grandTotalETB), 'Total amount')}
                            className="px-2.5 py-1 bg-forest-dark hover:bg-gold text-cream/85 hover:text-forest-dark border border-forest-light/40 text-[10px] uppercase font-bold flex items-center gap-1 transition-all shrink-0"
                          >
                            {copiedKey === 'bankAmount' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === 'bankAmount' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/75 mb-1">
                      Enter {selectedBank.shortName} FT / Reference # (Optional if sending via WhatsApp after):
                    </label>
                    <input
                      type="text"
                      value={form.paymentReference}
                      onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                      placeholder="e.g. FT2632..."
                      className="w-full bg-forest-surface border border-forest-light/40 px-3 py-2 text-xs text-cream font-mono focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}

              {form.paymentMethod === 'cash-on-delivery' && (
                <div className="p-4 bg-[#0b1c12] border border-gold/40 text-xs space-y-1.5 animate-fadeIn">
                  <span className="font-bold text-gold uppercase tracking-wider text-[11px] block">
                    Pay at Your Doorstep (Addis Ababa):
                  </span>
                  <p className="text-cream/80 font-light leading-relaxed">
                    Nothing due online right now. Simply inspect your package upon arrival and pay{' '}
                    <strong className="text-gold">{formatPrice(grandTotalETB)}</strong> in cash or instant Telebirr transfer directly to our courier.
                  </p>
                </div>
              )}

              {form.paymentMethod === 'chapa' && (
                <div className="p-4 bg-[#0b1c12] border border-gold/40 text-xs space-y-1.5 animate-fadeIn">
                  <span className="font-bold text-gold uppercase tracking-wider text-[11px] block">
                    Online Card &amp; Diaspora Payment:
                  </span>
                  <p className="text-cream/80 font-light leading-relaxed">
                    Complete your order below and our concierge will dispatch your secure Visa / Mastercard / Chapa payment link immediately.
                  </p>
                </div>
              )}
            </div>

            {/* Step 4: Final Clear Review & Easy Order Submission */}
            <div className="p-6 bg-forest border border-gold/40 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-forest-light/20 pb-3">
                <div className="flex items-center gap-2 text-gold">
                  <ShieldCheck className="w-4 h-4" />
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em]">
                    04. Confirm &amp; Complete Order
                  </h3>
                </div>
                <span className="text-sm font-serif font-bold text-gold">
                  Total: {formatPrice(grandTotalETB)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-cream/80 bg-forest-dark/60 p-3 border border-forest-light/20">
                <div>
                  <span className="text-cream/50 block uppercase text-[9px] tracking-wider">Delivering To</span>
                  <strong className="text-cream">{form.city}</strong>
                  {form.subcityOrAddress ? ` — ${form.subcityOrAddress}` : ' (Enter street address above)'}
                </div>
                <div>
                  <span className="text-cream/50 block uppercase text-[9px] tracking-wider">Selected Payment</span>
                  <strong className="text-gold uppercase">
                    {form.paymentMethod === 'telebirr'
                      ? `Telebirr (${siteSettings.telebirrPhone})`
                      : form.paymentMethod === 'cbe-birr'
                      ? selectedBank.bankName
                      : form.paymentMethod === 'cash-on-delivery'
                      ? 'Cash / Telebirr on Delivery'
                      : 'Online Card / Chapa'}
                  </strong>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.2em] uppercase font-bold transition-all duration-300 shadow-xl flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isSubmitting ? (
                    <span>CONFIRMING ORDER...</span>
                  ) : (
                    <span>COMPLETE ORDER NOW · {formatPrice(grandTotalETB)}</span>
                  )}
                </button>

                <p className="text-[11px] text-center text-cream/65 font-light">
                  You will immediately receive your official <strong className="text-gold">Order Receipt ID</strong> &amp; quick WhatsApp confirmation option on the next step.
                </p>

                <button
                  type="button"
                  onClick={handleWhatsAppInstantCheckout}
                  className="w-full py-3 rounded-full bg-emerald-800/80 hover:bg-emerald-700 text-white text-xs tracking-[0.16em] uppercase font-semibold transition-all flex items-center justify-center gap-2 border border-emerald-500/40"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>Or Order Directly via WhatsApp Concierge</span>
                </button>
              </div>
            </div>

          </div>

          {/* Right Summary: Order Items & Totals (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-forest-surface/60 border border-forest-light/30 space-y-4 sticky top-24">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-cream border-b border-forest-light/20 pb-3">
                Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
              </h3>

              {/* Items */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize.name}`}
                    className="flex gap-3 text-xs py-2 border-b border-forest-light/20"
                  >
                    <img
                      src={item.product.primaryImage}
                      alt={item.product.name}
                      className="w-12 h-14 object-cover bg-forest-dark border border-forest-light/20 flex-shrink-0"
                    />
                    <div className="flex-1">
                      <h4 className="font-serif text-cream font-medium">
                        {item.product.name}
                      </h4>
                      <p className="text-[10px] text-gold uppercase tracking-wider">
                        {item.selectedSize.volume || item.selectedSize.name} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-cream">
                      {formatPrice(item.selectedSize.priceETB * item.quantity, item.selectedSize.priceUSD * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculations */}
              <div className="space-y-2 pt-2 text-xs text-cream/80 border-t border-forest-light/20">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotalETB)}</span>
                </div>

                {cartDiscountETB > 0 && (
                  <div className="flex justify-between text-gold">
                    <span>Discount</span>
                    <span>-{formatPrice(cartDiscountETB)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery ({form.deliveryMethod === 'addis-express' ? 'Addis Ababa' : 'Regional / Int.'})</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-gold font-medium">FREE</span>
                    ) : (
                      formatPrice(deliveryFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-base font-bold text-cream pt-2 border-t border-forest-light/30">
                  <span className="font-serif">Total to Pay</span>
                  <span className="text-gold font-serif">{formatPrice(grandTotalETB)}</span>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-cream/50 space-y-1">
                <p>✓ Fast local dispatch in Addis Ababa</p>
                <p>✓ 100% authentic Ethiopian botanicals</p>
                <p>✓ Official invoice & order tracking generated</p>
              </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
