import React, { useState } from 'react';
import { Pizza, PizzaSize, CartItem } from '../types';
import { Flame, Plus, Settings, Check } from 'lucide-react';

interface PizzaCardProps {
  pizza: Pizza;
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
  onCustomize: (pizza: Pizza) => void;
}

export default function PizzaCard({ pizza, onAddToCart, onCustomize }: PizzaCardProps) {
  const [selectedSize, setSelectedSize] = useState<PizzaSize>('Mediana');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const sizes: PizzaSize[] = ['Chica', 'Personal', 'Mediana', 'Grande', 'Familiar'];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const price = pizza.prices[selectedSize];
    onAddToCart({
      pizza,
      selectedSize,
      removedIngredients: [],
      addedIngredients: [],
      orillaDeQueso: false,
      quesoExtra: false,
      quantity: 1,
      notes: '',
      unitPrice: price,
      totalPrice: price,
    });
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 1500);
  };

  return (
    <div className="group bg-[#121212] rounded-3xl border border-white/10 overflow-hidden shadow-lg hover:shadow-[0_0_30px_rgba(255,255,255,0.03)] hover:border-white/20 flex flex-col justify-between h-full transition-all duration-300">
      {/* Visual Section */}
      <div className="relative h-44 sm:h-48 overflow-hidden bg-white/5 shrink-0">
        <img
          src={pizza.image}
          alt={pizza.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-transparent to-transparent opacity-90" />

        {/* Floating tags */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {pizza.popular && (
            <span className="px-3 py-1 bg-pizza-yellow text-black text-[9px] font-black rounded-full uppercase tracking-wider flex items-center gap-1 shadow-[0_0_12px_rgba(245,158,11,0.4)]">
              <Flame size={11} className="fill-black text-black" /> Popular
            </span>
          )}
        </div>

        {/* Selected Price tag bottom right */}
        <div className="absolute bottom-3 right-3 bg-pizza-red text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-md border border-white/10 transition-all">
          ${pizza.prices[selectedSize]} MXN
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-pizza-red transition-colors">
            {pizza.name}
          </h3>
          
          {/* Ingredients row capsules */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {pizza.ingredients.map((ing) => (
              <span
                key={ing}
                className="px-2.5 py-1 bg-white/5 border border-white/5 text-[10px] font-bold text-white/70 rounded-lg"
              >
                {ing}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {/* Sizes selection selector */}
          <div className="space-y-2">
            <span className="text-[10px] text-white/40 uppercase font-black tracking-wider block">
              Seleccionar Tamaño:
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {sizes.map((sz) => {
                const isSelected = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2 px-1 rounded-xl text-[10px] font-extrabold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-pizza-red text-white border-pizza-red shadow-[0_4px_12px_rgba(225,29,72,0.3)] scale-[1.03] ring-1 ring-pizza-red'
                        : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10 hover:border-white/20 active:scale-95'
                    }`}
                  >
                    <span className="truncate w-full text-center font-bold">{sz}</span>
                    <span className={`text-[9px] font-black ${isSelected ? 'text-white' : 'text-pizza-yellow'}`}>
                      ${pizza.prices[sz]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-white/5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              className={`flex-1 h-11 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                addedFeedback
                  ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-white hover:bg-white/95 text-black active:scale-[0.98]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check size={14} className="stroke-[3]" />
                  <span>¡Agregado!</span>
                </>
              ) : (
                <>
                  <Plus size={14} className="stroke-[3]" />
                  <span>Agregar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onCustomize(pizza)}
              className="flex-1 h-11 bg-white/5 hover:bg-white/10 text-white hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-white/10 transition-all cursor-pointer active:scale-[0.98]"
              title="Personalizar ingredientes, orilla de queso o extras"
            >
              <Settings size={14} />
              <span>Personalizar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
