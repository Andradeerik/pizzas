import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem } from '../types';
import { BUSINESS_DETAILS } from '../data/pizzaMenu';
import { ShoppingBag, Trash2, Edit3, Clock, User, ArrowRight, CheckCircle2, QrCode, Copy, Check, Image, Upload, Phone } from 'lucide-react';

interface CartViewProps {
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onEditItem: (item: CartItem) => void;
  setActiveTab: (tab: 'menu' | 'cart' | 'location') => void;
  onPlaceSimulatedOrder?: (order: { 
    id: string; 
    customerName: string; 
    pickupTime: string; 
    items: CartItem[]; 
    subtotal: number;
    paymentMethod?: 'cash' | 'transfer';
    receiptImage?: string;
  }) => void;
  isKioskMode?: boolean;
}

export default function CartView({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onEditItem,
  setActiveTab,
  onPlaceSimulatedOrder,
  isKioskMode = false,
}: CartViewProps) {
  const [customerName, setCustomerName] = useState(() => {
    if (isKioskMode) return '';
    return localStorage.getItem('pizzas_la_nueva_client_name') || '';
  });
  const [pickupTimeOption, setPickupTimeOption] = useState<string>('asap');
  const [customTime, setCustomTime] = useState<string>('19:00');
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [copiedClabe, setCopiedClabe] = useState(false);
  const [copiedOwner, setCopiedOwner] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [savedWhatsappUrl, setSavedWhatsappUrl] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash');
  const [receiptImage, setReceiptImage] = useState<string>('');
  const [receiptUploading, setReceiptUploading] = useState(false);

  // Helper to add minutes to current time and format as H:MM PM
  const getCalculatedTimeStr = (minutesToAdd: number): string => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + minutesToAdd);
    let hours = d.getHours();
    const mins = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const minsStr = mins < 10 ? '0' + mins : mins;
    return `${hours}:${minsStr} ${ampm}`;
  };

  // Helper to add minutes to current time and format as 24-hour HH:MM
  const getCalculatedTime24 = (minutesToAdd: number): string => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + minutesToAdd);
    const hours = d.getHours();
    const mins = d.getMinutes();
    const hoursStr = hours < 10 ? `0${hours}` : hours;
    const minsStr = mins < 10 ? `0${mins}` : mins;
    return `${hoursStr}:${minsStr}`;
  };

  const customTimeFormat12 = (time24: string): string => {
    if (!time24) return '';
    const parts = time24.split(':');
    let hours = parseInt(parts[0]);
    const mins = parseInt(parts[1]);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const minsStr = mins < 10 ? '0' + mins : mins;
    return `${hours}:${minsStr} ${ampm}`;
  };

  const validateSelectedTime = (option: string, time24: string): { isValid: boolean; message: string } => {
    if (option !== 'custom') {
      return { isValid: true, message: '' };
    }

    if (!time24) {
      return { isValid: false, message: 'Por favor selecciona una hora' };
    }

    const parts = time24.split(':');
    const hour = parseInt(parts[0]);
    const min = parseInt(parts[1]);
    const totalSelectedMinutes = hour * 60 + min;

    // Business Hours limits: 6:00 PM to 11:30 PM (18:00 to 23:30)
    const openMinutes = 18 * 60; // 1080
    const closeMinutes = 23 * 60 + 30; // 1410

    if (totalSelectedMinutes < openMinutes || totalSelectedMinutes > closeMinutes) {
      return { 
        isValid: false, 
        message: 'El local está cerrado a esa hora (Abierto 6:00 PM - 11:30 PM)' 
      };
    }

    // Past time limits
    const now = new Date();
    const currentDay = now.getDay();
    if (currentDay !== 1) { // 1 is Monday (closed anyway)
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const totalCurrentMinutes = currentHour * 60 + currentMin;

      if (totalSelectedMinutes < totalCurrentMinutes - 5) {
        return {
          isValid: false,
          message: 'La hora seleccionada ya pasó. Elige una hora futura.'
        };
      }
    }

    return { isValid: true, message: '' };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
        setReceiptUploading(false);
      };
      reader.onerror = () => {
        alert('Error al leer el archivo. Inténtalo de nuevo.');
        setReceiptUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Persist customer name
  useEffect(() => {
    if (!isKioskMode) {
      localStorage.setItem('pizzas_la_nueva_client_name', customerName);
    } else {
      localStorage.removeItem('pizzas_la_nueva_client_name');
    }
  }, [customerName, isKioskMode]);

  // Generate random order ID once when cart has items
  useEffect(() => {
    if (cartItems.length > 0 && !orderId) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      setOrderId(`#LN-${rand}`);
    }
  }, [cartItems, orderId]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  }, [cartItems]);

  const formattedPickupTime = useMemo(() => {
    if (pickupTimeOption === 'asap') return 'Lo antes posible (15-20 minutos)';
    if (pickupTimeOption === '30min') return `En 30 minutos (aprox. ${getCalculatedTimeStr(30)})`;
    if (pickupTimeOption === '45min') return `En 45 minutos (aprox. ${getCalculatedTimeStr(45)})`;
    if (pickupTimeOption === '1hour') return `En 1 hora (aprox. ${getCalculatedTimeStr(60)})`;
    return `A las ${customTimeFormat12(customTime)}`;
  }, [pickupTimeOption, customTime]);

  const handleCopyClabe = () => {
    navigator.clipboard.writeText(BUSINESS_DETAILS.clabe || '');
    setCopiedClabe(true);
    setTimeout(() => setCopiedClabe(false), 2000);
  };

  const handleCopyOwner = () => {
    navigator.clipboard.writeText(BUSINESS_DETAILS.clabeOwner || '');
    setCopiedOwner(true);
    setTimeout(() => setCopiedOwner(false), 2000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText('5577803079');
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      alert('Por favor ingresa tu nombre para poder preparar tu orden.');
      return;
    }

    // Generate WhatsApp Text
    let text = `🍕 *PIZZAS LA NUEVA - NUEVA ORDEN* 🍕\n\n`;
    text += `👤 *Cliente:* ${customerName.trim()}\n`;
    text += `🕒 *Hora de recogida:* ${formattedPickupTime}\n`;
    text += `💳 *Método de Pago:* ${paymentMethod === 'transfer' ? 'Transferencia / CoDi 🏦' : 'Efectivo al Recoger 💵'}\n`;
    text += `🎫 *Pedido:* ${orderId}\n`;
    text += `───────────────────\n\n`;

    cartItems.forEach((item) => {
      text += `📦 *${item.quantity}x ${item.pizza.name}* (${item.selectedSize})\n`;
      
      if (item.removedIngredients.length > 0) {
        text += `   ↳ _Sin: ${item.removedIngredients.join(', ')}_\n`;
      }
      
      if (item.addedIngredients && item.addedIngredients.length > 0) {
        text += `   ↳ _Extras: ${item.addedIngredients.join(', ')}_\n`;
      }

      if (item.orillaDeQueso) {
        text += `   ↳ _Con Orilla de Queso 🧀_\n`;
      }

      if (item.quesoExtra) {
        text += `   ↳ _Con Queso Extra 🧀_\n`;
      }

      if (item.notes.trim()) {
        text += `   ↳ _Nota: "${item.notes.trim()}"_\n`;
      }
      text += `   _Precio: $${item.totalPrice} MXN_\n\n`;
    });

    text += `───────────────────\n`;
    text += `💰 *TOTAL A PAGAR:* $${subtotal} MXN\n\n`;
    text += `🏦 *Si deseas pagar por Transferencia (CLABE):*\n`;
    text += `\`${BUSINESS_DETAILS.clabe}\` (Pizzas La Nueva)\n\n`;
    text += `📍 Recogeré en el local (Av. Mañana y Despertar).\n`;
    text += `⚡ _Pedido generado desde nuestra Web App_`;

    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/${BUSINESS_DETAILS.whatsappNumber}?text=${encodedText}`;

    setSavedWhatsappUrl(whatsappUrl);

    // Call simulated order hook to send to locatario dashboard
    if (onPlaceSimulatedOrder) {
      onPlaceSimulatedOrder({
        id: orderId,
        customerName: customerName.trim(),
        pickupTime: formattedPickupTime,
        items: cartItems,
        subtotal,
        paymentMethod,
        receiptImage
      });
    }

    // Trigger Success State
    setOrderSent(true);
  };

  const handleResetOrder = () => {
    onClearCart();
    setOrderSent(false);
    setOrderId('');
    if (isKioskMode) {
      setCustomerName('');
    }
  };

  if (orderSent) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 text-center pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#121212] rounded-3xl border border-white/10 p-6 sm:p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
        >
          {/* Confetti-like decoration circles */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-pizza-yellow/10 rounded-full" />
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-pizza-red/10 rounded-full" />

          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-emerald-500/20">
            <CheckCircle2 size={36} />
          </div>

          <h2 className="text-2xl font-black text-white mb-2 uppercase italic font-display text-pizza-yellow">¡Pedido Recibido!</h2>
          <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] text-emerald-400 font-bold animate-pulse mx-auto">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            <span>Registrado en Panel de Cocina {isKioskMode ? 'del Local' : '(Emulado)'}</span>
          </div>
          {isKioskMode ? (
            <div className="mb-5 p-4 bg-pizza-yellow/10 border border-pizza-yellow/20 text-pizza-yellow rounded-2xl text-xs font-bold leading-relaxed max-w-xs mx-auto text-center">
              📢 ¡Pedido enviado a cocina! Puedes realizar tu pago en la caja en efectivo o transferencia. Toma nota de tu número de orden: <span className="text-white font-black">{orderId}</span>.
            </div>
          ) : (
            <p className="text-xs text-white/70 mb-5 max-w-xs mx-auto">
              Tu pedido ha sido enviado al locatario de Pizzas La Nueva. El cocinero empezará a prepararla en breve.
            </p>
          )}

          {/* Ticket de Recogida */}
          <div className="bg-[#0a0a0a] rounded-2xl border border-white/10 p-5 text-left mb-6 relative">
            {/* Scalloped top border */}
            <div className="absolute top-0 inset-x-0 flex justify-between px-2 -translate-y-[5px]">
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full bg-[#121212] border border-white/10" />
              ))}
            </div>

            <div className="flex items-center justify-between border-b border-dashed border-white/10 pb-3 mb-4">
              <div>
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Orden</span>
                <p className="text-lg font-black text-white">{orderId}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Cliente</span>
                <p className="text-sm font-bold text-white/80">{customerName}</p>
              </div>
            </div>

            <div className="space-y-3 border-b border-dashed border-white/10 pb-4 mb-4">
              {cartItems.map((item) => (
                <div key={item.id} className="text-xs text-white/90">
                  <div className="flex justify-between font-bold text-white/80">
                    <span>{item.quantity}x {item.pizza.name} ({item.selectedSize})</span>
                    <span>${item.totalPrice} MXN</span>
                  </div>
                  
                  {item.removedIngredients.length > 0 && (
                    <p className="text-[10px] text-white/40 pl-4 mt-0.5">
                      Sin: {item.removedIngredients.join(', ')}
                    </p>
                  )}

                  {item.addedIngredients && item.addedIngredients.length > 0 && (
                    <p className="text-[10px] text-emerald-400/80 pl-4 mt-0.5">
                      + Extras: {item.addedIngredients.join(', ')}
                    </p>
                  )}

                  {item.orillaDeQueso && (
                    <p className="text-[10px] text-yellow-400/80 pl-4 mt-0.5 flex items-center gap-1">
                      <span>🧀 Con Orilla de Queso</span>
                    </p>
                  )}

                  {item.quesoExtra && (
                    <p className="text-[10px] text-yellow-400/80 pl-4 mt-0.5 flex items-center gap-1">
                      <span>🧀 Con Queso Extra</span>
                    </p>
                  )}

                  {item.notes.trim() && (
                    <p className="text-[10px] text-pizza-yellow pl-4 mt-0.5 italic">
                      Nota: "{item.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm mb-4">
              <span className="font-bold text-white/60">Total a Pagar</span>
              <span className="text-xl font-black text-pizza-yellow">${subtotal} MXN</span>
            </div>

            <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex items-center gap-3">
              <Clock size={16} className="text-pizza-red" />
              <div>
                <span className="text-[9px] uppercase font-bold text-white/40">Hora Estimada de Recogida</span>
                <p className="text-xs font-bold text-white/80">{formattedPickupTime}</p>
              </div>
            </div>

            {/* Payment Method Details in Ticket */}
            <div className="mt-4 pt-4 border-t border-dashed border-white/10 space-y-2 text-center">
              {paymentMethod === 'cash' ? (
                <div className="bg-white/5 border border-white/5 p-3 rounded-xl flex items-center justify-center gap-2">
                  <span className="text-xs font-bold text-white/80">💵 Pago en Efectivo al Recoger</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Datos para Transferencia / CoDi</p>
                  
                  {/* Celular / CoDi */}
                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-2.5 rounded-xl flex items-center justify-between gap-2">
                    <div className="text-left font-mono text-[11px] text-white/90">
                      <span className="text-[8px] block text-emerald-400 font-sans font-bold uppercase">CELULAR (CoDi)</span>
                      55 7780 3079
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all scale-90 shrink-0 cursor-pointer"
                      title="Copiar Celular"
                    >
                      {copiedPhone ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  </div>

                  {/* CLABE */}
                  <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                    <div className="text-left font-mono text-[11px] text-white/80 select-all break-all">
                      <span className="text-[8px] block text-white/30 font-sans uppercase">CLABE</span>
                      {BUSINESS_DETAILS.clabe}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyClabe}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all scale-90 shrink-0 cursor-pointer"
                      title="Copiar CLABE"
                    >
                      {copiedClabe ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  </div>

                  {receiptImage && (
                    <div className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1">
                      <span>✓ Comprobante adjuntado al Panel de Cocina</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col items-center justify-center pt-3 border-t border-white/10 border-dashed">
              <div className="w-32 h-10 bg-white/5 flex items-center justify-center rounded-xs opacity-80 mb-2 border border-white/10">
                {/* Simulated Barcode */}
                <div className="w-full h-8 px-2 flex justify-between bg-[#121212] py-1">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-full bg-white"
                      style={{ width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2)}px` }}
                    />
                  ))}
                </div>
              </div>
              <span className="text-[10px] font-mono text-white/40 tracking-widest">{orderId}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            {savedWhatsappUrl && !isKioskMode && (
              <button
                type="button"
                onClick={() => window.open(savedWhatsappUrl, '_blank', 'noopener,noreferrer')}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.3)] cursor-pointer flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.734-1.453L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.528 1.967 14.069.94 11.457.94 6.021.94 1.598 5.311 1.594 10.74c-.001 1.639.429 3.236 1.244 4.634L1.88 20.894l5.485-1.432z" />
                </svg>
                <span>Enviar por WhatsApp (Opcional)</span>
              </button>
            )}
            <button
              id="success-new-order-btn"
              onClick={handleResetOrder}
              className="w-full py-3 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-xl text-sm font-bold transition-all shadow-md cursor-pointer"
            >
              Hacer otra orden
            </button>
            <button
              id="success-view-maps-btn"
              onClick={() => setActiveTab('location')}
              className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-bold transition-all cursor-pointer border border-white/10"
            >
              Ver mapa para recoger
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-28">
      <h2 className="text-2xl font-black text-white tracking-tight mb-1 uppercase italic font-display">Tu Orden</h2>
      <p className="text-xs text-white/50 mb-6">Completa tus datos y envía tu pedido directo por WhatsApp.</p>

      {cartItems.length === 0 ? (
        <div className="text-center bg-[#121212] border border-white/10 rounded-3xl p-10 py-16 shadow-lg">
          <div className="w-20 h-20 bg-pizza-yellow-light text-pizza-yellow rounded-full flex items-center justify-center mx-auto mb-6 border border-pizza-yellow/20 shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse">
            <ShoppingBag size={32} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Tu carrito está vacío</h3>
          <p className="text-sm text-white/60 mb-6 max-w-xs mx-auto">
            ¡Agrega unas deliciosas pizzas recién horneadas de nuestro menú para empezar!
          </p>
          <button
            id="empty-cart-go-menu-btn"
            onClick={() => setActiveTab('menu')}
            className="px-6 py-3 bg-pizza-red hover:bg-pizza-red-dark text-white font-bold rounded-xl text-sm shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all cursor-pointer"
          >
            Explorar Menú
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {/* Order Details Form */}
          <form id="cart-form" onSubmit={handleSendOrder} className="space-y-6">
            {/* 1. Cliente Information */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
                <User size={15} className="text-pizza-red" />
                <span>1. Datos de recogida</span>
              </h3>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wide mb-1.5">
                  ¿A nombre de quién preparamos el pedido?
                </label>
                <div className="relative">
                  <input
                    id="client-name-input"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isKioskMode ? "Escribe tu nombre para llamarte al estar lista" : "Ej. Erik Daniel Martínez"}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="words"
                    spellCheck="false"
                    data-lpignore="true"
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-white/30 focus:outline-hidden focus:ring-2 focus:ring-pizza-red/40 focus:border-pizza-red transition-all"
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                </div>
              </div>
            </div>

            {/* 2. Pickup Time Selector Summary Card */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
                <Clock size={15} className="text-pizza-red" />
                <span>2. Hora de recogida en local</span>
              </h3>
              <p className="text-xs text-white/50">
                Pizzas La Nueva NO cuenta con servicio a domicilio. Recoge tu pedido calientito en nuestra sucursal.
              </p>

              <div 
                type="button"
                onClick={() => setIsTimePickerOpen(true)}
                className="group p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 hover:border-pizza-red/40"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-pizza-red-light text-pizza-red flex items-center justify-center border border-pizza-red/20 shadow-xs">
                    <Clock size={22} className="animate-pulse" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-white/35 font-black tracking-wider">Hora programada</span>
                    <span className="text-sm font-black text-white group-hover:text-pizza-yellow transition-colors">
                      {formattedPickupTime}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTimePickerOpen(true);
                  }}
                  className="px-4 py-2 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer active:scale-95 uppercase tracking-wider border border-pizza-red/15"
                >
                  Cambiar
                </button>
              </div>
            </div>

            {/* 3. Items list */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-5 shadow-lg space-y-4">
              <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center justify-between border-b border-white/10 pb-2">
                <span>3. Tu Pedido</span>
                <span className="text-xs text-pizza-red font-bold bg-pizza-red-light px-2.5 py-0.5 rounded-full">
                  {cartItems.length} {cartItems.length > 1 ? 'Pizzas' : 'Pizza'}
                </span>
              </h3>

              <div className="divide-y divide-white/5">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-3.5 items-start">
                    {/* Tiny Pizza Image */}
                    <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-inner border border-white/10 shrink-0 bg-white/5">
                      <img
                        src={item.pizza.image}
                        alt={item.pizza.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white tracking-tight truncate">
                          {item.pizza.name}
                        </h4>
                        <span className="text-sm font-black text-white shrink-0">
                          ${item.totalPrice} MXN
                        </span>
                      </div>

                      {/* Config attributes */}
                      <p className="text-xs font-bold text-white/50 mt-0.5">
                        Tamaño: <span className="text-pizza-red">{item.selectedSize}</span>
                      </p>

                      {item.removedIngredients.length > 0 && (
                        <p className="text-[11px] text-white/55 mt-1 bg-white/5 px-2 py-0.5 rounded-lg inline-block border border-white/5">
                          Sin: <span className="font-semibold text-white/70">{item.removedIngredients.join(', ')}</span>
                        </p>
                      )}

                      {item.addedIngredients && item.addedIngredients.length > 0 && (
                        <p className="text-[11px] text-emerald-400/80 mt-1 bg-emerald-500/5 px-2 py-0.5 rounded-lg inline-block border border-emerald-500/10">
                          + Extras: <span className="font-semibold text-white/70">{item.addedIngredients.join(', ')}</span>
                        </p>
                      )}

                      {(item.orillaDeQueso || item.quesoExtra) && (
                        <div className="flex gap-1.5 flex-wrap mt-1">
                          {item.orillaDeQueso && (
                            <span className="text-[10px] text-yellow-400 bg-yellow-400/10 border border-yellow-500/20 px-2 py-0.5 rounded-full font-bold">
                              🧀 Orilla de Queso
                            </span>
                          )}
                          {item.quesoExtra && (
                            <span className="text-[10px] text-yellow-400 bg-yellow-400/10 border border-yellow-500/20 px-2 py-0.5 rounded-full font-bold">
                              🧀 Queso Extra
                            </span>
                          )}
                        </div>
                      )}

                      {item.notes.trim() && (
                        <p className="text-[11px] text-pizza-yellow mt-1 pl-1 italic">
                          Nota: "{item.notes}"
                        </p>
                      )}

                      {/* Action buttons */}
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/5">
                        {/* Adjust qty */}
                        <div className="flex items-center bg-white/5 rounded-xl p-0.5 border border-white/10 scale-90 -ml-2 origin-left">
                          <button
                            type="button"
                            id={`qty-dec-btn-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/70 hover:bg-white/10 disabled:opacity-35 transition-all cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-7 text-center font-bold text-white text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            id={`qty-inc-btn-${item.id}`}
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/70 hover:bg-white/10 transition-all cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {/* Edit & Delete */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            id={`edit-item-btn-${item.id}`}
                            onClick={() => onEditItem(item)}
                            className="p-1.5 text-white/40 hover:text-pizza-red rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                            title="Editar pizza"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            id={`delete-item-btn-${item.id}`}
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1.5 text-white/40 hover:text-pizza-red rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                            title="Eliminar de la orden"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
              </div>

              {/* Opciones de Pago Interactivas (Efectivo vs Transferencia/CoDi) */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-bold text-white/70 uppercase">Opciones de Pago</span>
                  <span className="text-[10px] bg-pizza-red/15 text-pizza-red font-bold px-2 py-0.5 rounded-full border border-pizza-red/20">Pago 100% Seguro</span>
                </div>

                {/* Tab selector */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-white/5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      paymentMethod === 'cash'
                        ? 'bg-pizza-red text-white'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    💵 Efectivo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transfer')}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      paymentMethod === 'transfer'
                        ? 'bg-pizza-red text-white'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    🏦 Transferencia
                  </button>
                </div>

                {paymentMethod === 'cash' ? (
                  <div className="space-y-1 py-1">
                    <p className="text-xs text-white/70 font-semibold flex items-center gap-1.5">
                      <span>💵 Pago contra entrega</span>
                    </p>
                    <p className="text-xs text-white/40 leading-relaxed">
                      Paga en efectivo al recoger tu pizza recién salida del horno en nuestro local. Por favor, intenta llevar cambio si es posible.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5 pt-1">
                    {/* Datos de Transferencia */}
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                          🏦 TRANSFERENCIA BANCARIA (SPEI)
                        </span>
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-black px-1.5 py-0.5 rounded">Datos de Cuenta</span>
                      </div>
                      <p className="text-xs text-white/60">
                        Realiza tu transferencia SPEI con los siguientes datos:
                      </p>
                      
                      <div className="space-y-2">
                        {/* Banco */}
                        <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                          <div className="font-mono text-xs text-white/95">
                            <span className="text-[8px] block text-white/30 font-sans uppercase">Banco</span>
                            Santander
                          </div>
                        </div>

                        {/* Beneficiario */}
                        <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                          <div className="font-mono text-xs text-white/95">
                            <span className="text-[8px] block text-white/30 font-sans uppercase">Beneficiario / Dueño</span>
                            {BUSINESS_DETAILS.clabeOwner}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyOwner}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all cursor-pointer border border-white/10"
                            title="Copiar Beneficiario"
                          >
                            {copiedOwner ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          </button>
                        </div>

                        {/* CLABE */}
                        <div className="bg-black/40 border border-white/5 p-2.5 rounded-xl flex items-center justify-between gap-2">
                          <div className="font-mono text-xs text-white/95 select-all">
                            <span className="text-[8px] block text-white/30 font-sans uppercase">CLABE Interbancaria (18 dígitos)</span>
                            {BUSINESS_DETAILS.clabe}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyClabe}
                            className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all cursor-pointer border border-white/10"
                            title="Copiar CLABE"
                          >
                            {copiedClabe ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Instruction text */}
                    <p className="text-[10px] text-white/40 leading-relaxed text-center">
                      Una vez realizada la transferencia, puedes subir tu comprobante de pago aquí abajo para agilizar la preparación de tu orden en cocina.
                    </p>

                    {/* Screenshot Receipt Uploader */}
                  <div className="space-y-1.5 border-t border-white/5 pt-3">
                    <label className="text-[10px] text-white/50 font-bold uppercase tracking-wider flex items-center justify-between">
                      <span>📤 Sube tu comprobante de pago</span>
                      <span className="text-[8px] bg-white/5 px-1.5 py-0.5 rounded text-white/40 font-normal">Opcional</span>
                    </label>
                      
                      {!receiptImage ? (
                        <label className="border-2 border-dashed border-white/10 hover:border-pizza-red/40 bg-white/5 hover:bg-pizza-red/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <Upload size={18} className="text-white/30 group-hover:text-pizza-red transition-colors" />
                          <div className="text-center">
                            <span className="text-xs font-bold text-white/70 block group-hover:text-white transition-colors">
                              {receiptUploading ? 'Cargando imagen...' : 'Seleccionar Comprobante'}
                            </span>
                            <span className="text-[10px] text-white/30 block mt-0.5">Captura de pantalla o foto</span>
                          </div>
                        </label>
                      ) : (
                        <div className="bg-black/40 border border-white/10 p-3 rounded-xl flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-white/5">
                              <img src={receiptImage} alt="Comprobante" className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-white truncate block">comprobante.jpg</span>
                              <span className="text-[9px] text-emerald-400 font-bold block">✓ Listo para enviar</span>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => setReceiptImage('')}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-white rounded-lg transition-all cursor-pointer border border-red-500/10 text-xs"
                          >
                            Quitar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Total Card */}
              <div className="bg-[#0a0a0a] rounded-2xl p-4 border border-white/10 space-y-2 mt-4">
                <div className="flex justify-between text-xs text-white/50 font-medium">
                  <span>Subtotal</span>
                  <span>${subtotal} MXN</span>
                </div>
                <div className="flex justify-between text-xs text-white/50 font-medium">
                  <span>Cargo por empaque / caja</span>
                  <span className="text-emerald-400 font-bold">¡GRATIS!</span>
                </div>
                <div className="flex justify-between items-baseline pt-2.5 border-t border-white/10">
                  <span className="text-sm font-bold text-white/70">Total Recogida</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white">${subtotal}</span>
                    <span className="text-xs font-bold text-white/60 ml-1">MXN</span>
                  </div>
                </div>
              </div>

            {/* Submit Action */}
            <button
              type="submit"
              id="submit-order-btn"
              disabled={!customerName.trim()}
              className="w-full h-15 bg-pizza-red hover:bg-pizza-red-dark disabled:bg-white/5 disabled:text-white/25 disabled:border-white/5 disabled:cursor-not-allowed text-white rounded-2xl font-black flex items-center justify-center gap-2.5 shadow-[0_0_20px_rgba(225,29,72,0.4)] active:scale-[0.99] transition-all cursor-pointer"
            >
              <span>{isKioskMode ? 'Confirmar Pedido y Enviar a Cocina' : 'Pedir por WhatsApp'}</span>
              <ArrowRight size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Time Picker Modal/Pop-up */}
      <AnimatePresence>
        {isTimePickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTimePickerOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-md bg-[#121212] border border-white/15 rounded-3xl shadow-2xl p-6 overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              {/* Decorative accent background lights */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-pizza-red/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-pizza-yellow/5 rounded-full blur-2xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5 relative">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-pizza-red/20 text-pizza-red flex items-center justify-center border border-pizza-red/20">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white uppercase italic tracking-wide font-display">
                      Hora de Recogida
                    </h3>
                    <p className="text-[10px] text-white/50">Programar o cambiar tu horario</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTimePickerOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center border border-white/10 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Content scrollable wrapper to ensure it fits mobile screens perfectly */}
              <div className="overflow-y-auto pr-1 space-y-5 flex-1 max-h-[60vh] no-scrollbar">
                
                {/* Info Box about Store Hours */}
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-[11px] leading-relaxed text-white/70">
                  🕒 <span className="text-white font-bold">Horario del Local:</span> Martes a Domingo de <span className="text-pizza-yellow font-bold">6:00 PM a 11:30 PM</span> (Lunes cerrado). Se reciben pedidos hasta las <span className="text-white font-bold">11:15 PM</span>.
                </div>

                {/* 1. Quick Presets Section */}
                <div className="space-y-2.5">
                  <span className="text-[10px] text-white/40 uppercase font-black tracking-wider block">
                    ⚡ Accesos Rápidos:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'asap', label: 'Inmediato', sub: '15-20 min' },
                      { id: '30min', label: 'En 30 minutos', sub: `Aprox. ${getCalculatedTimeStr(30)}` },
                      { id: '45min', label: 'En 45 minutos', sub: `Aprox. ${getCalculatedTimeStr(45)}` },
                      { id: '1hour', label: 'En 1 hora', sub: `Aprox. ${getCalculatedTimeStr(60)}` }
                    ].map((preset) => {
                      const isSelected = pickupTimeOption === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setPickupTimeOption(preset.id);
                            // Set a valid custom time too as a fallback
                            const calculatedCustom = getCalculatedTime24(preset.id === 'asap' ? 20 : preset.id === '30min' ? 30 : preset.id === '45min' ? 45 : 60);
                            setCustomTime(calculatedCustom);
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-pizza-red bg-pizza-red-light text-pizza-red font-bold shadow-md shadow-pizza-red/5'
                              : 'border-white/5 hover:border-white/10 text-white/70 bg-white/5 hover:bg-white/8 active:scale-[0.98]'
                          }`}
                        >
                          <span className={`block text-[10px] uppercase font-black ${isSelected ? 'text-pizza-red' : 'text-white/45'}`}>
                            {preset.label}
                          </span>
                          <span className={`text-xs mt-0.5 block ${isSelected ? 'text-white font-black' : 'text-white/80'}`}>
                            {preset.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Divider */}
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink mx-3 text-[9px] text-white/30 uppercase font-black tracking-widest">O programar hora</span>
                  <div className="flex-grow border-t border-white/5"></div>
                </div>

                {/* 2. Custom Time Android/iOS Selector Wheel Grid */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-white/40 uppercase font-black tracking-wider block">
                      ⏰ Seleccionar Hora Específica:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPickupTimeOption('custom');
                      }}
                      className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border transition-all ${
                        pickupTimeOption === 'custom'
                          ? 'bg-pizza-yellow text-black border-pizza-yellow'
                          : 'bg-white/5 text-white/60 border-white/10 hover:text-white'
                      }`}
                    >
                      Usar Personalizada
                    </button>
                  </div>

                  {/* Android/iOS style Tactile selector columns */}
                  <div className="grid grid-cols-2 gap-3 bg-black/40 p-3.5 rounded-2xl border border-white/5">
                    
                    {/* Column 1: HOURS (Evening/Night only) */}
                    <div className="space-y-1.5 text-center">
                      <span className="text-[9px] uppercase font-black text-white/40 tracking-wider block mb-1">Hora (PM)</span>
                      <div className="grid grid-cols-3 gap-1.5 max-h-[140px] overflow-y-auto pr-1 no-scrollbar">
                        {[18, 19, 20, 21, 22, 23].map((h) => {
                          const formattedH = h > 12 ? h - 12 : h;
                          const currentSelectedH = parseInt(customTime.split(':')[0]);
                          const isHourSelected = currentSelectedH === h && pickupTimeOption === 'custom';
                          return (
                            <button
                              key={h}
                              type="button"
                              onClick={() => {
                                setPickupTimeOption('custom');
                                const currentM = customTime.split(':')[1] || '00';
                                const newHStr = h < 10 ? `0${h}` : `${h}`;
                                setCustomTime(`${newHStr}:${currentM}`);
                              }}
                              className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                                isHourSelected
                                  ? 'bg-pizza-red text-white border-pizza-red shadow-sm'
                                  : 'bg-white/5 border-white/5 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              {formattedH} PM
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column 2: MINUTES (5-minute steps) */}
                    <div className="space-y-1.5 text-center">
                      <span className="text-[9px] uppercase font-black text-white/40 tracking-wider block mb-1">Minutos</span>
                      <div className="grid grid-cols-3 gap-1.5 max-h-[140px] overflow-y-auto pr-1 no-scrollbar">
                        {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => {
                          const currentSelectedM = customTime.split(':')[1] || '00';
                          const isMinSelected = currentSelectedM === m && pickupTimeOption === 'custom';
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setPickupTimeOption('custom');
                                const currentH = customTime.split(':')[0] || '19';
                                setCustomTime(`${currentH}:${m}`);
                              }}
                              className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                                isMinSelected
                                  ? 'bg-pizza-red text-white border-pizza-red shadow-sm'
                                  : 'bg-white/5 border-white/5 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              :{m}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* Displays selected exact custom time */}
                  <div className="p-3.5 bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-1.5">
                    <span className="text-[10px] text-white/35 font-bold uppercase tracking-wider">Hora programada final:</span>
                    <span className="text-xl font-black tracking-wide text-pizza-yellow italic font-display">
                      {pickupTimeOption === 'custom' 
                        ? `${customTimeFormat12(customTime)}` 
                        : `${formattedPickupTime}`
                      }
                    </span>

                    {/* Store Closure & Past Verification Rules */}
                    {(() => {
                      const validation = validateSelectedTime(pickupTimeOption, customTime);
                      if (!validation.isValid) {
                        return (
                          <div className="text-[10px] font-bold text-pizza-red bg-pizza-red/10 border border-pizza-red/20 px-3 py-1 rounded-xl animate-bounce mt-1 text-center">
                            ⚠️ {validation.message}
                          </div>
                        );
                      } else {
                        return (
                          <div className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl mt-1 text-center">
                            ✅ Horario de entrega válido
                          </div>
                        );
                      }
                    })()}
                  </div>

                </div>

              </div>

              {/* Confirm / Save Button */}
              <div className="border-t border-white/10 pt-4 mt-5">
                <button
                  type="button"
                  onClick={() => setIsTimePickerOpen(false)}
                  disabled={!validateSelectedTime(pickupTimeOption, customTime).isValid}
                  className="w-full h-12 bg-pizza-red hover:bg-pizza-red-dark disabled:bg-white/5 disabled:text-white/25 disabled:border-white/5 disabled:cursor-not-allowed text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-md hover:shadow-pizza-red/15 transition-all cursor-pointer active:scale-[0.98] uppercase tracking-wider border border-pizza-red/15"
                >
                  <span>Confirmar Horario</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
