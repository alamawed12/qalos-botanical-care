import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Sparkles, ArrowRight, Droplets, Clock, Calendar, CheckCircle2, Leaf, ShoppingBag } from 'lucide-react';

export const RitualView: React.FC = () => {
  const { products, navigate, addToCart, formatPrice } = useStore();

  const [hairType, setHairType] = useState<'4c' | '3b' | 'fine'>('4c');
  const [washFrequency, setWashFrequency] = useState<'weekly' | 'biweekly'>('weekly');

  const beforeOil = products.find((p) => p.id === 'before-wash-hair-oil') || products[0];
  const herbalMask = products.find((p) => p.id === 'herbal-hair-mask') || products[1];
  const afterOil = products.find((p) => p.id === 'after-wash-hair-oil') || products[2];

  const recommendations = {
    '4c': {
      title: 'Coils 4A – 4C (High Density & Arid Texture)',
      preWashDose: '8 – 10 mL along partings',
      preWashDuration: '60 minutes or overnight sleep cap',
      maskRecipe: '3 tbsp Herbal Mask powder + warm water + 1 tbsp Before-Wash Oil',
      maskTime: '45 minutes with heat or shower cap',
      afterWashDose: '4 – 6 drops to lock in moisture',
      advice: 'Textured coils thrive on pre-shampoo saturation. Do not skip the overnight option during dry seasons in Addis Ababa.'
    },
    '3b': {
      title: 'Curls 3A – 3C (Medium Density & Springy Curls)',
      preWashDose: '5 – 7 mL focused on roots and mid-lengths',
      preWashDuration: '30 – 45 minutes before wash',
      maskRecipe: '2.5 tbsp Herbal Mask powder + warm green tea or chamomile water',
      maskTime: '30 minutes',
      afterWashDose: '3 – 4 drops focused on ends',
      advice: 'Focus the Before-Wash oil on your scalp parting, allowing the natural cinnamon and black seed to invigorate roots.'
    },
    'fine': {
      title: 'Waves & Fine Hair (Low Porosity / Lightweight Needs)',
      preWashDose: '3 – 4 mL applied gently to scalp only',
      preWashDuration: '20 – 30 minutes before shampoo',
      maskRecipe: '1.5 tbsp Herbal Mask powder + warm filtered water (thin consistency)',
      maskTime: '20 minutes',
      afterWashDose: '1 – 2 drops on damp ends only',
      advice: 'Rinse thoroughly with lukewarm water to maintain airy volume while benefiting from pure botanical strength.'
    }
  };

  const currentRec = recommendations[hairType];

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-[#0b1b11] to-forest-dark py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-forest-light/20 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest border border-gold/40 text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mindful Hair Wellness</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif text-cream">
            The Three-Step Botanical Ceremony
          </h1>
          <p className="text-sm font-amharic text-sage/80">
            የ 3 ደረጃ የተፈጥሮ ፀጉር ክብካቤ ስርዓት
          </p>
          <p className="text-sm text-cream/75 font-light max-w-xl mx-auto leading-relaxed pt-2">
            In Ethiopian culture, hair care is never rushed. Explore our step-by-step wash day sequence and calculate your customized formula dosage.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        
        {/* Interactive Dosage Calculator */}
        <div className="p-6 sm:p-10 bg-forest border border-gold/40 shadow-2xl">
          <div className="max-w-2xl mb-8 space-y-2">
            <span className="text-[10px] font-bold text-gold tracking-widest uppercase block">
              Personalized Calibration
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-cream">
              Calculate Your Ritual Dosage
            </h2>
            <p className="text-xs text-cream/75 font-light">
              Select your curl pattern to generate exact botanical measurements calibrated by our Ethiopian formulation team.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={() => setHairType('4c')}
              className={`px-4 py-2.5 text-xs tracking-wider uppercase font-semibold transition-all ${
                hairType === '4c'
                  ? 'bg-gold text-forest-dark'
                  : 'bg-forest-dark/80 text-cream/70 border border-forest-light/40 hover:border-gold'
              }`}
            >
              Coils (4A – 4C)
            </button>
            <button
              onClick={() => setHairType('3b')}
              className={`px-4 py-2.5 text-xs tracking-wider uppercase font-semibold transition-all ${
                hairType === '3b'
                  ? 'bg-gold text-forest-dark'
                  : 'bg-forest-dark/80 text-cream/70 border border-forest-light/40 hover:border-gold'
              }`}
            >
              Curls (3A – 3C)
            </button>
            <button
              onClick={() => setHairType('fine')}
              className={`px-4 py-2.5 text-xs tracking-wider uppercase font-semibold transition-all ${
                hairType === 'fine'
                  ? 'bg-gold text-forest-dark'
                  : 'bg-forest-dark/80 text-cream/70 border border-forest-light/40 hover:border-gold'
              }`}
            >
              Waves & Fine Hair
            </button>
          </div>

          {/* Results Grid */}
          <div className="p-6 bg-forest-dark border border-gold/30 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <span className="text-[10px] text-gold tracking-widest uppercase font-bold block">
                Step 1: Pre-Wash Oil
              </span>
              <p className="text-base font-serif text-cream">{currentRec.preWashDose}</p>
              <p className="text-xs text-cream/70 font-light flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-gold" />
                <span>{currentRec.preWashDuration}</span>
              </p>
            </div>

            <div className="space-y-2 border-t md:border-t-0 md:border-l border-forest-light/20 pt-4 md:pt-0 md:pl-6">
              <span className="text-[10px] text-gold tracking-widest uppercase font-bold block">
                Step 2: Herbal Mask Recipe
              </span>
              <p className="text-xs text-cream/90 font-medium leading-relaxed">{currentRec.maskRecipe}</p>
              <p className="text-xs text-cream/70 font-light flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-gold" />
                <span>{currentRec.maskTime}</span>
              </p>
            </div>

            <div className="space-y-2 border-t md:border-t-0 md:border-l border-forest-light/20 pt-4 md:pt-0 md:pl-6">
              <span className="text-[10px] text-gold tracking-widest uppercase font-bold block">
                Step 3: After-Wash Sealing
              </span>
              <p className="text-base font-serif text-cream">{currentRec.afterWashDose}</p>
              <p className="text-[11px] text-sage/90 italic pt-1">{currentRec.advice}</p>
            </div>
          </div>
        </div>

        {/* The 3 Sequential Steps */}
        <div className="space-y-12">
          {/* Step 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 bg-forest-surface/50 border border-forest-light/30">
            <div className="lg:col-span-4 aspect-[4/3] bg-forest-dark overflow-hidden border border-gold/20">
              <img
                src="/images/before-wash-oil-botanical.jpg"
                alt="Step 1 Pre-Wash"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gold tracking-[0.25em] uppercase">
                  PHASE 01 · FOUNDATION
                </span>
                <span className="text-xs font-serif text-gold italic">
                  &ldquo;The ritual begins before the water.&rdquo;
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif text-cream">
                Before-Wash Hair Oil Scalp Saturation
              </h3>
              <p className="text-xs sm:text-sm text-cream/80 font-light leading-relaxed">
                Water expands the hair cortex and strips natural lipid barriers. By applying our precision-nozzle 
                botanical oil along your partings prior to shampooing, the fenugreek and black seed penetrate the lipid layers, 
                shielding strands from hygral fatigue and breakage during washing.
              </p>
              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => addToCart(beforeOil, beforeOil.sizes[0], 1)}
                  className="px-5 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light transition-all flex items-center gap-2"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add Step 1 to Cart ({formatPrice(beforeOil.priceETB)})</span>
                </button>
                <button
                  onClick={() => navigate('product-detail', beforeOil.id)}
                  className="text-xs text-cream/70 hover:text-gold uppercase tracking-wider underline"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 bg-forest-surface/50 border border-forest-light/30">
            <div className="lg:col-span-4 aspect-[4/3] bg-forest-dark overflow-hidden border border-gold/20">
              <img
                src="/images/herbal-hair-mask-label.jpg"
                alt="Step 2 Herbal Mask"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gold tracking-[0.25em] uppercase">
                  PHASE 02 · INTENSIVE REPAIR
                </span>
                <span className="text-xs font-serif text-gold italic">
                  &ldquo;Once a week. Nothing rushed.&rdquo;
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif text-cream">
                Freshly Mixed Herbal Hair Mask Ceremony
              </h3>
              <p className="text-xs sm:text-sm text-cream/80 font-light leading-relaxed">
                We refuse to pre-dilute our herbal mask with synthetic preservatives. In your favorite bowl, 
                blend 2–3 tablespoons of pure powder with warm water, tea, or yogurt. Allow the botanical mucilage 
                to bloom for 10 minutes, then coat damp hair root-to-tip. Relax for 30–45 minutes while the hibiscus, 
                clove, and fenugreek restore curl elasticity.
              </p>
              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => addToCart(herbalMask, herbalMask.sizes[0], 1)}
                  className="px-5 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light transition-all flex items-center gap-2"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add Step 2 to Cart ({formatPrice(herbalMask.priceETB)})</span>
                </button>
                <button
                  onClick={() => navigate('product-detail', herbalMask.id)}
                  className="text-xs text-cream/70 hover:text-gold uppercase tracking-wider underline"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-8 bg-forest-surface/50 border border-forest-light/30">
            <div className="lg:col-span-4 aspect-[4/3] bg-forest-dark overflow-hidden border border-gold/20">
              <img
                src="/images/after-wash-oil-label.jpg"
                alt="Step 3 After-Wash Oil"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gold tracking-[0.25em] uppercase">
                  PHASE 03 · RADIANT SEAL
                </span>
                <span className="text-xs font-serif text-gold italic">
                  &ldquo;Finishing & Sealing Step.&rdquo;
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif text-cream">
                After-Wash Hair Oil Weightless Satin Finish
              </h3>
              <p className="text-xs sm:text-sm text-cream/80 font-light leading-relaxed">
                Towel dry gently. Using the surgical glass pipette, dispense 2–4 drops into your palms, 
                warm gently, and smooth over damp lengths. Virgin coconut oil locks in water molecules, 
                French lavender soothes the senses, and steam-distilled cinnamon bark defends against frizz.
              </p>
              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={() => addToCart(afterOil, afterOil.sizes[0], 1)}
                  className="px-5 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-wider font-bold hover:bg-gold-light transition-all flex items-center gap-2"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add Step 3 to Cart ({formatPrice(afterOil.priceETB)})</span>
                </button>
                <button
                  onClick={() => navigate('product-detail', afterOil.id)}
                  className="text-xs text-cream/70 hover:text-gold uppercase tracking-wider underline"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
