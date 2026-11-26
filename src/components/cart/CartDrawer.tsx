import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Sparkles, MessageCircle, ShieldCheck } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    siteSettings,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    cartSubtotalETB,
    cartDiscountETB,
    cartTotalETB,
    appliedPromo,
    applyPromoCode,
    placeWhatsAppOrder,
    formatPrice,
    navigate,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  if (!isCartOpen) return null;

  // Free delivery threshold configurable via Admin
  const FREE_SHIPPING_THRESHOLD = siteSettings.freeShippingThresholdETB || 3000;
  const progressPercent = Math.min(100, Math.round((cartSubtotalETB / FREE_SHIPPING_THRESHOLD) * 100));
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotalETB);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const ok = applyPromoCode(promoInput);
    if (!ok) {
      setPromoError('Invalid code. Try "BOTANICAL10"');
    } else {
      setPromoError('');
      setPromoInput('');
    }
  };

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('checkout');
  };

  // Direct WhatsApp Quick Order (logs order in Admin as well)
  const handleWhatsAppOrder = () => {
    if (cart.length === 0) return;
    const itemsText = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} (${item.selectedSize.volume || item.selectedSize.name}) x${item.quantity} = ${formatPrice(item.selectedSize.priceETB * item.quantity)}`
      )
      .join('%0A');

    const recorded = placeWhatsAppOrder({
      items: cart.map((c) => ({
        product: c.product,
        selectedSize: c.selectedSize,
        quantity: c.quantity,
      })),
      notes: 'Quick ordered from Cart Drawer via WhatsApp.',
      clearCartAfter: true,
    });

    const totalText = formatPrice(cartTotalETB);
    const msg = `Hello ${siteSettings.brandName}! I would like to place Order *#${recorded.id}*:%0A%0A${itemsText}%0A%0ATotal: ${totalText}%0A%0APlease let me know how to finalize payment and delivery. Thank you!`;
    const whatsappDigits = siteSettings.whatsappNumber.replace(/[^0-9]/g, '') || '251959631562';
    window.open(`https://wa.me/${whatsappDigits}?text=${msg}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#102719] border-l border-forest-light/30 text-cream flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-5 border-b border-forest-light/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-gold" />
              <h2 className="text-sm font-serif uppercase tracking-[0.2em] text-cream">
                Your Botanical Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-cream/70 hover:text-gold transition-colors p-1"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-[#0b1b11] px-5 py-3 border-b border-forest-light/20">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-cream/80 text-[11px] tracking-wider">
                {remainingForFree === 0 ? (
                  <span className="text-gold font-medium flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> You unlocked FREE Addis Ababa Delivery!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-gold">{formatPrice(remainingForFree)}</strong> more for Free Delivery
                  </span>
                )}
              </span>
              <span className="text-gold text-[10px] font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-forest-surface h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gold h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-16">
                <div className="w-16 h-16 rounded-full bg-forest/40 flex items-center justify-center text-gold/60">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="text-base font-serif text-cream">Your bag is currently empty</p>
                <p className="text-xs text-cream/60 max-w-xs">
                  Discover our slow botanical hair rituals and bring pure nature into your daily care.
                </p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('shop');
                  }}
                  className="px-6 py-2.5 bg-gold text-forest-dark text-xs tracking-[0.2em] uppercase font-semibold hover:bg-gold-light transition-all"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const itemTotal = item.selectedSize.priceETB * item.quantity;
                const itemTotalUSD = item.selectedSize.priceUSD * item.quantity;
                return (
                  <div
                    key={`${item.product.id}-${item.selectedSize.name}`}
                    className="flex gap-4 p-3 bg-forest-surface/40 border border-forest-light/20 rounded-none relative group"
                  >
                    {/* Thumbnail */}
                    <div className="w-20 h-24 bg-forest-dark flex-shrink-0 overflow-hidden relative border border-forest-light/30">
                      <img
                        src={item.product.primaryImage}
                        alt={item.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-serif tracking-wider text-cream font-medium">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.selectedSize.name)}
                            className="text-cream/40 hover:text-red-400 transition-colors p-0.5"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[10px] text-gold tracking-widest uppercase mt-0.5">
                          {item.selectedSize.volume || item.selectedSize.name}
                        </p>
                        <p className="text-[10px] text-cream/50 italic font-amharic">
                          {item.product.nameAmharic}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        {/* Quantity Controls */}
                        <div className="flex items-center border border-forest-light/40 bg-forest-dark">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.selectedSize.name, -1)}
                            className="p-1 hover:text-gold transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-medium text-cream">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.selectedSize.name, 1)}
                            className="p-1 hover:text-gold transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <span className="text-xs font-semibold text-gold tracking-wider">
                            {formatPrice(itemTotal, itemTotalUSD)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Actions */}
          {cart.length > 0 && (
            <div className="p-5 bg-[#0b1b11] border-t border-forest-light/30 space-y-4">
              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. BOTANICAL10)"
                  className="flex-1 bg-forest-surface border border-forest-light/40 px-3 py-1.5 text-xs text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-forest-light/40 border border-gold/40 text-gold text-xs font-medium hover:bg-gold hover:text-forest-dark transition-all"
                >
                  Apply
                </button>
              </form>
              {promoError && <p className="text-[11px] text-red-400">{promoError}</p>}
              {appliedPromo && (
                <div className="text-[11px] text-gold flex items-center justify-between">
                  <span>Applied Promo ({appliedPromo.code}):</span>
                  <span>-{appliedPromo.percent}% ({formatPrice(cartDiscountETB)})</span>
                </div>
              )}

              {/* Subtotal & Total */}
              <div className="space-y-1.5 pt-2 border-t border-forest-light/20 text-xs">
                <div className="flex justify-between text-cream/70">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotalETB)}</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between text-gold">
                    <span>Discount</span>
                    <span>-{formatPrice(cartDiscountETB)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-cream pt-1 border-t border-forest-light/20">
                  <span className="tracking-wider">Estimated Total</span>
                  <span className="text-gold tracking-wider">{formatPrice(cartTotalETB)}</span>
                </div>
                <p className="text-[10px] text-cream/50 text-right">
                  Taxes and final delivery fee calculated at checkout
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={handleCheckoutClick}
                  className="w-full py-3.5 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.18em] uppercase font-bold transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>PROCEED TO SECURE CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full py-3 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.14em] uppercase font-semibold transition-all flex items-center justify-center gap-2 border border-emerald-500/40"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>ORDER VIA WHATSAPP CONCIERGE</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[10px] text-cream/50 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                <span>Telebirr · CBE Birr · Cash on Delivery Accepted</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
