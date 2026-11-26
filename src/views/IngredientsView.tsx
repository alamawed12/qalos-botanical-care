import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Leaf, Search, ShieldCheck, Sparkles, Droplets, Heart } from 'lucide-react';
import { Ingredient } from '../types';

export const IngredientsView: React.FC = () => {
  const { ingredients, navigate } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);

  const filtered = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchCat = selectedCategory === 'all' || ing.category === selectedCategory;
      const matchSearch =
        !searchTerm.trim() ||
        ing.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ing.amharicName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ing.botanicalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ing.hairBenefits.some((b) => b.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [ingredients, selectedCategory, searchTerm]);

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-[#0b1b11] to-forest-dark py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-forest-light/20 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-forest border border-gold/40 text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">
            <Leaf className="w-3.5 h-3.5" />
            <span>Botanical Encyclopedia</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif text-cream">
            The Botanical Ingredients
          </h1>
          <p className="text-sm font-amharic text-sage/80">
            የተፈጥሮ ዕፅዋት እና ዘይቶች ማውጫ
          </p>
          <p className="text-sm text-cream/75 font-light max-w-xl mx-auto leading-relaxed pt-2">
            Every bottle and pouch is formulated strictly with unprocessed, cold-pressed plant seeds, flowers, barks, and leaves. 
            Ground in generational wisdom, formulated for modern luxury.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-forest-light/20">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Botanicals' },
              { id: 'Botanical Seed', label: 'Seeds & Grains' },
              { id: 'Herbal Powder', label: 'Herbal Flowers' },
              { id: 'Aromatic Spice', label: 'Aromatic Spices' },
              { id: 'Oil', label: 'Nourishing Oils' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs tracking-wider uppercase font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gold text-forest-dark font-bold'
                    : 'bg-forest/60 text-cream/70 hover:text-white border border-forest-light/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gold/70" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search botanical (e.g. Fenugreek, Tikur Azmud)..."
              className="w-full bg-forest border border-forest-light/40 text-xs py-2 pl-9 pr-3 text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
            />
          </div>
        </div>

        {/* Botanical Ingredients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-10">
          {filtered.map((ing) => (
            <div
              key={ing.id}
              className="bg-forest-surface/70 border border-forest-light/30 flex flex-col justify-between hover:border-gold/60 transition-all duration-300 group overflow-hidden shadow-luxury"
            >
              <div>
                {/* Image Frame */}
                <div className="relative aspect-[16/10] bg-forest-dark overflow-hidden border-b border-forest-light/20">
                  <img
                    src={ing.image}
                    alt={ing.commonName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 bg-forest-dark/90 backdrop-blur-sm border border-gold/40 text-gold text-[9px] tracking-widest uppercase px-2.5 py-1">
                    {ing.category}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-2xl font-serif text-cream group-hover:text-gold transition-colors">
                      {ing.commonName}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-amharic text-sage/90 font-medium">
                        {ing.amharicName}
                      </span>
                      <span className="text-forest-light">•</span>
                      <span className="text-[11px] italic text-cream/50 font-serif">
                        {ing.botanicalName}
                      </span>
                    </div>
                  </div>

                  {/* Nutrients Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ing.keyNutrients.map((nut, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-forest-dark text-gold/90 border border-forest-light/30 text-[10px] tracking-wide"
                      >
                        {nut}
                      </span>
                    ))}
                  </div>

                  {/* Hair Benefits */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] uppercase tracking-widest text-gold font-bold block">
                      Hair Wellness Benefits:
                    </span>
                    <ul className="space-y-1 text-xs text-cream/75 font-light">
                      {ing.hairBenefits.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-gold mt-1">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Traditional Wisdom */}
                  <div className="p-3 bg-forest-dark/70 border-l-2 border-gold/60 text-xs text-cream/70 font-light leading-relaxed">
                    <span className="text-[10px] font-semibold text-gold block uppercase tracking-wider mb-0.5">
                      Ethiopian Heritage Context:
                    </span>
                    {ing.traditionalEthiopianWisdom}
                  </div>
                </div>
              </div>

              {/* Formulation Role Footer */}
              <div className="p-6 pt-0 border-t border-forest-light/20 mt-4 pt-4 text-xs text-cream/60 flex items-center justify-between">
                <span className="text-[11px] text-cream/50 italic">
                  Featured in QALOS formulas
                </span>
                <button
                  onClick={() => navigate('shop')}
                  className="text-gold hover:underline text-[11px] uppercase tracking-wider font-semibold"
                >
                  Shop Products →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Clean Beauty Integrity Manifesto */}
        <div className="mt-20 p-8 sm:p-12 bg-forest border border-gold/40 text-cream relative">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <ShieldCheck className="w-10 h-10 text-gold mx-auto" />
            <h3 className="text-2xl sm:text-3xl font-serif text-cream">
              Our Clean Botanical Promise
            </h3>
            <p className="text-xs sm:text-sm text-cream/80 font-light leading-relaxed">
              We never use synthetic mineral oils, petroleum byproducts, silicones, sulfates, artificial dyes, 
              or synthetic chemical fragrances. Every hue and fragrance comes purely from the whole seeds, flowers, 
              and steam-distilled botanicals harvested with care.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-gold uppercase tracking-widest font-semibold">
              <span>Zero Silicones</span>
              <span>•</span>
              <span>No Mineral Oil</span>
              <span>•</span>
              <span>No Synthetic Fragrance</span>
              <span>•</span>
              <span>Cruelty-Free</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
