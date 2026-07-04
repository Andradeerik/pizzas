import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pizza, CartItem, PizzaSize, SimulatedOrder } from './types';
import { PIZZAS_DATA } from './data/pizzaMenu';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import PizzaCustomizer from './components/PizzaCustomizer';
import CartView from './components/CartView';
import MapView from './components/MapView';
import InstallPrompt from './components/InstallPrompt';
import MerchantView from './components/MerchantView';
import TabletView from './components/TabletView';
import PizzaCard from './components/PizzaCard';
import { Flame, Star, Sparkles, ChevronRight, ShoppingBag, Terminal, User, Laptop, Info, Lock } from 'lucide-react';
import { db } from './lib/firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function App() {
  const [activeTab, setActiveTab] = useState<'menu' | 'cart' | 'location'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedPizza, setSelectedPizza] = useState<Pizza | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);

  // App mode based on active hash path
  const [appMode, setAppMode] = useState<'client' | 'locatario' | 'tablet'>(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    const search = window.location.search;
    
    if (
      path === '/locatario' || 
      path.endsWith('/locatario') || 
      hash === '#locatario' || 
      search.includes('view=locatario') || 
      search.includes('role=merchant')
    ) {
      return 'locatario';
    }
    if (
      path === '/tablet' ||
      path.endsWith('/tablet') ||
      hash === '#tablet' ||
      search.includes('view=tablet')
    ) {
      return 'tablet';
    }
    return 'client';
  });

  // Routing & Role detection based on path, hash, or query parameter
  const [userRole, setUserRole] = useState<'client' | 'merchant'>(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    const search = window.location.search;
    
    if (
      path === '/locatario' || 
      path.endsWith('/locatario') || 
      hash === '#locatario' || 
      search.includes('view=locatario') || 
      search.includes('role=merchant')
    ) {
      return 'merchant';
    }
    return (localStorage.getItem('pizzas_la_nueva_role') as 'client' | 'merchant') || 'client';
  });

  const [viewMode, setViewMode] = useState<'single' | 'dual'>(() => {
    return (localStorage.getItem('pizzas_la_nueva_view_mode') as 'single' | 'dual') || 'single';
  });

  const [isKioskMode, setIsKioskMode] = useState<boolean>(() => {
    return localStorage.getItem('pizzas_la_nueva_kiosk_mode') === 'true';
  });

  const [orders, setOrders] = useState<SimulatedOrder[]>(() => {
    const saved = localStorage.getItem('pizzas_la_nueva_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  // Keep routing synced if user changes path/hash/URL parameters
  useEffect(() => {
    const handleUrlChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const search = window.location.search;
      if (
        path === '/locatario' || 
        path.endsWith('/locatario') || 
        hash === '#locatario' || 
        search.includes('view=locatario') || 
        search.includes('role=merchant')
      ) {
        setAppMode('locatario');
        setUserRole('merchant');
      } else if (
        path === '/tablet' ||
        path.endsWith('/tablet') ||
        hash === '#tablet' ||
        search.includes('view=tablet')
      ) {
        setAppMode('tablet');
        setUserRole('client');
      } else {
        setAppMode('client');
        setUserRole('client');
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Save configurations locally
  useEffect(() => {
    localStorage.setItem('pizzas_la_nueva_role', userRole);
  }, [userRole]);

  useEffect(() => {
    localStorage.setItem('pizzas_la_nueva_view_mode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('pizzas_la_nueva_kiosk_mode', isKioskMode ? 'true' : 'false');
  }, [isKioskMode]);

  useEffect(() => {
    localStorage.setItem('pizzas_la_nueva_orders', JSON.stringify(orders));
  }, [orders]);

  // Handle exiting merchant panel
  const handleExitMerchant = () => {
    setUserRole('client');
    setAppMode('client');
    localStorage.setItem('pizzas_la_nueva_role', 'client');
    
    // Clear hash
    window.location.hash = '';
    window.history.pushState({}, '', '/');
  };

  // Toggle/Exit self-service tablet kiosk mode
  const handleToggleKioskMode = () => {
    window.location.hash = '#tablet';
    setAppMode('tablet');
    setUserRole('client');
  };

  const handleExitKioskMode = () => {
    window.location.hash = '';
    window.history.pushState({}, '', '/');
    setAppMode('client');
    setUserRole('client');
  };

  // Real-Time Cross-Device Firestore Sync!
  useEffect(() => {
    try {
      const ordersRef = collection(db, 'orders');
      const q = query(ordersRef, orderBy('createdAt', 'desc'));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedOrders: SimulatedOrder[] = [];
        snapshot.forEach((doc) => {
          fetchedOrders.push({
            id: doc.id,
            ...doc.data()
          } as SimulatedOrder);
        });
        if (fetchedOrders.length > 0) {
          setOrders(fetchedOrders);
        }
      }, (error) => {
        console.warn("Firestore real-time sync failed. Using local storage fallback.", error);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn("Firestore collection initialization error:", err);
    }
  }, []);

  // Place order helper
  const handlePlaceSimulatedOrder = async (orderData: { 
    id: string; 
    customerName: string; 
    pickupTime: string; 
    items: CartItem[]; 
    subtotal: number;
    paymentMethod?: 'cash' | 'transfer';
    receiptImage?: string;
    origin?: string;
  }) => {
    const newOrder: SimulatedOrder = {
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    // Optimistic local state update
    setOrders(prev => [newOrder, ...prev]);

    // Save to Firestore for cross-device real-time sync
    try {
      await setDoc(doc(db, 'orders', newOrder.id), newOrder);
    } catch (error) {
      console.error("Firestore order write failed:", error);
    }
  };

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, status: SimulatedOrder['status']) => {
    // Optimistic local state update
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));

    // Persist status change to Firestore
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status });
    } catch (error) {
      console.error("Firestore order update failed:", error);
    }
  };

  const handleAddSimulatedOrder = async (order: SimulatedOrder) => {
    setOrders(prev => [order, ...prev]);
    try {
      await setDoc(doc(db, 'orders', order.id), order);
    } catch (error) {
      console.error("Firestore order creation failed:", error);
    }
  };

  // Initialize cart from localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('pizzas_la_nueva_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('pizzas_la_nueva_cart', JSON.stringify(cart));
  }, [cart]);

  // Cart helper quantities
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Add item to cart
  const handleAddToCart = (newItem: Omit<CartItem, 'id'>) => {
    setCart((prev) => {
      // If we are editing an existing item in the cart
      if (editingCartItem) {
        const updated = prev.map((item) => (item.id === editingCartItem.id ? { ...item, ...newItem } : item));
        setEditingCartItem(null);
        return updated;
      }

      // If adding a new item, check if an identical pizza (same id, size, and all customizations) already exists
      const existingIndex = prev.findIndex(
        (item) =>
          item.pizza.id === newItem.pizza.id &&
          item.selectedSize === newItem.selectedSize &&
          item.orillaDeQueso === newItem.orillaDeQueso &&
          item.quesoExtra === newItem.quesoExtra &&
          item.removedIngredients.length === newItem.removedIngredients.length &&
          item.removedIngredients.every((val) => newItem.removedIngredients.includes(val)) &&
          item.addedIngredients.length === newItem.addedIngredients.length &&
          item.addedIngredients.every((val) => newItem.addedIngredients.includes(val))
      );

      if (existingIndex > -1) {
        // Increment quantity of existing match
        const updated = [...prev];
        const exist = updated[existingIndex];
        exist.quantity += newItem.quantity;
        exist.totalPrice = exist.unitPrice * exist.quantity;
        return updated;
      } else {
        // Add as a new individual item with a unique ID
        const instanceId = `${newItem.pizza.id}-${newItem.selectedSize}-${newItem.removedIngredients.join('-') || 'full'}-${Date.now()}`;
        return [...prev, { ...newItem, id: instanceId }];
      }
    });
  };

  // Update quantity in cart
  const handleUpdateQuantity = (id: string, qty: number) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: qty, totalPrice: item.unitPrice * qty } : item))
    );
  };

  // Remove item from cart
  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear cart
  const handleClearCart = () => {
    setCart([]);
  };

  // Edit item from cart
  const handleEditItem = (item: CartItem) => {
    setEditingCartItem(item);
    setSelectedPizza(item.pizza);
  };

  // Close Customizer Overlay
  const handleCloseCustomizer = () => {
    setSelectedPizza(null);
    setEditingCartItem(null);
  };

  // Categories list
  const categories = ['Todas', 'Clásicas', 'Especiales', 'Mexicanas', 'Vegetarianas'];

  // Filter pizzas based on category
  const filteredPizzas = PIZZAS_DATA.filter((pizza) => {
    if (selectedCategory === 'Todas') return true;
    return pizza.category === selectedCategory;
  });

  const renderSimulatorControlBar = () => {
    const showDemoBar = window.location.search.includes('demo=true');
    if (!showDemoBar) return null;

    return (
      <div className="bg-[#121212] border-b border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-white z-40 relative">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-pizza-red rounded-lg text-white">
            <Terminal size={16} />
          </div>
          <div>
            <span className="text-[9px] text-pizza-red font-black uppercase tracking-wider block">Panel de Simulación</span>
            <span className="text-xs font-bold text-white/80">Presentación Demo • Pizzas La Nueva</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10 text-[10px] sm:text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'single' ? 'bg-pizza-red text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              <User size={13} />
              <span>Celular Único</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('dual')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'dual' ? 'bg-pizza-red text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              <Laptop size={13} />
              <span>Vista Dual (Simulador)</span>
            </button>
          </div>

          {/* Role Switcher (only shown in Single View Mode) */}
          {viewMode === 'single' && (
            <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10 text-[10px] sm:text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setUserRole('client')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  userRole === 'client' ? 'bg-pizza-yellow text-black' : 'text-white/60 hover:text-white'
                }`}
              >
                <User size={13} />
                <span>Cliente</span>
              </button>
              <button
                type="button"
                onClick={() => setUserRole('merchant')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  userRole === 'merchant' ? 'bg-pizza-yellow text-black' : 'text-white/60 hover:text-white'
                }`}
              >
                <Terminal size={13} />
                <span>Locatario</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderClientContent = () => {
    return (
      <div className="flex-1 flex flex-col h-full bg-pizza-cream">
        {/* Hero promo container (visible only on Menu Tab) */}
        <AnimatePresence mode="wait">
          {activeTab === 'menu' && (
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full bg-[#0d0d0d] text-white overflow-hidden py-8 px-4 sm:px-6 relative border-b border-white/10"
            >
              {/* Background elements */}
              <div className="absolute top-0 right-1/4 w-80 h-80 bg-pizza-red/10 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-20 left-10 w-64 h-64 bg-pizza-yellow-light blur-[100px] pointer-events-none" />

              <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <div className="space-y-3.5 text-center md:text-left">
                  <span className="px-3 py-1 bg-pizza-yellow text-black text-[10px] font-black rounded-full uppercase tracking-wider inline-flex items-center gap-1 shadow-[0_0_15px_rgba(245,158,11,0.3)] mx-auto md:mx-0">
                    <Star size={11} className="fill-black text-black" /> ¡Sabor sobre ruedas!
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-none text-white font-display uppercase italic">
                    Pizzas Artesanales <br />
                    <span className="text-pizza-red font-black">La Nueva</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-white/70 max-w-md leading-relaxed font-medium">
                    Ordena en línea, dinos a qué hora pasas y te la entregamos calientita recién horneada directo en nuestro carrito.
                  </p>
                </div>

                {/* Promo stats card */}
                <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center w-full sm:w-auto flex flex-row md:flex-col justify-around gap-2 shrink-0 shadow-lg">
                  <div className="px-3">
                    <p className="text-[9px] uppercase font-bold text-white/50">Precios desde</p>
                    <p className="text-xl font-black text-pizza-yellow">$80 MXN</p>
                  </div>
                  <div className="w-[1px] md:w-full h-8 md:h-[1px] bg-white/10" />
                  <div className="px-3">
                    <p className="text-[9px] uppercase font-bold text-white/50">Tiempo estimado</p>
                    <p className="text-base font-black text-white">15-20 Minutos</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Sections */}
        <main className="flex-1 w-full max-w-7xl mx-auto py-6 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'menu' && (
              <motion.div
                key="menu-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="px-4 sm:px-6 mb-20"
              >
                {/* Pizza Grid Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
                  {filteredPizzas.map((pizza) => (
                    <motion.div
                      key={pizza.id}
                      id={`pizza-card-${pizza.id}`}
                      layout
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.2 }}
                      className="h-full"
                    >
                      <PizzaCard
                        pizza={pizza}
                        onAddToCart={handleAddToCart}
                        onCustomize={setSelectedPizza}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'cart' && (
              <motion.div
                key="cart-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <CartView
                  cartItems={cart}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                  onEditItem={handleEditItem}
                  setActiveTab={setActiveTab}
                  onPlaceSimulatedOrder={handlePlaceSimulatedOrder}
                  isKioskMode={isKioskMode}
                />
              </motion.div>
            )}

            {activeTab === 'location' && (
              <motion.div
                key="location-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <MapView />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Elegant Brand Footer */}
          <footer className="mt-16 mb-24 border-t border-white/5 pt-8 text-center space-y-4">
            <p className="text-xs text-white/30 font-medium">
              🍕 Pizzas La Nueva • Hecho con Amor en México 🇲🇽
            </p>
            {!isKioskMode && (
              <div>
                <a
                  href="#locatario"
                  onClick={() => setUserRole('merchant')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/50 hover:text-white rounded-xl text-[10px] font-bold border border-white/5 transition-all"
                >
                  <Lock size={10} />
                  <span>Panel de Cocina / Locatario</span>
                </a>
              </div>
            )}
          </footer>
        </main>
      </div>
    );
  };

  const isDemoMode = window.location.search.includes('demo=true');
  const actualViewMode = isDemoMode ? viewMode : 'single';

  return (
    <div className="min-h-screen bg-pizza-cream flex flex-col font-sans relative">
      {/* Simulation Dashboard Bar */}
      {renderSimulatorControlBar()}

      {actualViewMode === 'dual' ? (
        /* Dual Simulator Layout (Best for desktops/laptops) */
        <div className="flex-1 w-full bg-[#070707] py-6 px-4">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch justify-center gap-6 xl:gap-10">
            {/* Left simulated phone: CLIENT APP */}
            <div className="flex flex-col items-center shrink-0">
              <span className="text-[11px] uppercase font-black text-white/50 tracking-widest mb-2.5 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-pizza-red rounded-full animate-ping" />
                <User size={13} className="text-pizza-red" /> Celular del Cliente
              </span>
              <div className="w-[360px] sm:w-[385px] h-[780px] rounded-[50px] border-[12px] border-[#1e1e1e] bg-pizza-cream shadow-[0_0_50px_rgba(225,29,72,0.15)] relative flex flex-col overflow-hidden text-black shrink-0">
                {/* Speaker notch */}
                <div className="absolute top-0 inset-x-0 h-6 flex justify-center z-40 pointer-events-none">
                  <div className="w-28 h-4.5 bg-[#1e1e1e] rounded-b-xl flex items-center justify-center">
                    <div className="w-8 h-1 bg-white/10 rounded-full" />
                  </div>
                </div>
                
                {/* Inside Client App Frame */}
                <div className="flex-1 overflow-y-auto no-scrollbar pt-4 flex flex-col relative bg-pizza-cream">
                  <Header />
                  <div className="flex-1">
                    {renderClientContent()}
                  </div>
                  <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} cartCount={cartCount} />
                </div>
              </div>
            </div>

            {/* Right simulated browser/phone: MERCHANT PANEL */}
            <div className="flex-1 flex flex-col items-center">
              <span className="text-[11px] uppercase font-black text-white/50 tracking-widest mb-2.5 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-pizza-yellow rounded-full animate-ping" />
                <Terminal size={13} className="text-pizza-yellow" /> Panel de Control de Locatario
              </span>
              <div className="w-full h-[780px] rounded-3xl border border-white/10 bg-[#070707] shadow-2xl relative flex flex-col overflow-hidden">
                {/* Browser Address Bar UI */}
                <div className="bg-[#121212] px-4 py-2 border-b border-white/10 flex items-center gap-1.5 text-xs text-white/40 shrink-0 select-none">
                  <div className="flex gap-1.5 mr-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                  </div>
                  <span className="font-mono bg-white/5 px-2.5 py-0.5 rounded text-[9px] text-white/50">pizzaslanueva.mx/locatario-dashboard</span>
                </div>
                
                <div className="flex-1 overflow-y-auto bg-[#070707]">
                  <MerchantView 
                    orders={orders}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    onAddSimulatedOrder={handleAddSimulatedOrder}
                    onExit={handleExitMerchant}
                    onToggleKioskMode={handleToggleKioskMode}
                    isKioskMode={isKioskMode}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : appMode === 'tablet' ? (
        /* Tablet self-service kiosk view */
        <TabletView
          cart={cart}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onEditItem={handleEditItem}
          onPlaceSimulatedOrder={handlePlaceSimulatedOrder}
          onSelectPizza={setSelectedPizza}
          onExitKioskMode={handleExitKioskMode}
        />
      ) : appMode === 'locatario' ? (
        /* Single Merchant Dashboard View */
        <div className="flex-1 bg-[#070707] text-white min-h-[calc(100vh-60px)]">
          <MerchantView 
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onAddSimulatedOrder={handleAddSimulatedOrder}
            onExit={handleExitMerchant}
            onToggleKioskMode={handleToggleKioskMode}
            isKioskMode={isKioskMode}
          />
        </div>
      ) : (
        /* Single Client View (Perfect for mobile demo) */
        <>
          {renderClientContent()}
          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} cartCount={cartCount} />
        </>
      )}

      {/* Interactive Toppings Customizer Overlay Modal */}
      <AnimatePresence>
        {selectedPizza && (
          <PizzaCustomizer
            pizza={selectedPizza}
            onClose={handleCloseCustomizer}
            onAddToCart={handleAddToCart}
            initialCartItem={editingCartItem || undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
