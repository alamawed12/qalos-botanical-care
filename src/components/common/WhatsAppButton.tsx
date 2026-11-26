import React, { useState } from 'react';
import { MessageCircle, X, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const WhatsAppButton: React.FC = () => {
  const { siteSettings } = useStore();
  const [showTooltip, setShowTooltip] = useState(false);

  const phoneClean = (siteSettings.whatsappNumber || siteSettings.phone).replace(/[^0-9]/g, '');
  const defaultMessage = encodeURIComponent(
    'Hello QALOS Botanical Care! I am visiting your website and would like guidance on choosing the right botanical routine for my hair type.'
  );

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Tooltip bubble */}
      {showTooltip && (
        <div className="mb-3 max-w-xs bg-forest-dark border border-gold/40 text-cream p-3 shadow-xl rounded-sm text-xs relative animate-fadeIn">
          <button
            onClick={() => setShowTooltip(false)}
            className="absolute top-1.5 right-1.5 text-cream/50 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5 text-gold text-[10px] uppercase tracking-wider font-semibold mb-1">
            <Sparkles className="w-3 h-3" />
            <span>QALOS Hair Care Concierge</span>
          </div>
          <p className="text-cream/80 text-[11px] leading-relaxed">
            Need help selecting the right ritual or prefer ordering directly via WhatsApp in Addis Ababa? Chat with us live!
          </p>
          <a
            href={`https://wa.me/${phoneClean}?text=${defaultMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-[11px] font-semibold text-gold hover:underline"
          >
            Start WhatsApp Chat →
          </a>
        </div>
      )}

      {/* Floating Action Button */}
      <a
        href={`https://wa.me/${phoneClean}?text=${defaultMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setShowTooltip(true)}
        className="w-13 h-13 p-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl hover:scale-105 transition-all flex items-center justify-center border-2 border-white/20 group relative"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold rounded-full border-2 border-forest-dark animate-ping" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold rounded-full border-2 border-forest-dark" />
      </a>
    </div>
  );
};
