import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pizza, CartItem, SimulatedOrder } from '../types';
import { PIZZAS_DATA, BUSINESS_DETAILS } from '../data/pizzaMenu';
import PizzaCard from './PizzaCard';
import { 
  Smartphone, 
  Monitor, 
  ArrowLeft, 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Check, 
  Copy, 
  QrCode, 
  ArrowRight, 
  User, 
  Clock, 
  DollarSign, 
  Sparkles,
  Info
} from 'lucide-react';

interface TabletViewProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onEditItem: (item: CartItem) => void;
  onPlaceSimulatedOrder: (order: {
    id: string;
    customerName: string;
    pickupTime: string;
    items: CartItem[];
    subtotal: number;
    paymentMethod?: 'cash' | 'transfer';
    notes?: string;
    origin?: string;
  }) => void;
  onSelectPizza: (pizza: Pizza) => void;
  onExitKioskMode: () => void;
}

export default function TabletView({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onEditItem,
  onPlaceSimulatedOrder,
  onSelectPizza,
  onExitKioskMode,
}: TabletViewProps) {
  // Navigation internal state inside the tablet view
  const [isOrderingDirectly, setIsOrderingDirectly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [countdown, setCountdown] = useState(15);
  
  // Clipboard copy feedback
  const [copiedClabe, setCopiedClabe] = useState(false);
  const [copiedOwner, setCopiedOwner] = useState(false);

  // Auto reset success screen countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (orderPlacedSuccess) {
      setCountdown(15);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            handleResetKiosk();
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [orderPlacedSuccess]);

  const handleCopyClabe = () => {
    navigator.clipboard.writeText(BUSINESS_DETAILS.clabe);
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2000);
  };

  const handleCopyOwner = () => {
    navigator.clipboard.writeText(BUSINESS_DETAILS.clabeOwner);
    setCopiedOwner(true);
    setTimeout(() => setCopiedOwner(false), 2000);
  };

  // Generate a random high-contrast order ID
  const generateKioskOrderId = () => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    return `LN-K${randomNum}`;
  };

  // Calculate order subtotal
  const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  // Menu categories list
  const categories = ['Todas', 'Clásicas', 'Especiales', 'Mexicanas', 'Vegetarianas'];

  // Filter pizzas based on category
  const filteredPizzas = PIZZAS_DATA.filter((pizza) => {
    if (selectedCategory === 'Todas') return true;
    return pizza.category === selectedCategory;
  });

  // Handle final checkout submission on tablet
  const handlePlaceKioskOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;

    const finalId = generateKioskOrderId();
    setPlacedOrderId(finalId);

    onPlaceSimulatedOrder({
      id: finalId,
      customerName: customerName.trim(),
      pickupTime: 'En Local (Tablet)',
      items: cart,
      subtotal: subtotal,
      paymentMethod: paymentMethod,
      notes: 'Pedido realizado desde la Tablet de Auto-Servicio en el local',
      origin: 'tablet'
    });

    setOrderPlacedSuccess(true);
    setIsCheckoutOpen(false);
  };

  const handleResetKiosk = () => {
    onClearCart();
    setCustomerName('');
    setPaymentMethod('cash');
    setIsCheckoutOpen(false);
    setOrderPlacedSuccess(false);
    setIsOrderingDirectly(false);
  };

  // Dynamic self-service QR code to redirect mobile phones to standard customer site
  const clientAppUrl = window.location.origin;
  // Beautiful high-contrast red themed QR code
  const mobileQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=e11d48&bgcolor=121212&data=${encodeURIComponent(clientAppUrl)}`;
  // Bank transfer dynamic QR CoDi with encoded description
  const codiQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=10b981&bgcolor=121212&data=${encodeURIComponent(`CoDi:PizzasLaNueva|CLABE:${BUSINESS_DETAILS.clabe}|Monto:${subtotal}|Concepto:Orden_${placedOrderId || 'Kiosk'}`)}`;

  return (
    <div className="min-h-screen bg-[#070707] text-white flex flex-col font-sans relative overflow-hidden">
      
      {/* Upper Status Line (Pure design, no telemetry larping) */}
      <div className="bg-[#121212] border-b border-white/10 px-6 py-3 flex items-center justify-between z-40 relative shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-pizza-red rounded-xl flex items-center justify-center text-lg font-bold shadow-md shadow-pizza-red/15">
            🍕
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-black uppercase italic text-white tracking-tight font-display">
              Pizzas La Nueva
            </h1>
            <span className="text-[10px] text-pizza-yellow font-black uppercase tracking-wider block">
              Mesa de Auto-Servicio • Sucursal Física
            </span>
          </div>
        </div>

        <button
          onClick={onExitKioskMode}
          className="px-4 py-2 bg-white/5 hover:bg-pizza-red/10 text-white/60 hover:text-pizza-red rounded-xl text-xs font-black border border-white/10 transition-all cursor-pointer active:scale-95"
        >
          Cerrar Kiosco
        </button>
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUCCESS STATE */}
        {orderPlacedSuccess ? (
          <motion.div
            key="success-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 flex items-center justify-center p-6 relative z-10"
          >
            {/* Background lights */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-2xl bg-[#121212] rounded-[36px] border border-emerald-500/20 p-8 text-center shadow-2xl relative overflow-hidden">
              {/* Green decorative bar */}
              <div className="absolute top-0 inset-x-0 h-2 bg-emerald-500" />

              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-emerald-500/20">
                <Check size={44} className="stroke-[3]" />
              </div>

              <h2 className="text-3xl font-black text-white mb-2 uppercase italic font-display tracking-tight">
                ¡PEDIDO MANDADO A COCINA!
              </h2>
              <p className="text-sm text-white/55 mb-6 max-w-md mx-auto">
                Tu orden ha sido registrada inmediatamente en la pantalla de la cocina. El cocinero ya está estirando la masa para meter tu pizza al horno.
              </p>

              {/* Huge Ticket */}
              <div className="bg-[#0a0a0a] rounded-3xl border border-white/10 p-6 text-left max-w-md mx-auto mb-8 relative">
                {/* Simulated scalloped edge */}
                <div className="absolute top-0 inset-x-0 flex justify-between px-3 -translate-y-[5px]">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <div key={i} className="w-3 h-3 rounded-full bg-[#121212] border border-white/10" />
                  ))}
                </div>

                <div className="flex items-center justify-between border-b border-dashed border-white/10 pb-4 mb-4">
                  <div>
                    <span className="text-[10px] font-black text-white/35 uppercase tracking-wider">Número de Orden</span>
                    <p className="text-3xl font-black text-pizza-yellow italic font-display">{placedOrderId}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-white/35 uppercase tracking-wider">Cliente Kiosco</span>
                    <p className="text-base font-black text-white truncate max-w-[180px]">{customerName}</p>
                  </div>
                </div>

                {/* Items summary */}
                <div className="space-y-2 border-b border-dashed border-white/10 pb-4 mb-4 max-h-36 overflow-y-auto no-scrollbar">
                  {cart.map((item) => (
                    <div key={item.id} className="text-xs text-white/80 flex justify-between font-bold">
                      <span>{item.quantity}x {item.pizza.name} ({item.selectedSize})</span>
                      <span>${item.totalPrice} MXN</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm mb-4">
                  <span className="font-bold text-white/50">Total a pagar:</span>
                  <span className="text-2xl font-black text-emerald-400">${subtotal} MXN</span>
                </div>

                <div className="bg-white/5 p-3.5 rounded-2xl border border-white/5 space-y-2.5 text-xs text-white/70">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🕒</span>
                    <span>Listo en aproximadamente <span className="text-white font-bold">15 - 20 minutos</span>.</span>
                  </div>
                  
                  {paymentMethod === 'cash' ? (
                    <div className="flex items-start gap-2 text-pizza-yellow">
                      <span className="text-base">💵</span>
                      <span>Paga <span className="font-bold">${subtotal} MXN</span> en efectivo directo en caja al escuchar tu nombre.</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 text-emerald-400">
                      <span className="text-base">🏦</span>
                      <span>Pago por Transferencia / CoDi registrado. Muestra tu pantalla de confirmación al cajero al recoger.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Manual button and Countdown timer */}
              <div className="space-y-4">
                <button
                  onClick={handleResetKiosk}
                  className="w-full max-w-sm py-4 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-pizza-red/15 active:scale-95 transition-all cursor-pointer border border-pizza-red/15"
                >
                  Regresar a Pantalla Principal
                </button>
                <p className="text-[11px] text-white/30">
                  La pantalla se reiniciará automáticamente para el siguiente cliente en <span className="text-white font-bold font-mono">{countdown} segundos</span>.
                </p>
              </div>

            </div>
          </motion.div>
        ) : !isOrderingDirectly ? (
          
          /* 1. DOUBLE SELECTION LANDING SCREEN */
          <motion.div
            key="double-selection-landing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 flex flex-col md:flex-row items-stretch justify-center p-6 lg:p-12 gap-6 relative z-10 max-w-6xl mx-auto w-full"
          >
            {/* Ambient background light spheres */}
            <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-pizza-red/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pizza-yellow/5 rounded-full blur-[100px] pointer-events-none" />

            {/* Left Card: QR Code (Ordena desde tu Celular) */}
            <div className="flex-1 bg-[#121212] border border-white/10 rounded-[32px] p-8 flex flex-col justify-between items-center text-center shadow-xl group relative overflow-hidden">
              <div className="absolute -top-16 -left-16 w-32 h-32 bg-pizza-red/5 rounded-full group-hover:bg-pizza-red/10 transition-colors" />
              
              <div className="space-y-3 relative z-10">
                <div className="w-14 h-14 bg-pizza-red/10 text-pizza-red rounded-2xl flex items-center justify-center mx-auto border border-pizza-red/20">
                  <Smartphone size={28} />
                </div>
                <h2 className="text-xl lg:text-2xl font-black text-white uppercase italic tracking-wide font-display">
                  Ordena desde tu Celular
                </h2>
                <p className="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
                  Evita filas y ordena de manera digital en tu celular. ¡Paga con tu método preferido!
                </p>
              </div>

              {/* QR Container */}
              <div className="my-6 p-4 bg-[#0a0a0a] rounded-3xl border border-white/10 shadow-inner flex flex-col items-center justify-center relative">
                <img 
                  src={mobileQrUrl} 
                  alt="Escanea para ordenar en celular" 
                  className="w-48 h-48 lg:w-56 lg:h-56 rounded-2xl border border-white/5 shadow-md"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-2 px-3 py-1 bg-pizza-red text-white text-[9px] font-black uppercase rounded-full tracking-wider border border-white/15 shadow-sm flex items-center gap-1">
                  <QrCode size={10} />
                  <span>Cámara de Celular</span>
                </div>
              </div>

              <div className="space-y-2 relative z-10 w-full">
                <div className="flex items-center justify-center gap-2 text-[11px] text-white/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-pizza-red" />
                  <span>Escanea el QR para entrar de inmediato</span>
                </div>
                <p className="text-[10px] text-white/30 font-mono leading-tight">
                  {clientAppUrl}
                </p>
              </div>
            </div>

            {/* Right Card: Tablet Direct Order */}
            <button
              onClick={() => setIsOrderingDirectly(true)}
              className="flex-1 bg-[#121212] border border-white/10 hover:border-pizza-red/40 rounded-[32px] p-8 flex flex-col justify-between items-center text-center shadow-xl hover:shadow-[0_0_40px_rgba(225,29,72,0.1)] transition-all cursor-pointer group relative overflow-hidden active:scale-[0.99]"
            >
              <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-pizza-yellow/5 rounded-full group-hover:bg-pizza-yellow/10 transition-colors" />

              <div className="space-y-3 relative z-10">
                <div className="w-14 h-14 bg-pizza-yellow/10 text-pizza-yellow rounded-2xl flex items-center justify-center mx-auto border border-pizza-yellow/20">
                  <Monitor size={28} />
                </div>
                <h2 className="text-xl lg:text-2xl font-black text-white uppercase italic tracking-wide font-display">
                  Ordena Aquí en Tablet
                </h2>
                <p className="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
                  Usa esta pantalla táctil para seleccionar tus pizzas preferidas y mandar el pedido directo a la cocina.
                </p>
              </div>

              {/* Pizza Graphic Illustration or Icon */}
              <div className="my-8 w-44 h-44 bg-white/5 hover:bg-white/8 rounded-full flex items-center justify-center border border-white/10 group-hover:scale-105 transition-all duration-500 shadow-lg relative">
                <span className="text-8xl select-none animate-bounce" style={{ animationDuration: '3s' }}>🍕</span>
                <div className="absolute bottom-2 px-3 py-1 bg-pizza-yellow text-black text-[9px] font-black uppercase rounded-full tracking-wider shadow-md">
                  ¡Rápido y Táctil!
                </div>
              </div>

              <div className="w-full relative z-10 space-y-3">
                <div className="py-3.5 bg-pizza-red group-hover:bg-pizza-red-dark text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-colors border border-pizza-red/15">
                  <span>Ordenar desde Aquí</span>
                  <ArrowRight size={14} />
                </div>
                <p className="text-[10px] text-white/35 font-semibold">
                  Se requiere registrar nombre y pagar en caja.
                </p>
              </div>
            </button>

          </motion.div>
        ) : (
          
          /* 2. MAIN ORDERING LAYOUT (SPLIT BENTO GRID) */
          <motion.div
            key="tablet-ordering-split"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 flex flex-col lg:flex-row items-stretch overflow-hidden relative z-10 h-[calc(100vh-62px)]"
          >
            
            {/* LEFT MENU PANE (60% Width) */}
            <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 border-r border-white/10 bg-[#0a0a0a]">
              
              {/* Back button to landing */}
              <div className="flex items-center justify-between mb-5">
                <button
                  onClick={() => {
                    if (cart.length > 0) {
                      if (confirm("¿Seguro que quieres regresar? Las pizzas en tu charola se guardarán, pero regresará a la pantalla de bienvenida.")) {
                        setIsOrderingDirectly(false);
                      }
                    } else {
                      setIsOrderingDirectly(false);
                    }
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl text-xs font-black border border-white/5 transition-all cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Volver a Inicio</span>
                </button>

                <div className="flex items-center gap-2 text-white/50 text-xs font-bold">
                  <Info size={14} className="text-pizza-yellow" />
                  <span>Agrega pizzas y personalízalas como desees</span>
                </div>
              </div>

              {/* Tab selector */}
              <div className="flex flex-wrap bg-white/5 p-1 rounded-2xl border border-white/10 text-xs font-bold gap-1 mb-6">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`flex-1 min-w-[80px] px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-center text-[11px] uppercase tracking-wider ${
                      selectedCategory === category
                        ? 'bg-pizza-red text-white shadow-md font-black'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Pizza Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredPizzas.map((pizza) => (
                  <div key={pizza.id} className="bg-[#121212] border border-white/10 rounded-2xl overflow-hidden shadow-md flex flex-col justify-between">
                    <div className="h-32 relative overflow-hidden bg-white/5">
                      <img 
                        src={pizza.image} 
                        alt={pizza.name} 
                        className="w-full h-full object-cover grayscale-15 group-hover:grayscale-0 transition-all duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2.5 right-2.5 px-2 py-1 bg-black/85 border border-white/10 text-[9px] font-bold uppercase rounded-md tracking-wider text-pizza-yellow">
                        {pizza.category}
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-black text-white uppercase italic tracking-wide font-display">{pizza.name}</h3>
                        <p className="text-[11px] text-white/50 mt-1 leading-normal line-clamp-2">{pizza.description}</p>
                      </div>

                      <div className="space-y-3">
                        {/* Pizza prices small visualization */}
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-b border-white/5 py-1.5">
                          <span className="text-[9px] font-bold text-white/30 uppercase mr-1">Precios:</span>
                          <span className="text-[10px] font-bold bg-white/5 px-1.5 py-0.5 rounded text-white/70">P: ${pizza.prices.Personal}</span>
                          <span className="text-[10px] font-bold bg-white/5 px-1.5 py-0.5 rounded text-white/70">M: ${pizza.prices.Mediana}</span>
                          <span className="text-[10px] font-bold bg-white/5 px-1.5 py-0.5 rounded text-white/70">G: ${pizza.prices.Grande}</span>
                        </div>

                        {/* Order action button */}
                        <button
                          onClick={() => onSelectPizza(pizza)}
                          className="w-full py-2 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider border border-pizza-red/15"
                        >
                          <Plus size={12} className="stroke-[3]" />
                          <span>Elegir Medida / Agregar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT CART PANEL (40% Width) */}
            <div className="w-full lg:w-[400px] xl:w-[430px] shrink-0 bg-[#121212] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col h-full overflow-hidden">
              
              {/* Cart Header */}
              <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-pizza-red/10 text-pizza-red flex items-center justify-center border border-pizza-red/20 shadow-sm">
                    <ShoppingBag size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase italic tracking-wider font-display">La Charola</h3>
                    <p className="text-[10px] text-white/40">Tus pizzas seleccionadas</p>
                  </div>
                </div>

                {cart.length > 0 && (
                  <button
                    onClick={() => {
                      if (confirm("¿Estás seguro de que quieres vaciar tu charola?")) {
                        onClearCart();
                      }
                    }}
                    className="p-2 text-white/40 hover:text-pizza-red rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-xs flex items-center gap-1 font-bold"
                  >
                    <Trash2 size={13} />
                    <span>Vaciar</span>
                  </button>
                )}
              </div>

              {/* Scrollable list of cart items */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-3xl animate-pulse">
                      🛒
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider">Tu charola está vacía</h4>
                      <p className="text-[11px] text-white/40 mt-1 max-w-[200px] mx-auto leading-relaxed">
                        Selecciona cualquier pizza a la izquierda, elige su tamaño y agrégala aquí.
                      </p>
                    </div>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="bg-black/30 border border-white/5 rounded-2xl p-3.5 space-y-3 relative overflow-hidden group">
                      
                      {/* Title and Size details */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-white uppercase italic tracking-wide font-display truncate max-w-[160px]">{item.pizza.name}</h4>
                          <span className="inline-block mt-0.5 text-[10px] font-black uppercase text-pizza-yellow px-2 py-0.5 bg-pizza-yellow/10 border border-pizza-yellow/20 rounded-md">
                            Medida: {item.selectedSize}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-white block">${item.totalPrice}</span>
                          <span className="text-[9px] text-white/35 font-bold block">MXN</span>
                        </div>
                      </div>

                      {/* Customizations details */}
                      {(item.removedIngredients.length > 0 || (item.addedIngredients && item.addedIngredients.length > 0) || item.orillaDeQueso || item.quesoExtra || item.notes.trim()) && (
                        <div className="p-2.5 bg-[#070707] rounded-xl border border-white/5 space-y-1.5 text-[10px]">
                          {item.removedIngredients.length > 0 && (
                            <p className="text-white/45">Sin: <span className="text-white/70 font-bold">{item.removedIngredients.join(', ')}</span></p>
                          )}
                          {item.addedIngredients && item.addedIngredients.length > 0 && (
                            <p className="text-emerald-400">Extras: <span className="font-bold">{item.addedIngredients.join(', ')}</span></p>
                          )}
                          {item.orillaDeQueso && (
                            <p className="text-yellow-400 font-bold">🧀 Con Orilla de Queso</p>
                          )}
                          {item.quesoExtra && (
                            <p className="text-yellow-400 font-bold">🧀 Con Queso Extra</p>
                          )}
                          {item.notes.trim() && (
                            <p className="text-pizza-yellow italic">Nota: "{item.notes}"</p>
                          )}
                        </div>
                      )}

                      {/* Bottom action controls inside cart card */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        
                        {/* Adjust qty */}
                        <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/5 scale-90 -ml-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/70 hover:bg-white/10 disabled:opacity-30 transition-all cursor-pointer font-bold"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-7 text-center font-bold text-white text-xs font-mono">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/70 hover:bg-white/10 transition-all cursor-pointer font-bold"
                          >
                            <Plus size={11} />
                          </button>
                        </div>

                        {/* Edit or Delete */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEditItem(item)}
                            className="p-1.5 text-white/45 hover:text-pizza-yellow hover:bg-white/5 rounded-lg transition-all cursor-pointer text-[10px] font-bold flex items-center gap-1 border border-transparent hover:border-white/5"
                          >
                            🔧 Editar
                          </button>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1.5 text-white/45 hover:text-pizza-red hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                            title="Eliminar pizza"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                      </div>

                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer Total section */}
              <div className="p-4 sm:p-5 bg-black/40 border-t border-white/10 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold text-white/45 uppercase tracking-wider">Total del Pedido:</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white italic font-display">${subtotal}</span>
                    <span className="text-xs font-bold text-white/60 ml-1">MXN</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  disabled={cart.length === 0}
                  className="w-full h-14 bg-pizza-red hover:bg-pizza-red-dark disabled:bg-white/5 disabled:text-white/20 disabled:border-white/5 disabled:cursor-not-allowed text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(225,29,72,0.25)] hover:shadow-[0_0_35px_rgba(225,29,72,0.4)] transition-all cursor-pointer active:scale-[0.98] uppercase tracking-wider border border-pizza-red/15"
                >
                  <Sparkles size={16} className="animate-pulse" />
                  <span>Solicitar Pedido</span>
                  <ArrowRight size={15} />
                </button>
              </div>

            </div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* CHECKOUT MODAL BOX */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-lg bg-[#121212] border border-white/15 rounded-3xl shadow-2xl p-6 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              
              {/* Decorative background light glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-pizza-red/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-pizza-yellow/5 rounded-full blur-2xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5 relative">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-pizza-red/20 text-pizza-red flex items-center justify-center border border-pizza-red/20">
                    <ShoppingBag size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase italic tracking-wider font-display">
                      Confirmar y Mandar a Cocina
                    </h3>
                    <p className="text-[10px] text-white/55">Proporciona tus datos para iniciar la preparación</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center border border-white/10 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Content Form Scrollable */}
              <form onSubmit={handlePlaceKioskOrder} className="space-y-5 overflow-y-auto pr-1 flex-1 max-h-[60vh] no-scrollbar">
                
                {/* 1. Name Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-white/60 uppercase tracking-wide">
                    👤 ¿A qué nombre preparamos tu orden?
                  </label>
                  <p className="text-[10px] text-white/35">El cocinero gritará este nombre en el local para entregarte tu pizza.</p>
                  <input
                    type="text"
                    required
                    placeholder="Escribe tu nombre (Ej. Daniel, Ana, Familia Torres)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-hidden focus:border-pizza-red placeholder-white/20 font-bold"
                  />
                </div>

                {/* 2. Payment Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-black text-white/60 uppercase tracking-wide">
                    💳 Selecciona tu Método de Pago
                  </label>
                  <p className="text-[10px] text-white/35">Paga al instante de manera segura.</p>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        paymentMethod === 'cash'
                          ? 'border-pizza-yellow bg-pizza-yellow-light/10 text-pizza-yellow font-black shadow-md'
                          : 'border-white/5 hover:border-white/10 text-white/60 bg-white/5'
                      }`}
                    >
                      <span className="block text-[10px] uppercase font-bold tracking-wider opacity-60">Pago en Caja</span>
                      <span className="text-xs mt-0.5 block font-bold">💵 Efectivo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('transfer')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        paymentMethod === 'transfer'
                          ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400 font-black shadow-md'
                          : 'border-white/5 hover:border-white/10 text-white/60 bg-white/5'
                      }`}
                    >
                      <span className="block text-[10px] uppercase font-bold tracking-wider opacity-60">Pago Digital</span>
                      <span className="text-xs mt-0.5 block font-bold">🏦 Transferencia / CoDi</span>
                    </button>
                  </div>
                </div>

                {/* Payment specific details */}
                <div className="p-4 bg-black/40 border border-white/5 rounded-2xl">
                  {paymentMethod === 'cash' ? (
                    <div className="space-y-1">
                      <p className="text-xs text-white/80 font-bold flex items-center gap-1.5">
                        <span>💵 Paga directo en caja</span>
                      </p>
                      <p className="text-[11px] text-white/45 leading-relaxed">
                        Manda la orden directamente a la cocina para que empiece su preparación. Deberás pagar la cantidad de <span className="text-white font-bold">${subtotal} MXN</span> en efectivo en la caja al momento de recoger tus pizzas.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs text-white/80 font-bold flex items-center gap-1.5">
                          <span>🏦 Transferencia Electrónica o CoDi</span>
                        </p>
                        <p className="text-[11px] text-white/45 leading-relaxed">
                          Escanea el código QR de abajo con la app de tu banco o utiliza los datos SPEI. Muestra la pantalla de transferencia completada al cajero al recoger.
                        </p>
                      </div>

                      {/* SPEI Account Info */}
                      <div className="space-y-2 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10 text-xs">
                        <div className="flex items-center justify-between font-bold text-emerald-400">
                          <span>DATOS DE CUENTA SANTANDER</span>
                          <span className="text-[9px] bg-emerald-500/25 px-1.5 rounded">SPEI</span>
                        </div>

                        {/* Banco & Beneficiario */}
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <div className="bg-black/30 p-2 rounded-lg border border-white/5">
                            <span className="text-[8px] uppercase text-white/35 block">Banco</span>
                            <span className="font-bold text-white/80">Santander</span>
                          </div>
                          <div className="bg-black/30 p-2 rounded-lg border border-white/5 relative group">
                            <span className="text-[8px] uppercase text-white/35 block">Dueño</span>
                            <span className="font-bold text-white/80 truncate block">{BUSINESS_DETAILS.clabeOwner}</span>
                          </div>
                        </div>

                        {/* CLABE */}
                        <div className="bg-black/30 p-2.5 rounded-lg border border-white/5 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[8px] uppercase text-white/35 block">CLABE Interbancaria (18 dígitos)</span>
                            <span className="font-mono text-[11px] font-bold text-white">{BUSINESS_DETAILS.clabe}</span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyClabe}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all cursor-pointer border border-white/5 shrink-0"
                          >
                            {copiedClabe ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>

                      {/* CoDi QR Code Display */}
                      <div className="flex flex-col items-center justify-center p-3.5 bg-black/50 border border-white/5 rounded-xl space-y-2">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">Código de Pago Rápido CoDi</span>
                        <img 
                          src={codiQrUrl} 
                          alt="Código QR de CoDi" 
                          className="w-40 h-40 rounded-xl border border-white/15"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[9px] text-white/30 italic text-center">
                          Total a transferir: <span className="text-white font-bold">${subtotal} MXN</span>
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Totals Summary */}
                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 flex justify-between items-center text-xs">
                  <span className="text-white/45 uppercase tracking-wider font-bold">Monto total de tu orden:</span>
                  <span className="text-lg font-black text-pizza-yellow italic font-display">${subtotal} MXN</span>
                </div>

                {/* Checkout Submission Actions */}
                <div className="border-t border-white/10 pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-xs font-black transition-all cursor-pointer active:scale-95 text-center uppercase tracking-wider border border-white/5"
                  >
                    Regresar
                  </button>
                  <button
                    type="submit"
                    disabled={!customerName.trim()}
                    className="flex-1 py-3.5 bg-pizza-red hover:bg-pizza-red-dark disabled:bg-white/5 disabled:text-white/20 disabled:cursor-not-allowed text-white rounded-2xl text-xs font-black transition-all cursor-pointer active:scale-95 text-center uppercase tracking-wider shadow-lg shadow-pizza-red/15 border border-pizza-red/15"
                  >
                    Confirmar Pedido 🍕
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
