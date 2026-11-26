import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  ShoppingBag,
  MessageCircle,
  Star,
  Check,
  ShieldCheck,
  Leaf,
  ChevronDown,
  ChevronUp,
  Share2,
  ArrowLeft,
  Sparkles,
  Droplets,
  Clock,
  Heart,
} from 'lucide-react';
import { ProductSize } from '../types';

export const ProductDetailView: React.FC = () => {
  const {
    products,
    siteSettings,
    selectedProductId,
    addToCart,
    placeWhatsAppOrder,
    formatPrice,
    navigate,
    showNotification,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Tab / Accordion states
  const [openSection, setOpenSection] = useState<'ingredients' | 'directions' | 'dosage' | 'caution' | 'ritual'>('directions');

  const currentSize: ProductSize = product.sizes[selectedSizeIndex] || product.sizes[0];
  const activeImage = product.galleryImages[activeImageIndex] || product.primaryImage;

  const handleAddToCart = () => {
    addToCart(product, currentSize, quantity);
  };

  const handleWhatsAppOrder = () => {
    const recorded = placeWhatsAppOrder({
      items: [{ product, selectedSize: currentSize, quantity }],
      notes: 'Quick ordered from Product Detail page via WhatsApp.',
    });
    const totalFormatted = formatPrice(currentSize.priceETB * quantity, currentSize.priceUSD * quantity);
    const msg = `Hello ${siteSettings.brandName}! I would like to place Order *#${recorded.id}*:%0A%0AProduct: ${product.name} (${product.nameAmharic})%0ASize: ${currentSize.volume || currentSize.name}%0AQuantity: ${quantity}%0ATotal: ${totalFormatted}%0A%0APlease let me know how to proceed with payment (Telebirr/CBE) and delivery in Ethiopia. Thank you!`;
    const whatsappDigits = siteSettings.whatsappNumber.replace(/[^0-9]/g, '') || '251959631562';
    window.open(`https://wa.me/${whatsappDigits}?text=${msg}`, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${product.name} | QALOS Botanical Care`,
        text: product.shortDescription,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showNotification('Product link copied to clipboard.');
    }
  };

  // Related products from other ritual stages
  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Top Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-b border-forest-light/20 flex items-center justify-between text-xs text-cream/60">
        <button
          onClick={() => navigate('shop')}
          className="flex items-center gap-1.5 hover:text-gold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shop Collection</span>
        </button>
        <div className="flex items-center gap-2">
          <span>Home</span>
          <span>/</span>
          <span>Shop</span>
          <span>/</span>
          <span className="text-gold font-medium">{product.name}</span>
        </div>
      </div>

      {/* Main Product Showcase Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Left Column: Gallery (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Featured Image Frame */}
            <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-[#0b1b11] border border-forest-light/40 overflow-hidden shadow-2xl">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover transition-all duration-500 hover:scale-105"
              />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <span className="bg-forest-dark/90 border border-gold/40 text-gold text-[10px] tracking-widest uppercase px-3 py-1 font-semibold backdrop-blur-sm">
                  {product.ritualStage}
                </span>
                {product.badge && (
                  <span className="bg-forest/90 border border-forest-light/50 text-cream text-[10px] tracking-widest uppercase px-3 py-1 backdrop-blur-sm">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Slogan Pill */}
              <div className="absolute bottom-4 left-4 bg-forest-dark/90 backdrop-blur-md border border-forest-light/30 px-3 py-1.5 text-xs text-gold italic font-serif">
                &ldquo;{product.tagline}&rdquo;
              </div>
            </div>

            {/* Thumbnail Strip */}
            {product.galleryImages.length > 1 && (
              <div className="flex gap-3">
                {product.galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 sm:w-24 sm:h-24 bg-[#0b1b11] border overflow-hidden transition-all duration-200 ${
                      activeImageIndex === idx
                        ? 'border-gold scale-105 shadow-md'
                        : 'border-forest-light/30 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Packaging Guarantee Banner */}
            <div className="p-4 bg-forest-surface/40 border border-forest-light/30 flex items-center justify-between text-xs text-cream/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
                <span>{product.packagingDetails}</span>
              </div>
              <button
                onClick={handleShare}
                className="text-cream/60 hover:text-gold flex items-center gap-1 transition-colors"
                title="Share product"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Share</span>
              </button>
            </div>
          </div>

          {/* Right Column: Purchasing & Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-semibold text-gold tracking-[0.25em] uppercase block mb-1">
                {product.ritualStage}
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif text-cream">
                {product.name}
              </h1>
              <p className="text-base font-amharic text-sage/90 font-medium mt-1">
                {product.nameAmharic}
              </p>
              <p className="text-xs font-semibold tracking-wider uppercase text-gold/90 mt-2">
                {product.subtitle}
              </p>
            </div>

            {/* Rating & Review Counter */}
            <div className="flex items-center gap-3 py-1">
              <div className="flex items-center text-gold">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold" />
                ))}
              </div>
              <span className="text-sm font-semibold text-cream">{product.rating}</span>
              <span className="text-cream/50 text-xs">({product.reviewCount} customer reviews)</span>
            </div>

            {/* Price (Editable in Admin!) */}
            <div className="py-2 border-y border-forest-light/20 flex items-baseline gap-4">
              <span className="text-3xl font-serif font-bold text-gold">
                {formatPrice(currentSize.priceETB, currentSize.priceUSD)}
              </span>
              <span className="text-xs text-cream/60">
                Inclusive of all Ethiopian taxes
              </span>
            </div>

            {/* Short Narrative Description */}
            <p className="text-sm text-cream/80 font-light leading-relaxed">
              {product.fullDescription}
            </p>

            {/* Available Sizes Selector */}
            {product.sizes.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs">
                  <span className="uppercase tracking-wider font-semibold text-cream/80">
                    Available Size / Format:
                  </span>
                  <span className="text-gold font-medium">{currentSize.volume || currentSize.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {product.sizes.map((sz, idx) => (
                    <button
                      key={sz.name}
                      onClick={() => setSelectedSizeIndex(idx)}
                      className={`p-3 text-left border transition-all ${
                        selectedSizeIndex === idx
                          ? 'border-gold bg-gold/15 text-gold'
                          : 'border-forest-light/40 bg-forest-surface/30 text-cream/70 hover:border-gold/50'
                      }`}
                    >
                      <span className="block text-xs font-semibold uppercase tracking-wider">
                        {sz.name}
                      </span>
                      <span className="block text-[11px] text-cream/80 mt-0.5">
                        {sz.volume}
                      </span>
                      <span className="block text-xs font-serif font-bold text-gold mt-1">
                        {formatPrice(sz.priceETB, sz.priceUSD)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Stock Status */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center border border-forest-light/40 bg-forest-surface">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-cream/80 hover:text-gold transition-colors"
                >
                  -
                </button>
                <span className="px-4 text-xs font-bold text-cream">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-2 text-cream/80 hover:text-gold transition-colors"
                >
                  +
                </button>
              </div>

              <div className="text-xs">
                {product.stock > 0 ? (
                  <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                    <Check className="w-4 h-4" /> Freshly bottled · In Stock ({product.stock} units)
                  </span>
                ) : (
                  <span className="text-red-400 font-medium">Temporarily out of stock</span>
                )}
              </div>
            </div>

            {/* CTAs: Add to Cart & WhatsApp Direct Ordering */}
            <div className="space-y-3 pt-3">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="w-full py-4 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.2em] uppercase font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  ADD TO CART · {formatPrice(currentSize.priceETB * quantity, currentSize.priceUSD * quantity)}
                </span>
              </button>

              <button
                onClick={handleWhatsAppOrder}
                className="w-full py-3.5 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.16em] uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2 border border-emerald-500/40 shadow-md"
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                <span>ORDER VIA WHATSAPP (CONCIERGE)</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 grid grid-cols-3 gap-2 border-t border-forest-light/20 text-center text-[10px] text-cream/70 uppercase tracking-wider">
              <div className="p-2 bg-forest-surface/40">
                <Leaf className="w-3.5 h-3.5 text-gold mx-auto mb-1" />
                <span>100% Botanical</span>
              </div>
              <div className="p-2 bg-forest-surface/40">
                <Heart className="w-3.5 h-3.5 text-gold mx-auto mb-1" />
                <span>Made in Ethiopia</span>
              </div>
              <div className="p-2 bg-forest-surface/40">
                <Sparkles className="w-3.5 h-3.5 text-gold mx-auto mb-1" />
                <span>Zero Synthetics</span>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            PRODUCT LABEL SPECIFICATIONS ACCORDION / TABS
            ===================================================================== */}
        <div className="mt-16 pt-12 border-t border-forest-light/30">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[11px] font-semibold text-gold tracking-[0.3em] uppercase block">
              Official Product Label Specifications
            </span>
            <h3 className="text-2xl sm:text-3xl font-serif text-cream mt-1">
              Complete Formulation & Ritual Guide
            </h3>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            
            {/* 1. Directions for Use (English & Amharic) */}
            <div className="bg-forest-surface/50 border border-forest-light/30">
              <button
                onClick={() => setOpenSection(openSection === 'directions' ? ('' as any) : 'directions')}
                className="w-full p-5 text-left flex items-center justify-between hover:text-gold transition-colors"
              >
                <span className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
                  Directions for Use (English & አማርኛ)
                </span>
                {openSection === 'directions' ? <ChevronUp className="w-4 h-4 text-gold" /> : <ChevronDown className="w-4 h-4 text-cream/60" />}
              </button>
              {openSection === 'directions' && (
                <div className="p-5 pt-0 space-y-4 text-xs text-cream/80 border-t border-forest-light/20 animate-fadeIn">
                  <div>
                    <h5 className="font-semibold text-gold uppercase tracking-wider text-[11px] mb-1">
                      English Instructions:
                    </h5>
                    <p className="leading-relaxed font-light">{product.directionsEN}</p>
                  </div>
                  <div className="pt-2 border-t border-forest-light/20">
                    <h5 className="font-semibold text-gold uppercase tracking-wider text-[11px] mb-1 font-amharic">
                      አጠቃቀም (Directions in Amharic):
                    </h5>
                    <p className="leading-relaxed font-amharic text-sage/90">{product.directionsAM}</p>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Authentic Ingredients */}
            <div className="bg-forest-surface/50 border border-forest-light/30">
              <button
                onClick={() => setOpenSection(openSection === 'ingredients' ? ('' as any) : 'ingredients')}
                className="w-full p-5 text-left flex items-center justify-between hover:text-gold transition-colors"
              >
                <span className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
                  Full Botanical Ingredients
                </span>
                {openSection === 'ingredients' ? <ChevronUp className="w-4 h-4 text-gold" /> : <ChevronDown className="w-4 h-4 text-cream/60" />}
              </button>
              {openSection === 'ingredients' && (
                <div className="p-5 pt-0 space-y-3 text-xs text-cream/80 border-t border-forest-light/20 animate-fadeIn">
                  <p className="text-[11px] text-cream/60 italic">
                    Formulated with cold-pressed natural seeds, botanical oils, and dried herbal extracts as printed on the brand packaging:
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {product.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-center gap-2 p-2 bg-forest-dark/60 border border-forest-light/20">
                        <Leaf className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                        <span className="text-cream/90 font-medium">{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 3. Hair Type Dosage Guide */}
            {product.hairTypeGuide && (
              <div className="bg-forest-surface/50 border border-forest-light/30">
                <button
                  onClick={() => setOpenSection(openSection === 'dosage' ? ('' as any) : 'dosage')}
                  className="w-full p-5 text-left flex items-center justify-between hover:text-gold transition-colors"
                >
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
                    How Much To Use (Hair Type Dosage Guide)
                  </span>
                  {openSection === 'dosage' ? <ChevronUp className="w-4 h-4 text-gold" /> : <ChevronDown className="w-4 h-4 text-cream/60" />}
                </button>
                {openSection === 'dosage' && (
                  <div className="p-5 pt-0 space-y-3 text-xs text-cream/80 border-t border-forest-light/20 animate-fadeIn">
                    <p className="text-[11px] text-cream/60">
                      Dosage calibrated to deliver optimal saturation without weighing hair down:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {product.hairTypeGuide.map((ht, idx) => (
                        <div key={idx} className="p-3 bg-forest-dark/70 border border-gold/30">
                          <h6 className="text-[11px] font-bold uppercase tracking-wider text-gold">
                            {ht.type}
                          </h6>
                          <p className="text-xs text-cream/90 mt-1 font-medium">{ht.dosage}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. Caution and Storage Information */}
            <div className="bg-forest-surface/50 border border-forest-light/30">
              <button
                onClick={() => setOpenSection(openSection === 'caution' ? ('' as any) : 'caution')}
                className="w-full p-5 text-left flex items-center justify-between hover:text-gold transition-colors"
              >
                <span className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
                  Caution & Storage Information
                </span>
                {openSection === 'caution' ? <ChevronUp className="w-4 h-4 text-gold" /> : <ChevronDown className="w-4 h-4 text-cream/60" />}
              </button>
              {openSection === 'caution' && (
                <div className="p-5 pt-0 space-y-2 text-xs text-cream/80 border-t border-forest-light/20 animate-fadeIn">
                  <p className="leading-relaxed font-light">{product.caution}</p>
                  <p className="text-[11px] text-gold pt-2 border-t border-forest-light/20">
                    Made in Ethiopia · Customer Care: +251 959 631 562 · info@qalosnaturals.com
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Complete the Ritual Recommendations */}
        <div className="mt-20 pt-12 border-t border-forest-light/30">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-[11px] font-semibold text-gold tracking-widest uppercase block">
                Holistic Hair Ceremony
              </span>
              <h3 className="text-2xl font-serif text-cream">
                Complete The Botanical Ritual
              </h3>
            </div>
            <button
              onClick={() => navigate('shop')}
              className="text-xs font-semibold text-gold hover:underline uppercase tracking-wider"
            >
              View All Products →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                onClick={() => navigate('product-detail', rel.id)}
                className="p-4 bg-forest-surface/40 border border-forest-light/30 hover:border-gold cursor-pointer transition-all duration-300 group"
              >
                <div className="aspect-[4/3] bg-forest-dark overflow-hidden mb-3 border border-forest-light/20">
                  <img
                    src={rel.primaryImage}
                    alt={rel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <span className="text-[9px] uppercase tracking-widest text-gold font-semibold block">
                  {rel.ritualStage}
                </span>
                <h4 className="text-base font-serif text-cream group-hover:text-gold transition-colors mt-0.5">
                  {rel.name}
                </h4>
                <p className="text-xs font-serif font-bold text-gold mt-1">
                  {formatPrice(rel.priceETB, rel.priceUSD)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
