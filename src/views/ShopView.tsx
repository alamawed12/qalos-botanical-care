import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ShoppingBag, Eye, Star, ArrowUpDown, ArrowRight, Leaf } from 'lucide-react';

export const ShopView: React.FC = () => {
  const {
    products,
    navigate,
    addToCart,
    setQuickViewProduct,
    formatPrice,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (activeCategory === 'oil') return p.category === 'oil';
        if (activeCategory === 'mask') return p.category === 'mask';
        if (activeCategory === 'set') return p.category === 'set';
        return true;
      })
      .filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.nameAmharic.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.ingredients.some((i) => i.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceETB - b.priceETB;
        if (sortBy === 'price-desc') return b.priceETB - a.priceETB;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <div className="bg-[#102719] min-h-screen text-cream pb-24">
      {/* Shop Header Banner */}
      <div className="bg-gradient-to-b from-[#0b1b11] to-[#102719] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-forest-light/20 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-forest border border-gold/40 text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">
            <Leaf className="w-3 h-3" />
            <span>Pure Botanical Formulations</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif text-cream">
            The Botanical Collection
          </h1>
          <p className="text-sm font-amharic text-sage/80">
            የኢትዮጵያ ንጹህ የዕፅዋት የፀጉር ምርቶች
          </p>
          <p className="text-xs sm:text-sm text-cream/75 font-light max-w-xl mx-auto leading-relaxed pt-1">
            Formulated from authentic cold-pressed Ethiopian seeds, nourishing oils, and herbal powders.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Controls Bar: Pill Categories, Search Indicator, Sorting */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-forest-light/20">
          {/* Pill Category Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Products' },
              { id: 'oil', label: 'Botanical Oils' },
              { id: 'mask', label: 'Herbal Masks' },
              { id: 'set', label: 'Ritual Sets' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2 rounded-full text-xs tracking-wider uppercase font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'bg-[#B49A61] text-[#102719] shadow-md'
                    : 'bg-forest/60 text-cream/70 hover:text-white border border-forest-light/40'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-3 text-xs">
            {searchQuery && (
              <div className="flex items-center gap-2 text-xs text-gold">
                <span>Filtering: &ldquo;{searchQuery}&rdquo;</span>
                <button
                  onClick={() => setSearchQuery('')}
                  className="underline text-cream/70 hover:text-white text-[11px]"
                >
                  Clear
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-gold" />
              <span className="text-cream/60">Sort:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-forest border border-forest-light/40 text-cream text-xs py-1.5 px-3 rounded-full focus:outline-none focus:border-gold"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid: Clean 3-Column Desktop Grid & Responsive Mobile Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-8">
          {filteredProducts.map((product) => {
            const defaultSize = product.sizes[0];
            return (
              <div
                key={product.id}
                className="bg-forest-surface/70 border border-forest-light/30 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-gold/60 transition-all duration-300 group shadow-luxury hover:scale-[1.01]"
              >
                <div>
                  {/* Image Container with Badges & Hover Quick View */}
                  <div className="relative aspect-[4/3] bg-forest-dark overflow-hidden border-b border-forest-light/20">
                    <img
                      src={product.primaryImage}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Ritual Stage Badge */}
                    <span className="absolute top-3 left-3 bg-forest-dark/90 backdrop-blur-sm border border-gold/40 text-gold text-[9px] tracking-widest uppercase px-3 py-1 rounded-full font-semibold">
                      {product.ritualStage}
                    </span>

                    {/* Stock Alert */}
                    {product.stock <= 5 && product.stock > 0 && (
                      <span className="absolute top-3 right-3 bg-red-950/90 text-red-300 border border-red-500/40 text-[9px] tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                        Only {product.stock} left
                      </span>
                    )}

                    {/* Quick View Button on Hover */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                      <button
                        onClick={() => setQuickViewProduct(product)}
                        className="px-5 py-2 rounded-full bg-cream text-forest-dark text-xs font-bold tracking-wider uppercase hover:bg-white transition-all flex items-center gap-1.5 shadow-lg"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick View</span>
                      </button>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-gold tracking-widest uppercase font-semibold">
                        {defaultSize.volume || defaultSize.name}
                      </span>
                      <div className="flex items-center text-gold text-xs">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        <span className="ml-1 text-[11px] font-semibold">{product.rating}</span>
                        <span className="text-cream/50 ml-1 text-[10px]">({product.reviewCount})</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-serif text-cream group-hover:text-gold transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs font-amharic text-sage/80 mt-0.5">
                        {product.nameAmharic}
                      </p>
                    </div>

                    <p className="text-xs text-cream/70 font-light line-clamp-2 leading-relaxed">
                      {product.shortDescription}
                    </p>

                    <div className="pt-2">
                      <span className="text-xl font-serif font-bold text-gold">
                        {formatPrice(defaultSize.priceETB, defaultSize.priceUSD)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pill Buttons for Actions */}
                <div className="p-6 pt-0 grid grid-cols-2 gap-3 border-t border-forest-light/20 mt-4 pt-4">
                  <button
                    onClick={() => navigate('product-detail', product.id)}
                    className="py-2.5 px-3 rounded-full border border-cream/30 hover:border-gold hover:text-gold text-cream text-xs tracking-wider uppercase font-semibold transition-all text-center"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => addToCart(product, defaultSize, 1)}
                    disabled={!product.inStock}
                    className="py-2.5 px-3 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-wider uppercase font-bold transition-all text-center flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
