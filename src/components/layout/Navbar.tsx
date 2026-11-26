import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../common/BrandLogo';
import { ShoppingBag, Search, Menu, X, Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeView,
    navigate,
    cartCount,
    setIsCartOpen,
    searchQuery,
    setSearchQuery,
    currency,
    setCurrency,
    siteSettings,
  } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'about', label: 'About' },
    { id: 'ingredients', label: 'Ingredients' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (viewId: string) => {
    if (viewId === 'faq') {
      navigate('contact', undefined, 'faq-section');
    } else {
      navigate(viewId as any);
    }
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('shop');
      setSearchOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#102719]/95 backdrop-blur-md shadow-2xl py-3 border-b border-forest-light/20'
          : 'bg-gradient-to-b from-black/65 via-[#102719]/45 to-transparent py-4 sm:py-5'
      }`}
    >
      <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Brand Logo Lockup */}
          <div className="flex-shrink-0">
            <BrandLogo
              size="md"
              variant="gold"
              layout="horizontal"
              showSubtitle={true}
              onClick={() => navigate('home')}
            />
          </div>

          {/* Center: Clean Horizontal Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-9">
            {navLinks.map((link) => {
              const isActive =
                activeView === link.id || (link.id === 'contact' && activeView === 'contact');
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative text-[13px] tracking-[0.12em] font-normal transition-colors py-1 ${
                    isActive ? 'text-cream font-medium' : 'text-cream/80 hover:text-white'
                  }`}
                >
                  {link.label}
                  {isActive && link.id !== 'faq' && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gold rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Currency, Search, Cart with badge, BUY NOW button, Admin */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Compact Currency Switcher */}
            <button
              onClick={() => setCurrency(currency === 'ETB' ? 'USD' : 'ETB')}
              className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full border border-cream/20 hover:border-gold/60 text-[10px] tracking-widest uppercase text-cream/80 hover:text-gold transition-colors font-medium"
              title="Switch store display currency (ETB / USD)"
            >
              {currency}
            </button>

            {/* Search Icon */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-cream/90 hover:text-gold transition-colors p-1"
              aria-label="Search Products"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.8]" />
            </button>

            {/* Shopping Cart with Count Badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative text-cream/90 hover:text-gold transition-colors p-1"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.8]" />
              <span className="absolute -top-1 -right-1.5 bg-gold text-[#102719] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {/* BUY NOW Golden Pill Button */}
            <button
              onClick={() => navigate('shop')}
              className="hidden sm:inline-flex items-center justify-center px-5 lg:px-6 py-2 rounded-full bg-[#B49A61] hover:bg-[#c2aa70] text-[#102719] text-[11px] tracking-[0.18em] uppercase font-bold transition-all duration-300 shadow-md hover:scale-105"
            >
              {siteSettings.buyNowCtaText || 'BUY NOW'}
            </button>

            {/* Accessible Admin Portal Button */}
            <button
              onClick={() => navigate('admin')}
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[10px] tracking-wider uppercase font-semibold transition-all ${
                activeView === 'admin'
                  ? 'border-gold bg-gold text-[#102719]'
                  : 'border-forest-light/40 text-cream/70 hover:text-gold hover:border-gold/60'
              }`}
              title="Open Owner Admin & Website Editor"
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-cream/90 hover:text-gold p-1"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Search Drawer */}
        {searchOpen && (
          <div className="pt-3 pb-2 border-t border-forest-light/30 mt-3 animate-fadeIn">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center max-w-lg mx-auto">
              <Search className="absolute left-3.5 w-4 h-4 text-gold" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search botanical hair oils, herbal masks, ingredients..."
                className="w-full bg-[#0b1b11] border border-gold/40 text-cream placeholder-cream/40 text-xs py-2 pl-10 pr-24 rounded-full focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="absolute right-1.5 px-4 py-1 bg-gold text-[#102719] text-[10px] font-bold tracking-wider uppercase rounded-full"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0e2216]/98 backdrop-blur-lg border-b border-forest-light/30 px-6 py-5 space-y-3 shadow-2xl">
          <div className="grid grid-cols-2 gap-3 text-sm font-medium tracking-wider uppercase">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-left py-2 px-3 rounded-lg transition-colors ${
                  activeView === link.id
                    ? 'bg-forest text-gold font-bold'
                    : 'text-cream/85 hover:text-gold'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => handleNavClick('rituals')}
              className={`text-left py-2 px-3 rounded-lg transition-colors ${
                activeView === 'rituals'
                  ? 'bg-forest text-gold font-bold'
                  : 'text-cream/85 hover:text-gold'
              }`}
            >
              Hair Ritual
            </button>
            <button
              onClick={() => handleNavClick('admin')}
              className={`text-left py-2 px-3 rounded-lg transition-colors flex items-center gap-1.5 ${
                activeView === 'admin'
                  ? 'bg-gold text-[#102719] font-bold'
                  : 'text-gold/90 hover:bg-forest'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>

          <div className="pt-3 border-t border-forest-light/20 flex items-center justify-between gap-3">
            <button
              onClick={() => setCurrency(currency === 'ETB' ? 'USD' : 'ETB')}
              className="px-4 py-2.5 rounded-full border border-gold/40 text-gold text-xs uppercase font-bold tracking-wider"
            >
              Currency: {currency}
            </button>
            <button
              onClick={() => handleNavClick('shop')}
              className="flex-1 py-2.5 rounded-full bg-[#B49A61] text-[#102719] text-xs font-bold tracking-[0.2em] uppercase shadow-md"
            >
              {siteSettings.buyNowCtaText || 'BUY NOW'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
