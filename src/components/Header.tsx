import React, { useMemo } from 'react';
import { BUSINESS_DETAILS } from '../data/pizzaMenu';
import { Flame, Clock, MapPin, AlertCircle } from 'lucide-react';

export default function Header() {
  // Check if the business is open based on current local time
  // Schedule: Tuesday-Sunday 6:00 PM to 11:30 PM (18:00 to 23:30)
  const status = useMemo(() => {
    try {
      const now = new Date();
      // Get Mexican Central Time if possible, or local machine time
      const day = now.getDay(); // 0 is Sunday, 1 is Monday, etc.
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const timeInMinutes = hours * 60 + minutes;

      const isOpenDay = day !== 1; // Not Monday
      const openTime = 18 * 60; // 6:00 PM
      const closeTime = 23 * 60 + 30; // 11:30 PM

      const isOpenTime = timeInMinutes >= openTime && timeInMinutes <= closeTime;

      if (!isOpenDay) {
        return { open: false, message: 'Cerrado los Lunes' };
      }
      if (isOpenTime) {
        return { open: true, message: '¡Abiertos ahora!' };
      } else {
        if (timeInMinutes < openTime) {
          return { open: false, message: 'Cerrado - Abrimos a las 6:00 PM' };
        } else {
          return { open: false, message: 'Cerrado por hoy - Volvemos mañana 6:00 PM' };
        }
      }
    } catch {
      return { open: true, message: 'Consultar horario abajo' };
    }
  }, []);

  return (
    <header className="relative w-full bg-[#0a0a0a] border-b border-white/10 shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 bg-pizza-red rounded-2xl flex items-center justify-center shadow-md rotate-[-4deg] border border-rose-500/50 animate-float glow-rose">
            <span className="text-2xl">🍕</span>
            {/* Tiny shine layer */}
            <div className="absolute top-1 left-1 w-2 h-2 bg-white/40 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
                Pizzas <span className="text-pizza-red">La Nueva</span>
              </h1>
              {/* Homer-Easter-Egg mini tag */}
              <span className="text-[10px] bg-pizza-yellow-light text-pizza-yellow font-bold px-2 py-0.5 rounded-full border border-pizza-yellow/20">
                ¡Mmm... Pizza! 🤤
              </span>
            </div>
            <p className="text-xs text-white/50 font-medium flex items-center gap-1 mt-0.5">
              <MapPin size={12} className="text-pizza-red" />
              <span>Av. Mañana & Despertar • Para llevar</span>
            </p>
          </div>
        </div>

        {/* Status Indicators & Fast Info */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          {/* Schedule box */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border border-white/10 text-xs text-white/70">
            <Clock size={13} className="text-white/40" />
            <span className="font-medium">Martes a Domingo: 6:00 PM - 11:30 PM</span>
          </div>

          {/* Dynamic Opening Indicator */}
          <div
            id="business-status-badge"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
              status.open
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 animate-pulse'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${status.open ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'}`} />
            <span>{status.message}</span>
          </div>

          {/* Notice Banner */}
          <div className="flex items-center gap-1 px-3 py-1.5 bg-pizza-red-light rounded-xl border border-pizza-red/20 text-[11px] text-pizza-red font-medium">
            <AlertCircle size={12} />
            <span>Solo recogida en local</span>
          </div>
        </div>
      </div>
    </header>
  );
}
