import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  NaturalLeafIcon,
  DeepNourishmentIcon,
  HealthyHairStrandIcon,
  BotanicalFormulaIcon,
} from '../components/common/BotanicalIcons';
import { InstagramIcon, TikTokIcon, YouTubeIcon } from '../components/common/SocialIcons';
import { ArrowRight, ShoppingBag, ChevronRight } from 'lucide-react';
import { BenefitItem } from '../types';

const renderBenefitIcon = (icon: BenefitItem['icon']) => {
  switch (icon) {
    case 'leaf':
      return <NaturalLeafIcon className="w-8 h-8" color="#B49A61" />;
    case 'droplet':
      return <DeepNourishmentIcon className="w-8 h-8" color="#B49A61" />;
    case 'hair':
      return <HealthyHairStrandIcon className="w-8 h-8" color="#B49A61" />;
    case 'flower':
      return <BotanicalFormulaIcon className="w-8 h-8" color="#B49A61" />;
  }
};

export const HomeView: React.FC = () => {
  const { products, siteSettings, navigate, formatPrice, addToCart, addSubscriber } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const heroPrimaryProduct =
    products.find((p) => p.id === siteSettings.heroShowcaseProductId) || products[0];

  const card1Product =
    products.find((p) => p.id === siteSettings.showcaseProductIds[0]) || products[0];
  const card2Product =
    products.find((p) => p.id === siteSettings.showcaseProductIds[1]) ||
    products[1] ||
    products[0];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addSubscriber(newsletterEmail)) {
      setNewsletterSuccess(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="w-full bg-[#102719] text-cream">
      {/* =========================================================================
          SECTION 1: CINEMATIC HERO
          - Lush dark tropical canopy & hibiscus atmosphere (clean botanical backdrop)
          - Left: Eyebrow, QALOS / Botanical Care headline, description, EXPLORE PRODUCTS ->
          - Right: "Healthy Hair. Naturally." + authentic QALOS Oil & Mask packaging
          ========================================================================= */}
      <section className="relative min-h-[600px] sm:min-h-[650px] lg:min-h-[710px] flex items-center bg-[#102719] overflow-hidden pt-24 pb-14 sm:pb-16">
        {/* Background Atmospheric Botanical Forest Photography */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={siteSettings.heroBackgroundImage}
            alt="Tropical forest botanical backdrop"
            className="w-full h-full object-cover object-center scale-[1.03] transition-transform duration-1000 filter brightness-[0.82]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a1a10]/95 via-[#102719]/75 to-[#102719]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102719] via-transparent to-[#0a1a10]/65" />
        </div>

        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Content Column */}
            <div className="lg:col-span-6 space-y-5 text-cream max-w-xl">
              <div className="space-y-2">
                <p className="text-[11px] sm:text-xs tracking-[0.26em] uppercase text-cream/90 font-medium">
                  {siteSettings.heroEyebrow}
                </p>
                <div className="w-16 h-[1px] bg-[#B49A61]/80" />
              </div>

              <div className="space-y-1">
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-serif font-normal text-cream tracking-[0.04em] leading-[1.02]">
                  {siteSettings.heroTitle}
                </h1>
                <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-serif font-light text-cream/95 leading-tight">
                  {siteSettings.heroSubtitle}
                </h2>
              </div>

              <p className="text-sm sm:text-base text-cream/85 font-light leading-relaxed max-w-md pt-1">
                {siteSettings.heroDescription}
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => navigate('shop')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.18em] uppercase font-bold transition-all duration-300 shadow-luxury-dark hover:scale-[1.03]"
                >
                  <span>{siteSettings.heroCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Product Presentation Column (100% Real Packaging Photography) */}
            <div className="lg:col-span-6 relative flex flex-col items-center lg:items-end">
              {/* Calligraphy Accent Headline */}
              <div className="text-center lg:text-right mb-5 select-none self-stretch">
                <span className="font-serif italic text-3xl sm:text-4xl lg:text-[42px] text-cream/95 block leading-tight tracking-wide drop-shadow-md">
                  {siteSettings.heroRightScript}
                </span>
                <div className="w-36 h-[1.5px] bg-gradient-to-r from-transparent via-[#B49A61] to-transparent mx-auto lg:mr-0 lg:ml-auto mt-1.5" />
              </div>

              {/* Staged Authentic Product Showcase */}
              <div className="relative w-full max-w-lg flex items-end justify-center lg:justify-end gap-4 sm:gap-5">
                {/* Warm Ambient Botanical Glow */}
                <div className="absolute -inset-4 bg-radial from-[#B49A61]/15 via-transparent to-transparent blur-2xl pointer-events-none" />

                {/* Primary Hero Bottle Stage */}
                <div
                  onClick={() => navigate('product-detail', heroPrimaryProduct?.id)}
                  className="relative w-[56%] aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-[#B49A61]/40 bg-[#0d1f14] cursor-pointer group"
                >
                  <img
                    src={siteSettings.heroShowcaseImage}
                    alt={heroPrimaryProduct?.name || 'Before-Wash Hair Oil'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09180f]/95 via-[#09180f]/60 to-transparent p-3.5 sm:p-4">
                    <span className="text-[10px] tracking-[0.2em] uppercase text-gold font-semibold block">
                      {heroPrimaryProduct?.ritualStage}
                    </span>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="font-serif text-sm sm:text-base text-cream truncate">
                        {heroPrimaryProduct?.name}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gold flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>

                {/* Companion Secondary Packaging Stage (Herbal Hair Mask Pouch) */}
                {siteSettings.heroSecondaryImage && card2Product && (
                  <div
                    onClick={() => navigate('product-detail', card2Product.id)}
                    className="relative w-[42%] aspect-[3/4] mb-2 rounded-2xl overflow-hidden shadow-2xl border border-[#B49A61]/35 bg-[#152d1d] cursor-pointer group"
                  >
                    <img
                      src={siteSettings.heroSecondaryImage}
                      alt={card2Product.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09180f]/95 via-[#09180f]/55 to-transparent p-3">
                      <span className="text-[9px] tracking-[0.18em] uppercase text-gold font-semibold block">
                        {card2Product.ritualStage}
                      </span>
                      <span className="font-serif text-xs sm:text-sm text-cream block truncate mt-0.5">
                        {card2Product.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: PRODUCT SHOWCASE & BRAND BENEFITS (Warm Cream Section #F6F0DF)
          Two Featured Product Cards synced live with Admin + 4 Botanical Outline Icons
          ========================================================================= */}
      <section className="bg-[#F6F0DF] text-forest-dark py-8 sm:py-10 px-4 sm:px-8 lg:px-12 border-y border-[#DFD6BE] relative overflow-hidden">
        <div className="max-w-[1340px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Two Featured Product Cards (7 cols) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {[card1Product, card2Product].map((prod) => {
                if (!prod) return null;
                const defaultSize = prod.sizes[0];
                return (
                  <div
                    key={prod.id}
                    onClick={() => navigate('product-detail', prod.id)}
                    className="bg-[#EAE2CF]/95 hover:bg-[#E4DAC4] border border-[#DFD6BE] rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-luxury group"
                  >
                    {/* Crisp Real Product Photography */}
                    <div className="w-24 sm:w-28 h-28 sm:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-[#D8CEB6] border border-[#cfc4a8]">
                      <img
                        src={prod.primaryImage}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Product Copy & Interactive Controls */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl font-medium text-forest-dark leading-tight line-clamp-2">
                          {prod.name}
                        </h3>
                        <p className="text-[11px] sm:text-xs text-forest/75 font-light mt-1 line-clamp-1">
                          {prod.subtitle}
                        </p>
                        <p className="text-xs font-serif font-bold text-[#937c46] mt-1.5">
                          {formatPrice(defaultSize?.priceETB ?? prod.priceETB, defaultSize?.priceUSD ?? prod.priceUSD)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-forest-dark group-hover:text-[#937c46] inline-flex items-center gap-1 tracking-wider uppercase transition-colors border-b border-forest-dark/40 group-hover:border-[#937c46] pb-0.5">
                          <span>Shop Now</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod, defaultSize, 1);
                          }}
                          className="p-2 rounded-full bg-forest-dark/10 hover:bg-[#B49A61] text-forest-dark transition-colors"
                          title={`Add ${prod.name} to cart`}
                          aria-label={`Add ${prod.name} to cart`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vertical Hairline Divider */}
            <div className="hidden lg:flex lg:col-span-1 justify-center">
              <div className="h-24 border-r border-[#D6CCA9]" />
            </div>

            {/* Right: Four Botanical Outline Benefit Icons (4 cols) */}
            <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 text-center">
              {siteSettings.benefits.map((benefit) => (
                <div key={benefit.id} className="flex flex-col items-center space-y-2 p-1.5">
                  {renderBenefitIcon(benefit.icon)}
                  <span className="text-[11px] font-medium text-forest-dark leading-tight whitespace-pre-line">
                    {benefit.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: ABOUT QALOS EDITORIAL ("INSPIRED BY NATURE, MADE FOR YOU.")
          ========================================================================= */}
      <section className="bg-[#102719] text-cream py-14 sm:py-20 px-4 sm:px-8 lg:px-12 border-b border-forest-light/25 relative overflow-hidden">
        <div className="max-w-[1340px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Left: Botanical Ingredients / Lifestyle Presentation */}
            <div className="lg:col-span-6 relative">
              <div className="w-full rounded-2xl overflow-hidden border border-[#B49A61]/30 shadow-2xl group bg-[#0b1b11]">
                <img
                  src={siteSettings.homeAboutImage}
                  alt="Ethiopian botanical ingredients for hair care"
                  className="w-full h-64 sm:h-80 object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Tasteful Inset Portrait Preview if configured */}
              {siteSettings.homeAboutPortraitImage && (
                <div className="hidden sm:block absolute -bottom-5 -right-4 w-28 md:w-32 aspect-[4/5] rounded-xl overflow-hidden border-2 border-[#B49A61]/70 shadow-2xl bg-[#102719]">
                  <img
                    src={siteSettings.homeAboutPortraitImage}
                    alt="QALOS Botanical Care Lifestyle"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              )}
            </div>

            {/* Right: Editorial Brand Manifesto & CTA */}
            <div className="lg:col-span-6 space-y-5 text-center sm:text-left max-w-xl">
              <span className="text-[11px] tracking-[0.26em] uppercase text-gold font-semibold block">
                {siteSettings.homeAboutLabel}
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-cream leading-[1.12] whitespace-pre-line">
                {siteSettings.homeAboutHeading}
              </h2>

              <p className="text-xs sm:text-sm text-cream/85 font-light leading-relaxed pt-1">
                {siteSettings.homeAboutDescription}
              </p>

              <div className="pt-2">
                <button
                  onClick={() => navigate('about')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.16em] uppercase font-bold transition-all shadow-md hover:scale-105"
                >
                  <span>{siteSettings.homeAboutCtaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: "STAY CONNECTED" NEWSLETTER & SOCIAL BAR
          ========================================================================= */}
      <section className="bg-[#0d2015] text-cream py-7 px-4 sm:px-8 lg:px-12 border-b border-forest-light/25">
        <div className="max-w-[1340px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Left: Heading & Description */}
            <div className="md:col-span-4 text-center md:text-left">
              <h3 className="font-serif text-2xl sm:text-[26px] text-cream leading-snug">
                {siteSettings.newsletterHeading}
              </h3>
              <p className="text-xs text-cream/75 font-light mt-0.5">
                {siteSettings.newsletterDescription}
              </p>
            </div>

            {/* Center: Warm Cream Pill Input + Gold SUBSCRIBE Pill */}
            <div className="md:col-span-5">
              {newsletterSuccess ? (
                <div className="py-2.5 px-5 rounded-full bg-forest/80 border border-gold/50 text-gold text-xs text-center font-medium">
                  ✓ Subscribed! Thank you for joining QALOS Botanical Care.
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex items-center rounded-full bg-[#F6F0DF] p-1 pl-5 shadow-md focus-within:ring-2 focus-within:ring-gold transition-all"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={siteSettings.newsletterPlaceholder}
                    className="flex-1 bg-transparent text-xs text-forest-dark placeholder-forest/55 focus:outline-none min-w-0 pr-2"
                  />
                  <button
                    type="submit"
                    className="px-5 sm:px-6 py-2 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-[11px] font-bold tracking-[0.16em] uppercase transition-all shadow-sm flex-shrink-0"
                  >
                    {siteSettings.newsletterButtonText}
                  </button>
                </form>
              )}
            </div>

            {/* Right: Social Media Links */}
            <div className="md:col-span-3 flex items-center justify-center md:justify-end gap-5 text-cream/85">
              <a
                href={siteSettings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors p-1.5"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-[18px] h-[18px]" />
              </a>
              <a
                href={siteSettings.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors p-1.5"
                aria-label="TikTok"
              >
                <TikTokIcon className="w-[16px] h-[16px]" />
              </a>
              <a
                href={siteSettings.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold transition-colors p-1.5"
                aria-label="YouTube"
              >
                <YouTubeIcon className="w-[19px] h-[19px]" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
