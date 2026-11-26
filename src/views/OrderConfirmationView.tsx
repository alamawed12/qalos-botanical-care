import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  CheckCircle2,
  MessageCircle,
  Printer,
  Copy,
  Check,
  Smartphone,
  Landmark,
  Truck,
  Phone,
  ArrowRight,
  Clock,
} from 'lucide-react';

export const OrderConfirmationView: React.FC = () => {
  const { orders, selectedOrderId, siteSettings, formatPrice, navigate, showNotification } = useStore();
  const [copiedField, setCopiedField] = useState<string | null>(null);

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

  const handleCopy = (key: string, val: string, label: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedField(key);
    showNotification(`${label} copied: ${val}`);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const matchedBank = (siteSettings.bankAccounts || []).find(
    (b) => b.bankName === currentOrder.bankName
  );

  const whatsappDigits = siteSettings.whatsappNumber.replace(/[^0-9]/g, '') || '251959631562';

  const handleWhatsAppNotify = () => {
    const itemsLine = currentOrder.items
      .map((it) => `• ${it.productName} (${it.sizeName}) x${it.quantity}`)
      .join('\n');
    const text = `Hello ${siteSettings.brandName}! I just placed Order #${currentOrder.id}.\n\nCustomer: ${currentOrder.customerName}\nPhone: ${currentOrder.customerPhone}\nLocation: ${currentOrder.city}, ${currentOrder.subcityOrAddress}\nPayment: ${currentOrder.paymentMethod.toUpperCase()}${
      currentOrder.bankName ? ` (${currentOrder.bankName})` : ''
    }${currentOrder.paymentReference ? ` | Ref: ${currentOrder.paymentReference}` : ''}\nTotal: ${formatPrice(
      currentOrder.totalETB
    )}\n\nItems:\n${itemsLine}\n\nHere is my confirmation / payment receipt!`;
    window.open(`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-7">
        {/* Progress Stepper */}
        <div className="grid grid-cols-3 gap-2 text-center text-[10px] sm:text-xs uppercase tracking-wider print:hidden">
          <div className="p-2.5 bg-forest border border-gold text-gold font-bold flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>1. Order Placed</span>
          </div>
          <div className="p-2.5 bg-forest border border-gold/40 text-cream/90 font-semibold flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-gold shrink-0" />
            <span>2. Payment &amp; Review</span>
          </div>
          <div className="p-2.5 bg-forest-dark border border-forest-light/30 text-cream/60 flex items-center justify-center gap-1.5">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>3. Addis Dispatch</span>
          </div>
        </div>

        {/* Success Hero Banner */}
        <div className="p-7 sm:p-9 bg-forest border border-gold/40 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold">
            <CheckCircle2 className="w-8 h-8 text-gold" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gold tracking-[0.25em] uppercase block">
              Order Recorded Successfully
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-cream">
              Thank You, {currentOrder.customerName.split(' ')[0]}!
            </h1>
            <p className="text-xs font-amharic text-sage/90">
              እናመሰግናለን · ትዕዛዝዎ በተሳካ ሁኔታ ተመዝግቧል
            </p>
          </div>

          <p className="text-xs text-cream/80 max-w-md mx-auto leading-relaxed font-light">
            Save your Order ID below. Our {siteSettings.location} fulfillment team will call or WhatsApp you at{' '}
            <strong className="text-cream">{currentOrder.customerPhone}</strong> shortly to coordinate delivery.
          </p>

          {/* Copyable Order Reference */}
          <div className="inline-flex items-center gap-3 bg-forest-dark border border-gold/40 px-4 py-2 text-xs">
            <span className="text-cream/60 uppercase tracking-wider text-[10px]">Order ID:</span>
            <strong className="text-gold tracking-widest font-mono text-sm">{currentOrder.id}</strong>
            <button
              type="button"
              onClick={() => handleCopy('orderId', currentOrder.id, 'Order ID')}
              className="px-2 py-0.5 bg-gold/15 hover:bg-gold text-gold hover:text-forest-dark text-[10px] uppercase font-bold flex items-center gap-1 transition-all print:hidden"
            >
              {copiedField === 'orderId' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'orderId' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Helpful Payment Completion Reminder Card (Shown right at the end if Telebirr or Bank chosen) */}
        {currentOrder.paymentMethod === 'telebirr' && (
          <div className="p-5 sm:p-6 bg-[#0b1c12] border-2 border-gold/50 space-y-4 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-forest-light/20 pb-3">
              <div className="flex items-center gap-2 text-gold">
                <Smartphone className="w-4 h-4" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                  Complete Your Telebirr Payment Easily
                </h3>
              </div>
              {currentOrder.paymentReference ? (
                <span className="text-[10px] px-2 py-0.5 bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 font-mono">
                  Ref Provided: {currentOrder.paymentReference}
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 bg-amber-900/60 text-amber-300 border border-amber-500/40 uppercase font-bold">
                  Step 2: Send {formatPrice(currentOrder.totalETB)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-forest p-4 border border-forest-light/30 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-cream/60 block">
                  Telebirr Account Number (*127#)
                </span>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-base sm:text-lg font-mono font-bold text-gold">
                    {siteSettings.telebirrPhone}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('confTele', siteSettings.telebirrPhone, 'Telebirr number')}
                    className="px-2.5 py-1 bg-gold/20 hover:bg-gold text-gold hover:text-forest-dark text-[10px] uppercase font-bold flex items-center gap-1 print:hidden"
                  >
                    {copiedField === 'confTele' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                </div>
                <span className="text-[11px] text-cream/75 block mt-1">
                  Name: <strong>{siteSettings.telebirrMerchantName}</strong>
                </span>
              </div>

              <div className="sm:border-l sm:border-forest-light/20 sm:pl-4">
                <span className="text-[10px] uppercase tracking-wider text-cream/60 block">Amount Due</span>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-lg font-serif font-bold text-cream">
                    {formatPrice(currentOrder.totalETB)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('confAmt', String(currentOrder.totalETB), 'Total amount')}
                    className="px-2.5 py-1 bg-forest-dark hover:bg-gold text-cream/85 hover:text-forest-dark border border-forest-light/40 text-[10px] uppercase font-bold flex items-center gap-1 print:hidden"
                  >
                    {copiedField === 'confAmt' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                </div>
                <span className="text-[10px] text-sage/80 block mt-1">
                  Tap below after transfer to share screenshot
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppNotify}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white text-xs tracking-wider uppercase font-bold flex items-center justify-center gap-2 transition-all print:hidden"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Payment Screenshot / Confirm on WhatsApp</span>
            </button>
          </div>
        )}

        {currentOrder.paymentMethod === 'cbe-birr' && (
          <div className="p-5 sm:p-6 bg-[#0b1c12] border-2 border-gold/50 space-y-4 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-forest-light/20 pb-3">
              <div className="flex items-center gap-2 text-gold">
                <Landmark className="w-4 h-4" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                  Bank Transfer Details · {currentOrder.bankName || 'Commercial Bank of Ethiopia'}
                </h3>
              </div>
              {matchedBank?.ussdCode && (
                <span className="text-[10px] font-mono text-gold bg-forest px-2 py-0.5">
                  Dial {matchedBank.ussdCode}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-forest p-4 border border-forest-light/30 text-xs">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-cream/60 block">Account Number</span>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="font-mono font-bold text-sm text-gold break-all">
                    {matchedBank?.accountNumber || siteSettings.cbeAccountNumber}
                  </span>
                  {(matchedBank?.accountNumber || siteSettings.cbeAccountNumber) &&
                    !(matchedBank?.accountNumber || siteSettings.cbeAccountNumber)
                      .toLowerCase()
                      .includes('provided') && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            'confBank',
                            matchedBank?.accountNumber || siteSettings.cbeAccountNumber,
                            'Bank account number'
                          )
                        }
                        className="px-2.5 py-1 bg-gold/20 hover:bg-gold text-gold hover:text-forest-dark text-[10px] uppercase font-bold flex items-center gap-1 print:hidden"
                      >
                        {copiedField === 'confBank' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>Copy</span>
                      </button>
                    )}
                </div>
                <span className="text-[11px] text-cream/75 block mt-1">
                  Account Name: <strong>{matchedBank?.accountName || siteSettings.cbeAccountName}</strong>
                </span>
              </div>

              <div className="sm:border-l sm:border-forest-light/20 sm:pl-4">
                <span className="text-[10px] uppercase tracking-wider text-cream/60 block">Total to Transfer</span>
                <span className="text-lg font-serif font-bold text-cream block mt-1">
                  {formatPrice(currentOrder.totalETB)}
                </span>
                {currentOrder.paymentReference && (
                  <span className="text-[10px] text-emerald-300 font-mono block mt-1">
                    FT Ref: {currentOrder.paymentReference}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppNotify}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white text-xs tracking-wider uppercase font-bold flex items-center justify-center gap-2 transition-all print:hidden"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share Bank Receipt on WhatsApp ({siteSettings.phone})</span>
            </button>
          </div>
        )}

        {/* Order Receipt & Delivery Manifest Card */}
        <div className="p-6 sm:p-8 bg-forest-surface/70 border border-forest-light/30 space-y-6">
          <div className="flex items-center justify-between border-b border-forest-light/20 pb-4">
            <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-cream">
              Official Order Receipt &amp; Manifest
            </h3>
            <button
              onClick={() => window.print()}
              className="text-xs text-gold hover:underline flex items-center gap-1 print:hidden"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Receipt</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-cream/80">
            <div className="space-y-1">
              <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
                Customer Details
              </span>
              <p className="font-semibold text-cream">{currentOrder.customerName}</p>
              <p className="font-mono">{currentOrder.customerPhone}</p>
              {currentOrder.customerEmail && <p>{currentOrder.customerEmail}</p>}
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
                Delivery Destination
              </span>
              <p className="font-semibold text-cream">{currentOrder.city}</p>
              <p>{currentOrder.subcityOrAddress}</p>
              <p className="text-[11px] text-cream/60 capitalize">
                Speed: {currentOrder.deliveryMethod.replace('-', ' ')}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-forest-light/20">
            <span className="text-[10px] text-gold uppercase tracking-wider font-bold block">
              Botanicals Ordered
            </span>
            <div className="space-y-2">
              {currentOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center text-xs py-1.5 border-b border-forest-light/10"
                >
                  <div>
                    <span className="font-medium text-cream">{item.productName}</span>
                    <span className="text-[10px] text-gold block">
                      {item.sizeName} · Qty: {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold text-cream">
                    {formatPrice(item.unitPriceETB * item.quantity, item.unitPriceUSD * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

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
              <span>
                {currentOrder.deliveryFeeETB === 0 ? 'FREE' : formatPrice(currentOrder.deliveryFeeETB)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-cream pt-2 border-t border-forest-light/20">
              <span className="font-serif">Grand Total</span>
              <span className="text-gold font-serif">{formatPrice(currentOrder.totalETB)}</span>
            </div>
            <div className="pt-2 text-[11px] text-cream/60 flex items-center justify-between flex-wrap gap-2">
              <span>
                Payment:{' '}
                <strong className="text-cream uppercase">
                  {currentOrder.paymentMethod}
                  {currentOrder.bankName ? ` (${currentOrder.bankName})` : ''}
                </strong>
              </span>
              <span>
                Status: <strong className="text-gold">{currentOrder.status}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Simple Help & Next Actions */}
        <div className="p-5 bg-forest/60 border border-forest-light/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs print:hidden">
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-gold shrink-0" />
            <div>
              <strong className="text-cream block">Need help with your order?</strong>
              <span className="text-cream/65">
                Call or WhatsApp {siteSettings.phone} ({siteSettings.hours})
              </span>
            </div>
          </div>
          <a
            href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`}
            className="px-4 py-2 border border-gold/40 text-gold hover:bg-gold hover:text-forest-dark text-xs uppercase font-bold text-center transition-all shrink-0"
          >
            Call Store
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:hidden">
          <button
            onClick={handleWhatsAppNotify}
            className="w-full py-3.5 rounded-full bg-emerald-800 hover:bg-emerald-700 text-white text-xs tracking-[0.16em] uppercase font-bold transition-all flex items-center justify-center gap-2 border border-emerald-500/40 shadow-md"
          >
            <MessageCircle className="w-4 h-4 text-emerald-300" />
            <span>Open WhatsApp Concierge</span>
          </button>

          <button
            onClick={() => navigate('shop')}
            className="w-full py-3.5 rounded-full bg-[#B49A61] hover:bg-[#c4ab72] text-[#102719] text-xs tracking-[0.18em] uppercase font-bold transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
