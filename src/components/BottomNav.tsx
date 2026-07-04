import React from 'react';
import { ShoppingBag, Pizza, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: 'menu' | 'cart' | 'location';
  setActiveTab: (tab: 'menu' | 'cart' | 'location') => void;
  cartCount: number;
}

export default function BottomNav({ activeTab, setActiveTab, cartCount }: BottomNavProps) {
  const tabs = [
    { id: 'menu' as const, label: 'Menú', icon: Pizza },
    { id: 'cart' as const, label: 'Mi Orden', icon: ShoppingBag, badge: cartCount },
    { id: 'location' as const, label: 'Ubicación', icon: MapPin },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] px-4 pb-safe sm:px-6">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-20 h-full text-white/40 hover:text-pizza-red focus:outline-hidden group cursor-pointer"
            >
              {/* Highlight background bubble */}
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active-bubble"
                  className="absolute inset-x-0 top-1 bottom-1 bg-pizza-red-light/80 rounded-xl -z-10 border border-pizza-red/20 shadow-[0_0_15px_rgba(225,29,72,0.15)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}

              {/* Icon with scaling */}
              <div className={`transition-all duration-200 ${isActive ? 'scale-110 text-pizza-red shadow-xs' : 'group-hover:scale-105'}`}>
                <Icon size={20} className={isActive ? 'stroke-[2.5px]' : 'stroke-2'} />
              </div>

              {/* Label */}
              <span className={`text-[10px] font-bold mt-1 tracking-wide transition-colors ${
                isActive ? 'text-pizza-red font-black' : 'text-white/40 group-hover:text-white/70'
              }`}>
                {tab.label}
              </span>

              {/* Dynamic Badge */}
              {tab.badge !== undefined && tab.badge > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={tab.badge}
                  className="absolute top-2.5 right-4 bg-pizza-red text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-none shadow-md"
                >
                  {tab.badge}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
