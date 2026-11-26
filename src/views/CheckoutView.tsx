import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  Truck,
  CreditCard,
  QrCode,
  Building,
  DollarSign,
  AlertCircle,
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

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    city: 'Addis Ababa',
    subcityOrAddress: '',
    deliveryMethod: 'addis-express' as 'addis-express' | 'regional-ethiopia' | 'dhl-international',
    paymentMethod: 'telebirr' as 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp',
    paymentReference: '',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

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
            <div className="p-6 bg-forest-surface/60 border border-forest-light/30 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold flex items-center gap-2">
                <span>03. Payment Method</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Telebirr */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'telebirr' })}
                  className={`p-3 text-left border transition-all ${
                    form.paymentMethod === 'telebirr'
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider">
                    Telebirr
                  </span>
                  <span className="block text-[10px] text-cream/70 mt-0.5 font-amharic">
                    በቴሌብር ይክፈሉ
                  </span>
                </button>

                {/* CBE Birr */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cbe-birr' })}
                  className={`p-3 text-left border transition-all ${
                    form.paymentMethod === 'cbe-birr'
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider">
                    CBE Birr / Bank Transfer
                  </span>
                  <span className="block text-[10px] text-cream/70 mt-0.5 font-amharic">
                    የኢትዮጵያ ንግድ ባንክ
                  </span>
                </button>

                {/* Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'cash-on-delivery' })}
                  className={`p-3 text-left border transition-all ${
                    form.paymentMethod === 'cash-on-delivery'
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider">
                    Cash / Mobile on Delivery
                  </span>
                  <span className="block text-[10px] text-cream/70 mt-0.5">
                    Addis Ababa Doorstep Payment
                  </span>
                </button>

                {/* Chapa / Card */}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: 'chapa' })}
                  className={`p-3 text-left border transition-all ${
                    form.paymentMethod === 'chapa'
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-forest-light/40 bg-forest-dark text-cream/70 hover:border-gold/50'
                  }`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider">
                    Chapa / Online Card
                  </span>
                  <span className="block text-[10px] text-cream/70 mt-0.5">
                    Digital Payment Gateway
                  </span>
                </button>
              </div>

              {/* Dynamic Payment Instruction Box */}
              {form.paymentMethod === 'telebirr' && (
                <div className="p-4 bg-forest-dark border border-gold/40 text-xs space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-gold uppercase tracking-wider text-[11px]">
                      Telebirr Payment Instructions:
                    </span>
                    <span className="text-[10px] bg-gold/20 text-gold px-2 py-0.5 font-mono">
                      Account: {siteSettings.telebirrPhone}
                    </span>
                  </div>
                  <p className="text-cream/80 leading-relaxed font-light">
                    Send total amount of <strong className="text-gold">{formatPrice(grandTotalETB)}</strong> via Telebirr to: <strong>{siteSettings.telebirrPhone}</strong> (Merchant: {siteSettings.telebirrMerchantName}).
                  </p>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/60 mt-2 mb-1">
                      Enter Telebirr Transaction ID / Ref # (Optional if paying now):
                    </label>
                    <input
                      type="text"
                      value={form.paymentReference}
                      onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                      placeholder="e.g. TLB-984321..."
                      className="w-full bg-forest-surface border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}

              {form.paymentMethod === 'cbe-birr' && (
                <div className="p-4 bg-forest-dark border border-gold/40 text-xs space-y-2">
                  <span className="font-bold text-gold uppercase tracking-wider text-[11px] block">
                    Commercial Bank of Ethiopia (CBE) Direct Transfer:
                  </span>
                  <p className="text-cream/80 font-light">
                    Bank: <strong>Commercial Bank of Ethiopia (CBE)</strong><br />
                    Account Name: <strong>{siteSettings.cbeAccountName}</strong><br />
                    Account Number: <strong>{siteSettings.cbeAccountNumber}</strong><br />
                    Amount: <strong className="text-gold">{formatPrice(grandTotalETB)}</strong>
                  </p>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-cream/60 mt-2 mb-1">
                      Enter CBE Transfer Reference / FT Number:
                    </label>
                    <input
                      type="text"
                      value={form.paymentReference}
                      onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                      placeholder="e.g. FT2632..."
                      className="w-full bg-forest-surface border border-forest-light/40 px-3 py-1.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              )}

              {form.paymentMethod === 'cash-on-delivery' && (
                <div className="p-4 bg-forest-dark border border-gold/40 text-xs space-y-1">
                  <span className="font-bold text-gold uppercase tracking-wider text-[11px] block">
                    Cash / Telebirr on Doorstep Delivery:
                  </span>
                  <p className="text-cream/80 font-light leading-relaxed">
                    You can pay in cash or transfer via Telebirr directly to our delivery courier when your QALOS package arrives at your home or office in Addis Ababa.
                  </p>
                </div>
              )}

              {form.paymentMethod === 'chapa' && (
                <div className="p-4 bg-forest-dark border border-gold/40 text-xs space-y-1">
                  <span className="font-bold text-gold uppercase tracking-wider text-[11px] block">
                    Chapa Payment Gateway (Sandbox Ready):
                  </span>
                  <p className="text-cream/80 font-light leading-relaxed">
                    Digital card / mobile payment gateway will process securely upon order confirmation.
                  </p>
                </div>
              )}
            </div>

            {/* Action Submit */}
            <div className="space-y-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.2em] uppercase font-bold transition-all duration-300 shadow-xl flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                {isSubmitting ? (
                  <span>DISPATCHING ORDER...</span>
                ) : (
                  <span>PLACE ORDER · {formatPrice(grandTotalETB)}</span>
                )}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppInstantCheckout}
                className="w-full py-3 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.16em] uppercase font-semibold transition-all flex items-center justify-center gap-2 border border-emerald-500/40 shadow-md"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                <span>CONFIRM & COMPLETE VIA WHATSAPP CONCIERGE</span>
              </button>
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
