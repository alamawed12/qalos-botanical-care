import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Check, ShoppingBag, MessageCircle, Star, ArrowRight, ShieldCheck, Leaf } from 'lucide-react';
import { ProductSize } from '../../types';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    siteSettings,
    addToCart,
    placeWhatsAppOrder,
    formatPrice,
    navigate,
  } = useStore();

  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!quickViewProduct) return null;

  const currentSize: ProductSize = quickViewProduct.sizes[selectedSizeIndex] || quickViewProduct.sizes[0];
  const activeImage = quickViewProduct.galleryImages[activeImageIndex] || quickViewProduct.primaryImage;

  const handleAddToCart = () => {
    addToCart(quickViewProduct, currentSize, quantity);
    setQuickViewProduct(null);
  };

  const handleWhatsAppBuy = () => {
    const recorded = placeWhatsAppOrder({
      items: [{ product: quickViewProduct, selectedSize: currentSize, quantity }],
      notes: 'Quick ordered from Quick View Modal via WhatsApp.',
    });
    const text = `Hello ${siteSettings.brandName}! I want to place Order #${recorded.id}: ${quickViewProduct.name} (${currentSize.volume || currentSize.name}) x${quantity} for ${formatPrice(currentSize.priceETB * quantity)}.`;
    const whatsappDigits = siteSettings.whatsappNumber.replace(/[^0-9]/g, '') || '251959631562';
    window.open(`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleFullDetails = () => {
    const id = quickViewProduct.id;
    setQuickViewProduct(null);
    navigate('product-detail', id);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative bg-[#102719] border border-forest-light/40 text-cream max-w-3xl w-full p-6 sm:p-8 shadow-2xl z-10 overflow-hidden">
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 text-cream/60 hover:text-gold p-1 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Gallery / Image */}
          <div className="space-y-3">
            <div className="w-full h-72 sm:h-80 bg-forest-dark border border-forest-light/30 overflow-hidden relative">
              <img
                src={activeImage}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover transition-all duration-300"
              />
              {quickViewProduct.badge && (
                <span className="absolute top-3 left-3 bg-forest-dark/90 border border-gold/40 text-gold text-[10px] tracking-widest uppercase px-2.5 py-1">
                  {quickViewProduct.badge}
                </span>
              )}
            </div>

            {/* Thumbnail switcher if multiple images */}
            {quickViewProduct.galleryImages.length > 1 && (
              <div className="flex gap-2">
                {quickViewProduct.galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-14 h-14 border overflow-hidden transition-all ${
                      activeImageIndex === idx ? 'border-gold scale-105' : 'border-forest-light/30 opacity-60'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-semibold text-gold tracking-widest uppercase block mb-1">
                {quickViewProduct.ritualStage}
              </span>
              <h3 className="text-xl sm:text-2xl font-serif text-cream">
                {quickViewProduct.name}
              </h3>
              <p className="text-xs text-cream/70 font-amharic italic mt-0.5">
                {quickViewProduct.nameAmharic}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl font-serif font-bold text-gold">
                {formatPrice(currentSize.priceETB, currentSize.priceUSD)}
              </span>
              <div className="flex items-center text-gold/90 text-xs">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                <span className="ml-1 font-semibold">{quickViewProduct.rating}</span>
                <span className="text-cream/50 ml-1">({quickViewProduct.reviewCount} reviews)</span>
              </div>
            </div>

            <p className="text-xs text-cream/80 font-light leading-relaxed">
              {quickViewProduct.shortDescription}
            </p>

            {/* Sizes */}
            {quickViewProduct.sizes.length > 1 && (
              <div className="space-y-2 pt-1">
                <label className="text-[11px] uppercase tracking-wider text-cream/70 block">
                  Select Size:
                </label>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((s, idx) => (
                    <button
                      key={s.name}
                      onClick={() => setSelectedSizeIndex(idx)}
                      className={`px-3 py-1.5 text-xs border tracking-wider transition-all ${
                        selectedSizeIndex === idx
                          ? 'border-gold bg-gold/15 text-gold font-medium'
                          : 'border-forest-light/40 text-cream/70 hover:border-gold/50'
                      }`}
                    >
                      {s.volume || s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-center border border-forest-light/40 bg-forest-dark">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-cream/80 hover:text-gold"
                >
                  -
                </button>
                <span className="px-3 text-xs font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-1.5 text-cream/80 hover:text-gold"
                >
                  +
                </button>
              </div>

              <span className="text-[11px] text-cream/60">
                {quickViewProduct.stock > 0 ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> In stock ({quickViewProduct.stock} available)
                  </span>
                ) : (
                  <span className="text-red-400">Sold out</span>
                )}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={!quickViewProduct.inStock}
                className="w-full py-3 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.18em] uppercase font-bold transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ADD TO BAG · {formatPrice(currentSize.priceETB * quantity, currentSize.priceUSD * quantity)}</span>
              </button>

              <button
                onClick={handleWhatsAppBuy}
                className="w-full py-2.5 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.14em] uppercase font-semibold transition-all flex items-center justify-center gap-2 border border-emerald-500/40"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                <span>ORDER VIA WHATSAPP</span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-forest-light/20 text-xs">
              <div className="flex items-center gap-1.5 text-cream/60 text-[11px]">
                <Leaf className="w-3.5 h-3.5 text-gold" />
                <span>100% Ethiopian Botanicals</span>
              </div>
              <button
                onClick={handleFullDetails}
                className="text-gold hover:underline flex items-center gap-1 text-[11px] tracking-wider uppercase font-semibold"
              >
                <span>Full Details & Ingredients</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
