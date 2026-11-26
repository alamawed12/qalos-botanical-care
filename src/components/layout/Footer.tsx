import React from 'react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../common/BrandLogo';
import { Phone, Mail, Globe, Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigate, siteSettings } = useStore();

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
  };

  const cleanWebsiteHref = siteSettings.website.startsWith('http')
    ? siteSettings.website
    : `https://${siteSettings.website}`;

  return (
    <footer className="bg-[#09180f] text-cream border-t border-forest-light/25 relative overflow-hidden">
      <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-7">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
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

          {/* Center: Horizontal Navigation Links */}
          <nav className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-[13px] tracking-[0.12em] font-normal text-cream/80">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className="hover:text-gold transition-colors"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Vertical separator on wide desktop */}
          <div className="hidden lg:block h-8 border-r border-forest-light/30" />

          {/* Right: Contact Information with Icons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-4 sm:gap-5 text-xs text-cream/80 font-light">
            <a
              href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-1.5 hover:text-gold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span>{siteSettings.phone}</span>
            </a>

            <a
              href={`mailto:${siteSettings.email}`}
              className="flex items-center gap-1.5 hover:text-gold transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span>{siteSettings.email}</span>
            </a>

            <a
              href={cleanWebsiteHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-gold transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span>{siteSettings.website}</span>
            </a>

            <button
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1 text-[11px] text-gold/85 hover:text-gold border border-gold/30 hover:border-gold px-2.5 py-1 rounded-full transition-all"
              title="Open Owner Admin Dashboard & Website Editor"
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Bottom Centered Copyright Line */}
        <div className="mt-5 pt-4 border-t border-forest-light/15 text-center text-[11px] text-cream/55 tracking-wider">
          {siteSettings.copyrightText}
        </div>
      </div>
    </footer>
  );
};
