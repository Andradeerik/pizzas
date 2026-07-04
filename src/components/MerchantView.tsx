import React, { useState, useEffect } from 'react';
import { SimulatedOrder } from '../types';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  LogOut, 
  ShieldCheck, 
  Clock, 
  User, 
  Check, 
  X, 
  DollarSign, 
  Image, 
  Eye, 
  FileText, 
  Trash2, 
  Lock, 
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface MerchantViewProps {
  orders: SimulatedOrder[];
  onUpdateOrderStatus: (id: string, status: SimulatedOrder['status']) => void;
  onAddSimulatedOrder?: (order: SimulatedOrder) => void;
  onExit?: () => void;
  onToggleKioskMode?: () => void;
  isKioskMode?: boolean;
}

export default function MerchantView({
  orders,
  onUpdateOrderStatus,
  onExit,
  onToggleKioskMode,
}: MerchantViewProps) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setAuthLoading(true);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Error signing in with Google:", err);
      alert("Error al iniciar sesión con Google. Inténtalo de nuevo.");
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (confirm("¿Estás seguro de que quieres cerrar sesión?")) {
      await signOut(auth);
    }
  };

  // Filter orders
  const activeOrders = orders.filter(
    o => o.status === 'pending' || o.status === 'cooking' || o.status === 'ready'
  );

  const historyOrders = orders.filter(
    o => o.status === 'delivered' || o.status === 'cancelled'
  );

  const displayOrders = (activeTab === 'active' ? activeOrders : historyOrders)
    .filter(o => 
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const isOwner = currentUser?.email?.toLowerCase() === 'dani.erik18ap@gmail.com';

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#070707] text-white flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-pizza-red border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-white/60 animate-pulse">Cargando Panel del Locatario...</p>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#070707] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        {/* Exit panel button for lockouts */}
        {onExit && (
          <button
            onClick={onExit}
            className="absolute top-6 left-6 flex items-center gap-2 px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl text-xs font-bold border border-white/10 transition-all cursor-pointer z-50 shadow-md"
          >
            ← Volver a la Tienda
          </button>
        )}

        {/* Background ambient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pizza-red/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pizza-yellow/5 rounded-full blur-[150px] pointer-events-none" />

        <div className="w-full max-w-md bg-[#121212] rounded-3xl border border-white/10 p-8 shadow-[0_0_60px_rgba(0,0,0,0.85)] relative z-10 text-center">
          {/* Logo */}
          <div className="w-20 h-20 bg-pizza-red/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-pizza-red/20">
            <span className="text-4xl">🍕</span>
          </div>

          <h1 className="text-3xl font-black italic uppercase font-display text-white tracking-tight leading-none mb-2">
            PIZZAS LA NUEVA
          </h1>
          <p className="text-xs font-bold text-pizza-red uppercase tracking-widest mb-6">
            Panel de Cocina y Ventas
          </p>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-8 text-left space-y-2.5">
            <div className="flex items-center gap-2 text-pizza-yellow font-bold text-xs uppercase">
              <Lock size={14} />
              <span>Acceso Restringido</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              Inicia sesión con tu cuenta de Google. Si eres el dueño de Pizzas La Nueva, tendrás acceso completo para visualizar pedidos y cambiar estados en tiempo real.
            </p>
            <div className="pt-2 border-t border-white/5 text-[10px] text-white/40 flex items-center gap-1">
              <span>Administrador:</span>
              <span className="text-white/70 font-mono">Dani.erik18ap@gmail.com</span>
            </div>
          </div>

          {/* Google Sign In Button */}
          <button
            id="google-login-btn"
            onClick={handleGoogleLogin}
            className="w-full py-4 bg-white hover:bg-neutral-100 text-black rounded-xl text-sm font-bold flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Iniciar Sesión con Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070707] text-white flex flex-col font-sans pb-16">
      {/* Top Header */}
      <header className="bg-[#121212] border-b border-white/10 px-4 py-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-pizza-red rounded-xl flex items-center justify-center text-lg font-bold">
            🍕
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black uppercase italic text-white tracking-tight font-display">
              Pizzas La Nueva
            </h1>
            <span className="text-[10px] text-pizza-red font-bold uppercase tracking-wider block">
              Panel del Cocinero
            </span>
          </div>
        </div>

        {/* User profile */}
        <div className="flex items-center gap-3">
          {onExit && (
            <button
              onClick={onExit}
              className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-black border border-white/10 transition-all cursor-pointer shadow-md shrink-0"
              title="Volver a la tienda de clientes"
            >
              ← Ver Tienda
            </button>
          )}

          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-white/90">{currentUser.displayName}</p>
            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
              isOwner 
                ? 'bg-pizza-yellow/20 text-pizza-yellow border border-pizza-yellow/30' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isOwner ? 'Dueño / Admin' : 'Cocinero Autorizado'}
            </span>
          </div>

          {currentUser.photoURL && (
            <img 
              src={currentUser.photoURL} 
              alt={currentUser.displayName || ''} 
              className="w-8 h-8 rounded-full border border-white/20"
              referrerPolicy="no-referrer"
            />
          )}

          <button
            onClick={handleSignOut}
            className="p-2 bg-white/5 hover:bg-pizza-red/10 text-white/60 hover:text-pizza-red rounded-lg transition-colors cursor-pointer border border-white/10"
            title="Cerrar sesión"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Welcome and Instructions */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="text-emerald-400" size={18} />
              <span>¡Hola, {currentUser.displayName?.split(' ')[0]}!</span>
            </h2>
            <p className="text-xs text-white/60 leading-relaxed">
              Las órdenes de los clientes aparecen aquí al instante en tiempo real mediante Firestore. Sigue los 2 simples pasos para gestionar el flujo de cocina.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 self-stretch sm:self-auto">
            {onToggleKioskMode && (
              <button
                onClick={onToggleKioskMode}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-pizza-yellow hover:bg-pizza-yellow-dark text-black rounded-xl text-xs font-black shadow-md shadow-pizza-yellow/5 active:scale-[0.98] transition-all cursor-pointer"
                title="Configura esta tablet para que los clientes del local hagan pedidos directamente"
              >
                <span>📱 Activar Modo Tablet</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[10px] text-emerald-400 font-bold justify-center">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping mr-0.5" />
              <span>Conexión en vivo</span>
            </div>
          </div>
        </div>

        {/* 2-Step Tabs Control */}
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 text-xs font-bold w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'active' 
                  ? 'bg-pizza-red text-white shadow-md' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Clock size={14} />
              <span>1. Pedidos Activos ({activeOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'history' 
                  ? 'bg-[#121212] text-white border border-white/10' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <CheckCircle2 size={14} />
              <span>2. Entregados / Historial ({historyOrders.length})</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64 shrink-0">
            <input
              type="text"
              placeholder="Buscar por cliente u orden..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-hidden focus:ring-1 focus:ring-pizza-red/40"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
          </div>
        </div>

        {/* Orders Queue Grid */}
        {displayOrders.length === 0 ? (
          <div className="bg-[#121212] border border-white/10 rounded-3xl p-12 text-center space-y-4">
            <div className="text-4xl text-white/35">📦</div>
            <h3 className="text-sm font-bold text-white/80">No se encontraron pedidos</h3>
            <p className="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
              {searchQuery 
                ? 'Prueba modificando tu término de búsqueda.' 
                : activeTab === 'active' 
                  ? '¡Buen trabajo! No tienes pedidos pendientes de preparar por el momento.' 
                  : 'Aún no hay pedidos en el historial de entregados.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayOrders.map((order) => (
              <div 
                key={order.id}
                className={`bg-[#121212] rounded-2xl border transition-all flex flex-col justify-between ${
                  order.status === 'ready' 
                    ? 'border-emerald-500/30 bg-emerald-500/5' 
                    : order.status === 'cooking'
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : 'border-white/10'
                }`}
              >
                {/* Header info */}
                <div className="p-4 sm:p-5 border-b border-white/5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">{order.id}</span>
                      <span className="text-[10px] text-white/40">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <div className="flex items-center gap-1">
                        <User size={12} className="text-white/30" />
                        <span className="text-xs font-bold text-white">{order.customerName}</span>
                      </div>
                      {(order.origin === 'tablet' || order.pickupTime?.includes('Tablet')) && (
                        <span className="px-1.5 py-0.5 bg-pizza-yellow text-black text-[8px] sm:text-[9px] font-black uppercase rounded-xs tracking-wider flex items-center gap-0.5 shadow-sm">
                          📱 Tablet Local
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-md tracking-wider ${
                    order.status === 'pending'
                      ? 'bg-pizza-red/10 text-pizza-red border border-pizza-red/20'
                      : order.status === 'cooking'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                        : order.status === 'ready'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                          : order.status === 'delivered'
                            ? 'bg-white/5 text-white/60 border border-white/10'
                            : 'bg-red-500/10 text-red-400 border border-red-500/10'
                  }`}>
                    {order.status === 'pending' && 'En Espera'}
                    {order.status === 'cooking' && 'Cocinando'}
                    {order.status === 'ready' && '¡Listo!'}
                    {order.status === 'delivered' && 'Entregado'}
                    {order.status === 'cancelled' && 'Cancelado'}
                  </span>
                </div>

                {/* Details Body */}
                <div className="p-4 sm:p-5 space-y-4 flex-1">
                  {/* Delivery time & Payment status */}
                  <div className="grid grid-cols-2 gap-3 bg-black/30 p-3 rounded-xl border border-white/5">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-white/30 block">Hora Recogida</span>
                      <span className="text-xs font-bold text-white/80">{order.pickupTime}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-white/30 block">Pago</span>
                      <span className={`text-xs font-bold ${
                        order.paymentMethod === 'transfer' ? 'text-cyan-400' : 'text-pizza-yellow'
                      }`}>
                        {order.paymentMethod === 'transfer' ? '🏦 Transferencia / CoDi' : '💵 Efectivo'}
                      </span>
                    </div>
                  </div>

                  {/* Comprobante de Transferencia (Uploader) */}
                  {order.paymentMethod === 'transfer' && (
                    <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
                          <Image size={15} />
                        </div>
                        <div>
                          <span className="text-[10px] text-white/40 block font-bold">COMPROBANTE</span>
                          <span className="text-xs font-medium text-white/80">
                            {order.receiptImage ? '✅ Comprobante Adjuntado' : '❌ No adjuntado por cliente'}
                          </span>
                        </div>
                      </div>

                      {order.receiptImage && (
                        <button
                          onClick={() => setSelectedReceipt(order.receiptImage || null)}
                          className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Eye size={12} />
                          <span>Ver</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Pizza list */}
                  <div className="space-y-2 border-t border-white/5 pt-3">
                    <span className="text-[9px] uppercase font-bold text-white/30 block">Detalle de Pizzas</span>
                    <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-xs bg-white/5 p-2 rounded-lg border border-white/5">
                          <div className="flex justify-between font-bold text-white/90">
                            <span>{item.quantity}x {item.pizza.name} ({item.selectedSize})</span>
                            <span>${item.totalPrice} MXN</span>
                          </div>
                          {item.removedIngredients.length > 0 && (
                            <p className="text-[10px] text-white/40 mt-0.5">
                              Sin: {item.removedIngredients.join(', ')}
                            </p>
                          )}
                          {item.addedIngredients && item.addedIngredients.length > 0 && (
                            <p className="text-[10px] text-emerald-400/80 mt-0.5">
                              + Extras: {item.addedIngredients.join(', ')}
                            </p>
                          )}
                          {item.orillaDeQueso && (
                            <p className="text-[10px] text-yellow-400/80 mt-0.5">
                              🧀 Con Orilla de Queso
                            </p>
                          )}
                          {item.quesoExtra && (
                            <p className="text-[10px] text-yellow-400/80 mt-0.5">
                              🧀 Con Queso Extra
                            </p>
                          )}
                          {item.notes.trim() && (
                            <p className="text-[10px] text-pizza-yellow mt-1 italic pl-1 border-l border-pizza-yellow/40">
                              "{item.notes}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Subtotal and Actions */}
                <div className="p-4 sm:p-5 bg-black/40 border-t border-white/5 rounded-b-2xl space-y-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-white/50">Cobro Total:</span>
                    <span className="text-base font-black text-pizza-yellow">${order.subtotal} MXN</span>
                  </div>

                  {/* Actions buttons */}
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <div className="flex gap-2">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'cooking')}
                            className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_12px_rgba(245,158,11,0.25)] cursor-pointer"
                          >
                            🧑‍🍳 Cocinar Pizza
                          </button>
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                            className="px-3 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer border border-red-500/20"
                            title="Cancelar pedido"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}

                      {order.status === 'cooking' && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'ready')}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.25)] cursor-pointer"
                        >
                          🍕 ¡Marcar como Listo!
                        </button>
                      )}

                      {order.status === 'ready' && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                          className="w-full py-2.5 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_12px_rgba(225,29,72,0.25)] cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Check size={14} />
                          <span>Entregar al Cliente ✅</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Cancelled / Delivered history status */}
                  {(order.status === 'delivered' || order.status === 'cancelled') && (
                    <div className="text-center pt-1">
                      <span className={`text-[10px] font-bold ${
                        order.status === 'delivered' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {order.status === 'delivered' ? '✓ Pedido completado y entregado' : '✗ Pedido cancelado'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Expandable Image Modal for Receipt */}
      {selectedReceipt && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          onClick={() => setSelectedReceipt(null)}
        >
          <div 
            className="relative max-w-lg w-full bg-[#121212] border border-white/10 rounded-2xl p-4 overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <span className="text-xs font-black text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                <FileText size={14} /> Comprobante de Transferencia
              </span>
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="p-1 bg-white/5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-auto max-h-[70vh] rounded-lg bg-black/40 border border-white/5 flex items-center justify-center">
              <img 
                src={selectedReceipt} 
                alt="Comprobante" 
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <p className="text-[10px] text-white/40 mt-3 text-center italic">
              Haz clic fuera para cerrar • Pizzas La Nueva
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
