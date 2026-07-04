import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, X, Share, PlusSquare, Sparkles } from 'lucide-react';

export default function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deviceType, setDeviceType] = useState<'ios' | 'android' | 'other'>('other');

  useEffect(() => {
    // Check if dismissed before
    const dismissed = localStorage.getItem('pizzas_la_nueva_pwa_dismissed');
    if (dismissed === 'true') {
      return;
    }

    // Check if already in standalone display mode (installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
      || (window.navigator as any).standalone 
      || document.referrer.includes('android-app://');

    if (isStandalone) {
      return;
    }

    // Identify user agent
    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isAndroid = /android/.test(ua);

    if (isIos) {
      setDeviceType('ios');
      // Delay prompt slightly for better user experience
      const timer = setTimeout(() => setShowPrompt(true), 4000);
      return () => clearTimeout(timer);
    } else if (isAndroid) {
      setDeviceType('android');
      const timer = setTimeout(() => setShowPrompt(true), 4000);
      return () => clearTimeout(timer);
    } else {
      setDeviceType('other');
      // On desktop, maybe show standard browser install instructions
      const timer = setTimeout(() => setShowPrompt(true), 6000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('pizzas_la_nueva_pwa_dismissed', 'true');
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-18 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-40">
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        className="bg-[#121212]/95 backdrop-blur-md text-white rounded-2xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/10 flex gap-3.5 relative overflow-hidden"
      >
        {/* Subtle decorative background shine */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-pizza-yellow/10 rounded-full blur-xl pointer-events-none" />

        {/* Close button */}
        <button
          id="close-pwa-prompt-btn"
          onClick={handleDismiss}
          className="absolute top-2.5 right-2.5 text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X size={15} />
        </button>

        {/* Icon */}
        <div className="w-10 h-10 bg-pizza-red rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(225,29,72,0.3)]">
          <Download size={18} className="text-white animate-bounce" />
        </div>

        {/* Text */}
        <div className="pr-4 space-y-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-xs font-black tracking-wide uppercase text-pizza-yellow flex items-center gap-1">
              <Sparkles size={11} className="fill-pizza-yellow" />
              <span>Instalar Aplicación</span>
            </h4>
          </div>
          <p className="text-xs font-bold text-white">¡Ordena más rápido desde tu celular!</p>

          {deviceType === 'ios' && (
            <p className="text-[10px] text-white/50 leading-relaxed pt-1 flex items-center gap-1 flex-wrap">
              <span>Toca</span>
              <Share size={12} className="inline text-blue-400 animate-pulse" />
              <span>en Safari y selecciona</span>
              <strong className="text-white font-bold inline-flex items-center gap-0.5">
                <PlusSquare size={12} /> Agregar a pantalla de inicio
              </strong>
            </p>
          )}

          {deviceType === 'android' && (
            <p className="text-[10px] text-white/50 leading-relaxed pt-1">
              Toca los <strong className="text-white">tres puntos (⋮)</strong> de tu navegador y selecciona <strong className="text-white">Instalar aplicación</strong> o <strong className="text-white">Agregar a pantalla principal</strong>.
            </p>
          )}

          {deviceType === 'other' && (
            <p className="text-[10px] text-white/50 leading-relaxed pt-1">
              Para agregar esta app a tu pantalla de inicio, presiona el botón de <strong className="text-white">Instalar (⊕)</strong> en la barra de direcciones de tu navegador.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
