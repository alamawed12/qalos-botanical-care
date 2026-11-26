import React from 'react';
import { useStore, StoreProvider } from './context/StoreContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { QuickViewModal } from './components/common/QuickViewModal';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { HomeView } from './views/HomeView';
import { ShopView } from './views/ShopView';
import { ProductDetailView } from './views/ProductDetailView';
import { IngredientsView } from './views/IngredientsView';
import { AboutView } from './views/AboutView';
import { RitualView } from './views/RitualView';
import { ContactView } from './views/ContactView';
import { CheckoutView } from './views/CheckoutView';
import { OrderConfirmationView } from './views/OrderConfirmationView';
import { AdminView } from './views/AdminView';
import { Check, Sparkles } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView, notification } = useStore();

  const renderActiveView = () => {
    switch (activeView) {
      case 'home':
        return <HomeView />;
      case 'shop':
        return <ShopView />;
      case 'product-detail':
        return <ProductDetailView />;
      case 'ingredients':
        return <IngredientsView />;
      case 'about':
        return <AboutView />;
      case 'rituals':
        return <RitualView />;
      case 'contact':
        return <ContactView />;
      case 'checkout':
        return <CheckoutView />;
      case 'order-confirmation':
        return <OrderConfirmationView />;
      case 'admin':
        return <AdminView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-forest-dark text-[#193522]">
      {/* Toast Notification Alert */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-[#102719] border border-gold text-cream px-4 py-3 shadow-2xl flex items-center gap-3 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-gold flex-shrink-0" />
          <span className="text-xs font-medium tracking-wide">{notification}</span>
        </div>
      )}

      {/* Main Luxury Navigation Bar */}
      <Navbar />

      {/* Dynamic Active View */}
      <main className={`flex-1 ${activeView !== 'home' ? 'pt-20' : ''}`}>
        {renderActiveView()}
      </main>

      {/* Persistent Multi-Column Luxury Footer */}
      <Footer />

      {/* Slide-Over Shopping Cart Drawer */}
      <CartDrawer />

      {/* Quick View Product Modal */}
      <QuickViewModal />

      {/* Floating WhatsApp Concierge */}
      <WhatsAppButton />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
};

export default App;
