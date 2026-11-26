import React from 'react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { Leaf, Heart, ShieldCheck, Sparkles, ArrowRight, Compass, Sun, Droplets } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Editorial Hero Header */}
      <div className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-forest-light/20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1b11] via-[#102719] to-[#193522] z-0" />
        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <BrandLogo size="lg" variant="gold" showSubtitle={true} showAmharic={true} />
          <h1 className="text-4xl sm:text-6xl font-serif text-cream leading-tight">
            Ritual-Driven, Plant-Based Hair Care Rooted in Ethiopian Heritage
          </h1>
          <p className="text-base sm:text-lg text-cream/75 font-light max-w-2xl mx-auto leading-relaxed">
            Bridging ancestral herbal preparations with international clean beauty standards.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-24">
        
        {/* Section 1: The Brand Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-semibold text-gold tracking-[0.3em] uppercase block">
              Chapter 01 · Origin
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-cream">
              The Genesis of QALOS
            </h2>
            <div className="space-y-4 text-cream/80 text-sm font-light leading-relaxed">
              <p>
                QALOS was born in Addis Ababa out of deep reverence for Ethiopia’s ancestral plant wisdom. 
                For centuries across the highland plateaus and fertile valleys, women and families have prepared 
                hair wellness elixirs using cold-pressed black seeds (Tikur Azmud), soaked fenugreek mucilage (Abish), 
                and aromatic herbs like clove and bay leaf.
              </p>
              <p>
                In today&apos;s fast-paced world, modern hair care has increasingly traded intentional botanical 
                nourishment for quick chemical fixes—leaving textured, curly, and dry hair vulnerable to damage, 
                breakage, and environmental stress.
              </p>
              <p>
                QALOS was founded to restore hair wellness as a mindful ceremony: unhurried, pure, and deeply connected 
                to nature.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="border border-gold/40 p-3 bg-forest shadow-2xl">
              <div className="aspect-[4/3] overflow-hidden bg-forest-dark">
                <img
                  src="/images/before-wash-oil-botanical.jpg"
                  alt="QALOS Botanical Heritage"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 text-[11px] text-cream/60 flex justify-between">
                <span className="text-gold font-medium">Addis Ababa, Ethiopia</span>
                <span>Cold-Pressed Botanical Extraction</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Brand Philosophy & The Core Mottos */}
        <div className="p-8 sm:p-14 bg-forest border border-gold/30 relative">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <span className="text-xs font-semibold text-gold tracking-[0.3em] uppercase block">
              Chapter 02 · Philosophy
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-cream">
              The Architecture of Slow Hair Care
            </h2>
            <p className="text-sm text-cream/80 font-light leading-relaxed">
              Rather than promoting quick cosmetic fixes, QALOS frames hair care as a mindful, unhurried routine. 
              Our formulas are anchored around two timeless on-pack principles:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 text-left">
              <div className="p-6 bg-forest-dark/80 border-l-2 border-gold space-y-2">
                <h3 className="font-serif text-xl text-gold italic">
                  &ldquo;The ritual begins before the water.&rdquo;
                </h3>
                <p className="text-xs text-cream/70 font-light leading-relaxed">
                  Protecting fragile strands before shampooing prevents water fatigue and breakage. Scalp oiling with warming botanicals awakens dormant follicles.
                </p>
              </div>

              <div className="p-6 bg-forest-dark/80 border-l-2 border-gold space-y-2">
                <h3 className="font-serif text-xl text-gold italic">
                  &ldquo;Once a week. Nothing rushed.&rdquo;
                </h3>
                <p className="text-xs text-cream/70 font-light leading-relaxed">
                  Hair health is a cumulative journey of care. Mixing a fresh herbal mask paste every weekend honors personal time and generational wellness.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Ethiopian Identity & Cultural Authenticity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 relative">
            <div className="border border-gold/40 p-3 bg-forest shadow-2xl">
              <div className="aspect-[4/3] overflow-hidden bg-forest-dark">
                <img
                  src="/images/qalos-lineup-pedestals.jpg"
                  alt="QALOS Bilingual Packaging Lineup"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3 text-[11px] text-cream/60 flex justify-between font-amharic">
                <span className="text-gold font-medium">የዕፅዋት የፀጉር እንክብካቤ</span>
                <span>ኢትዮጵያ ውስጥ የተመረተ</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <span className="text-xs font-semibold text-gold tracking-[0.3em] uppercase block">
              Chapter 03 · Cultural Authenticity
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-cream">
              Proud Ge&apos;ez Script & African Clean Beauty
            </h2>
            <div className="space-y-4 text-cream/80 text-sm font-light leading-relaxed">
              <p>
                By pairing English product titles with prominent Amharic (Ge&apos;ez script) translations directly 
                on our front labels, QALOS establishes an unapologetic connection to Ethiopian linguistic and cultural heritage.
              </p>
              <p>
                Too often, African botanicals have been exported as raw commodities only to be rebranded by overseas corporations. 
                QALOS represents Ethiopian ownership of Ethiopian natural wisdom—engineered, formulated, packaged, and celebrated right at the source in Addis Ababa.
              </p>
              <p>
                Our aesthetic bridges vintage apothecary luxury with modern minimalism, appealing equally to domestic consumers in Ethiopia and the international African diaspora across North America, Europe, and beyond.
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Product Quality & Packaging Architecture */}
        <div className="border-t border-forest-light/20 pt-16">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-semibold text-gold tracking-[0.3em] uppercase block">
              Chapter 04 · Craftsmanship
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-cream">
              Functional Vessel Selection & Purity
            </h2>
            <p className="text-sm text-cream/70 font-light">
              Every package is tailored to its application method to protect formula potency without artificial stabilizers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-forest-surface/50 border border-forest-light/30 space-y-3">
              <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center text-gold">
                <Sun className="w-5 h-5 text-gold" />
              </div>
              <h3 className="text-lg font-serif text-cream">
                UV-Protective Amber Glass
              </h3>
              <p className="text-xs text-cream/70 font-light leading-relaxed">
                Utilized for our After-Wash Hair Oil with a surgical glass pipette dropper. Shields delicate cold-pressed essential oils from light oxidation while ensuring micro-metered dosing.
              </p>
            </div>

            <div className="p-6 bg-forest-surface/50 border border-forest-light/30 space-y-3">
              <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center text-gold">
                <Compass className="w-5 h-5 text-gold" />
              </div>
              <h3 className="text-lg font-serif text-cream">
                Precision Scalp Nozzle
              </h3>
              <p className="text-xs text-cream/70 font-light leading-relaxed">
                Featured on the Before-Wash Hair Oil. The twist-top nozzle enables direct, clean parting and application to the roots without mess or product wastage.
              </p>
            </div>

            <div className="p-6 bg-forest-surface/50 border border-forest-light/30 space-y-3">
              <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center text-gold">
                <Leaf className="w-5 h-5 text-gold" />
              </div>
              <h3 className="text-lg font-serif text-cream">
                Windowed Herbal Pouch
              </h3>
              <p className="text-xs text-cream/70 font-light leading-relaxed">
                Matte resealable stand-up pouch with a clear window that displays the finely milled, natural olive-gold herbal blend—reinforcing our additive-free transparency.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="p-8 sm:p-12 bg-cream text-forest-dark flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl sm:text-3xl font-serif">
              Begin Your Botanical Ritual Today
            </h3>
            <p className="text-xs sm:text-sm text-forest/80 font-light mt-1">
              Pure botanical care delivered to your door in Addis Ababa and across Ethiopia.
            </p>
          </div>
          <button
            onClick={() => navigate('shop')}
            className="px-8 py-3.5 bg-forest-dark text-cream hover:bg-forest text-xs tracking-[0.2em] uppercase font-bold transition-all whitespace-nowrap"
          >
            Explore The Collection
          </button>
        </div>

      </div>
    </div>
  );
};
