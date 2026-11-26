import React from 'react';
import { useStore } from '../context/StoreContext';
import { CheckCircle2, Package, Phone, MessageCircle, ArrowRight, Printer, Sparkles, MapPin } from 'lucide-react';

export const OrderConfirmationView: React.FC = () => {
  const { orders, selectedOrderId, formatPrice, navigate } = useStore();

  const currentOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  if (!currentOrder) {
    return (
      <div className="bg-forest-dark min-h-[70vh] flex flex-col items-center justify-center p-6 text-cream text-center space-y-4">
        <h2 className="text-2xl font-serif">No order found</h2>
        <button
          onClick={() => navigate('shop')}
          className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppNotify = () => {
    const text = `Hello QALOS! I have placed order ${currentOrder.id} for ${formatPrice(currentOrder.totalETB)} under the name ${currentOrder.customerName}. Please confirm fulfillment.`;
    window.open(`https://wa.me/251959631562?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
        
        {/* Success Banner */}
        <div className="p-8 bg-forest border border-gold/40 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-full bg-gold/15 flex items-center justify-center text-gold">
            <CheckCircle2 className="w-8 h-8 text-gold" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gold tracking-widest uppercase">
              Order Confirmed & Logged
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-cream">
              Thank You for Your Order
            </h1>
            <p className="text-xs font-amharic text-sage/90">
              እናመሰግናለን · ትዕዛዝዎ በተሳካ ሁኔታ ተመዝግቧል
            </p>
          </div>

          <p className="text-xs text-cream/80 max-w-md mx-auto leading-relaxed font-light">
            We have received your botanical care request. Our fulfillment team in Addis Ababa will review and prepare your package with mindful care.
          </p>

          <div className="inline-block bg-forest-dark border border-forest-light/40 px-4 py-2 text-xs">
            <span className="text-cream/60">Order Reference ID: </span>
            <strong className="text-gold tracking-widest font-mono">{currentOrder.id}</strong>
          </div>
        </div>

        {/* Order Details Receipt Card */}
        <div className="p-6 sm:p-8 bg-forest-surface/70 border border-forest-light/30 space-y-6">
          <div className="flex items-center justify-between border-b border-forest-light/20 pb-4">
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
              Order Slip & Delivery Manifest
            </h3>
            <button
              onClick={handlePrint}
              className="text-xs text-gold hover:underline flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          {/* Delivery & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-cream/80">
            <div className="space-y-1">
              <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
                Customer Information:
              </span>
              <p className="font-semibold text-cream">{currentOrder.customerName}</p>
              <p>{currentOrder.customerPhone}</p>
              {currentOrder.customerEmail && <p>{currentOrder.customerEmail}</p>}
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
                Delivery Destination:
              </span>
              <p className="font-semibold text-cream">{currentOrder.city}</p>
              <p>{currentOrder.subcityOrAddress}</p>
              <p className="text-[11px] text-cream/60 capitalize">Method: {currentOrder.deliveryMethod.replace('-', ' ')}</p>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-3 pt-4 border-t border-forest-light/20">
            <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
              Purchased Botanicals:
            </span>
            <div className="space-y-2">
              {currentOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs py-1.5 border-b border-forest-light/10">
                  <div>
                    <span className="font-medium text-cream">{item.productName}</span>
                    <span className="text-[10px] text-gold block">{item.sizeName} · Qty: {item.quantity}</span>
                  </div>
                  <span className="font-semibold text-cream">
                    {formatPrice(item.unitPriceETB * item.quantity, item.unitPriceUSD * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 pt-4 border-t border-forest-light/20 text-xs">
            <div className="flex justify-between text-cream/70">
              <span>Subtotal</span>
              <span>{formatPrice(currentOrder.subtotalETB)}</span>
            </div>
            {currentOrder.discountETB > 0 && (
              <div className="flex justify-between text-gold">
                <span>Promotional Discount</span>
                <span>-{formatPrice(currentOrder.discountETB)}</span>
              </div>
            )}
            <div className="flex justify-between text-cream/70">
              <span>Delivery Fee</span>
              <span>{currentOrder.deliveryFeeETB === 0 ? 'FREE' : formatPrice(currentOrder.deliveryFeeETB)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-cream pt-2 border-t border-forest-light/20">
              <span className="font-serif">Grand Total</span>
              <span className="text-gold font-serif">{formatPrice(currentOrder.totalETB)}</span>
            </div>
            <div className="pt-2 text-[11px] text-cream/60 flex items-center justify-between">
              <span>Payment Mode: <strong className="text-cream uppercase">{currentOrder.paymentMethod}</strong></span>
              <span>Status: <strong className="text-gold">{currentOrder.status}</strong></span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={handleWhatsAppNotify}
            className="w-full py-3.5 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.16em] uppercase font-bold transition-all flex items-center justify-center gap-2 border border-emerald-500/40 shadow-md"
          >
            <MessageCircle className="w-4 h-4 text-emerald-300" />
            <span>Notify Concierge on WhatsApp</span>
          </button>

          <button
            onClick={() => navigate('shop')}
            className="w-full py-3.5 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.18em] uppercase font-bold transition-all text-center shadow-md"
          >
            Explore More Products
          </button>
        </div>

      </div>
    </div>
  );
};
