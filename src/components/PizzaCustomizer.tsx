import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pizza, PizzaSize, CartItem } from '../types';
import { PIZZA_SIZES_INFO } from '../data/pizzaMenu';
import { X, Check, ShoppingBag, Info, Flame, Heart } from 'lucide-react';

interface PizzaCustomizerProps {
  pizza: Pizza;
  onClose: () => void;
  onAddToCart: (cartItem: Omit<CartItem, 'id'>) => void;
  initialCartItem?: CartItem; // In case we are editing an existing item in the cart
}

// Fixed coordinates to distribute up to 8 items of each topping naturally on the pizza
const TOPPING_POSITIONS = [
  { x: '30%', y: '25%' },
  { x: '70%', y: '30%' },
  { x: '50%', y: '50%' },
  { x: '25%', y: '65%' },
  { x: '75%', y: '65%' },
  { x: '45%', y: '20%' },
  { x: '55%', y: '75%' },
  { x: '20%', y: '45%' },
];

export default function PizzaCustomizer({ pizza, onClose, onAddToCart, initialCartItem }: PizzaCustomizerProps) {
  const [selectedSize, setSelectedSize] = useState<PizzaSize>(initialCartItem?.selectedSize || 'Grande');
  const [removedIngredients, setRemovedIngredients] = useState<string[]>(initialCartItem?.removedIngredients || []);
  const [addedIngredients, setAddedIngredients] = useState<string[]>(initialCartItem?.addedIngredients || []);
  const [orillaDeQueso, setOrillaDeQueso] = useState<boolean>(initialCartItem?.orillaDeQueso || false);
  const [quesoExtra, setQuesoExtra] = useState<boolean>(initialCartItem?.quesoExtra || false);
  const [quantity, setQuantity] = useState<number>(initialCartItem?.quantity || 1);
  const [notes, setNotes] = useState<string>(initialCartItem?.notes || '');
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // All potential extra toppings
  const ALL_AVAILABLE_TOPPINGS = ['Pepperoni', 'Jamón', 'Piña', 'Chorizo', 'Champiñones', 'Salchicha', 'Frijoles', 'Rajas', 'Atún', 'Cebolla'];

  // Identify toppings that can be added as extras
  const potentialExtraToppings = useMemo(() => {
    return ALL_AVAILABLE_TOPPINGS.filter(
      (top) => !pizza.ingredients.some(ing => ing.toLowerCase() === top.toLowerCase())
    );
  }, [pizza.ingredients]);

  // Toggle ingredient removal
  const handleToggleRemovedIngredient = (ingredient: string) => {
    setRemovedIngredients((prev) => {
      if (prev.includes(ingredient)) {
        return prev.filter((item) => item !== ingredient);
      } else {
        return [...prev, ingredient];
      }
    });
  };

  // Toggle extra ingredient addition
  const handleToggleAddedIngredient = (ingredient: string) => {
    setAddedIngredients((prev) => {
      if (prev.includes(ingredient)) {
        return prev.filter((item) => item !== ingredient);
      } else {
        return [...prev, ingredient];
      }
    });
  };

  // Cost multipliers per size according to the real menu table
  const extraIngredientCost = useMemo(() => {
    switch (selectedSize) {
      case 'Chica': return 5;
      case 'Personal': return 5;
      case 'Mediana': return 10;
      case 'Grande': return 10;
      case 'Familiar': return 15;
    }
  }, [selectedSize]);

  const orillaDeQuesoCost = useMemo(() => {
    switch (selectedSize) {
      case 'Chica': return 10;
      case 'Personal': return 10;
      case 'Mediana': return 20;
      case 'Grande': return 20;
      case 'Familiar': return 40;
    }
  }, [selectedSize]);

  const quesoExtraCost = useMemo(() => {
    switch (selectedSize) {
      case 'Chica': return 10;
      case 'Personal': return 10;
      case 'Mediana': return 20;
      case 'Grande': return 20;
      case 'Familiar': return 40;
    }
  }, [selectedSize]);

  const currentPrice = useMemo(() => {
    const base = pizza.prices[selectedSize];
    const extraToppingsTotal = addedIngredients.length * extraIngredientCost;
    const orillaTotal = orillaDeQueso ? orillaDeQuesoCost : 0;
    const quesoExtraTotal = quesoExtra ? quesoExtraCost : 0;
    return base + extraToppingsTotal + orillaTotal + quesoExtraTotal;
  }, [pizza, selectedSize, addedIngredients, orillaDeQueso, quesoExtra, extraIngredientCost, orillaDeQuesoCost, quesoExtraCost]);

  // Generate toppings elements
  const renderTopping = (name: string, index: number, coord: { x: string; y: string }) => {
    const key = `${name}-${index}`;
    // Return custom shapes or cute emojis for visual representations
    switch (name.toLowerCase()) {
      case 'cheese':
      case 'queso':
        return null; // Cheese is drawn as the base layer
      case 'pepperoni':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            className="absolute w-8 h-8 rounded-full bg-red-600 border border-red-800 flex items-center justify-center shadow-md"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          >
            {/* Fat dots inside pepperoni */}
            <div className="absolute w-1 h-1 rounded-full bg-red-800 top-1 left-2" />
            <div className="absolute w-1.5 h-1.5 rounded-full bg-red-800 bottom-2 right-1.5" />
            <div className="absolute w-1 h-1 rounded-full bg-red-800 top-3 right-3" />
          </motion.div>
        );
      case 'jamón':
      case 'jamon':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, rotate: 45 }}
            animate={{ scale: 1, rotate: 12 }}
            exit={{ scale: 0 }}
            className="absolute w-7 h-7 bg-pink-400 border border-pink-500 rounded-sm shadow-sm"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          />
        );
      case 'piña':
      case 'pina':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 45 }}
            exit={{ scale: 0 }}
            className="absolute w-6 h-6 bg-yellow-300 border border-yellow-500 rounded-lg flex items-center justify-center shadow-sm"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          >
            <span className="text-[10px] text-yellow-700 font-bold">🍍</span>
          </motion.div>
        );
      case 'champiñones':
      case 'champiñón':
      case 'champiñon':
      case 'champis':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute w-6 h-6 flex flex-col items-center justify-center"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          >
            {/* Mushroom cap */}
            <div className="w-6 h-4 bg-stone-300 rounded-t-full border border-stone-400" />
            {/* Mushroom stem */}
            <div className="w-2 h-2 bg-stone-300 border-x border-b border-stone-400 -mt-0.5" />
          </motion.div>
        );
      case 'salchicha':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute w-6 h-6 rounded-full bg-orange-400 border border-orange-500 shadow-sm"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-4 h-4 rounded-full border border-orange-600 border-dashed m-1" />
          </motion.div>
        );
      case 'frijoles':
      case 'frijol':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute w-3.5 h-2 rounded-full bg-amber-950 border border-amber-900"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          />
        );
      case 'rajas':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, rotate: 45 }}
            animate={{ scale: 1, rotate: index * 40 }}
            exit={{ scale: 0 }}
            className="absolute w-8 h-2.5 bg-emerald-700 border border-emerald-800 rounded-full"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          />
        );
      case 'chorizo':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute w-3 h-3 rounded-full bg-red-800 border border-red-950 shadow-xs"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          />
        );
      case 'atún':
      case 'atun':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute w-5 h-5 flex items-center justify-center"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-4 h-3 bg-amber-100 border border-amber-300 rounded-xs shadow-xs" />
          </motion.div>
        );
      case 'cebolla':
        return (
          <motion.div
            key={key}
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: index * 60 }}
            exit={{ scale: 0 }}
            className="absolute w-6 h-6 border-b-3 border-r-3 border-purple-300 rounded-full"
            style={{ left: coord.x, top: coord.y, transform: 'translate(-50%, -50%)' }}
          />
        );
      default:
        // Fallback generic sprinkle
        return (
          <motion.div
            key={key}
            className="absolute w-3 h-3 rounded-full bg-amber-500"
            style={{ left: coord.x, top: coord.y }}
          />
        );
    }
  };

  const activeIngredients = useMemo(() => {
    const base = pizza.ingredients.filter((ing) => !removedIngredients.includes(ing));
    return [...base, ...addedIngredients];
  }, [pizza.ingredients, removedIngredients, addedIngredients]);

  // Size scale calculation for visuals
  const sizeScale = useMemo(() => {
    switch (selectedSize) {
      case 'Chica': return 0.72;
      case 'Personal': return 0.82;
      case 'Mediana': return 0.92;
      case 'Grande': return 1.0;
      case 'Familiar': return 1.12;
    }
  }, [selectedSize]);

  const handleAddClick = () => {
    onAddToCart({
      pizza,
      selectedSize,
      removedIngredients,
      addedIngredients,
      orillaDeQueso,
      quesoExtra,
      quantity,
      notes,
      unitPrice: currentPrice,
      totalPrice: currentPrice * quantity
    });
    onClose();
  };

  return (
    <div id="pizza-customizer-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="relative w-full max-w-4xl h-[94vh] md:h-auto md:max-h-[88vh] bg-[#0a0a0a] rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden border border-white/10 flex flex-col"
      >
        {/* Close Button */}
        <button
          id="close-customizer-btn"
          onClick={onClose}
          className="absolute top-3 right-3 md:top-4 md:right-4 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white shadow-md border border-white/10 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col md:grid md:grid-cols-2 h-full overflow-hidden">
          {/* LEFT: Live Interactive Pizza Stage */}
          <div className="relative p-4 md:p-8 flex flex-col items-center justify-center bg-[#121212] border-b md:border-b-0 md:border-r border-white/10 overflow-hidden h-[220px] sm:h-[280px] md:h-full shrink-0">
            {/* Background elements */}
            <div className="absolute inset-0 bg-radial from-[#121212] to-[#0a0a0a] opacity-80" />
            <div className="absolute top-3 left-3 md:top-4 md:left-4 z-10 flex flex-col gap-1">
              <span className="px-2 py-0.5 bg-pizza-red text-white text-[9px] sm:text-[10px] font-bold rounded-full uppercase tracking-wider self-start flex items-center gap-1 shadow-[0_0_15px_rgba(225,29,72,0.35)]">
                <Flame size={10} className="fill-white" /> Receta de la casa
              </span>
              <h2 className="text-base sm:text-lg md:text-2xl font-bold tracking-tight text-white uppercase italic font-display">{pizza.name}</h2>
              <p className="hidden sm:block text-[10px] md:text-xs text-white/50 max-w-xs">{pizza.category}</p>
            </div>

            {/* Favorite button */}
            <button
              id="fav-pizza-btn"
              onClick={() => setIsFavorite(!isFavorite)}
              className="absolute top-3 right-14 md:top-4 md:right-16 z-20 p-2 rounded-full bg-white/10 text-white/50 hover:text-pizza-red shadow-sm transition-colors border border-white/10 cursor-pointer"
            >
              <Heart size={16} className={isFavorite ? 'fill-pizza-red text-pizza-red shadow-[0_0_10px_rgba(225,29,72,0.5)]' : ''} />
            </button>

            {/* Pizza visual workspace */}
            <div className="relative w-32 h-32 sm:w-44 sm:h-44 md:w-76 md:h-76 flex items-center justify-center select-none mt-4 sm:mt-6 md:mt-8">
              {/* Dynamic Scaling Wrapper */}
              <motion.div
                animate={{ scale: sizeScale }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                className="relative w-full h-full rounded-full flex items-center justify-center"
              >
                {/* Pizza Plate / Board Shadow */}
                <div className="absolute w-[104%] h-[104%] rounded-full bg-black/60 blur-md translate-y-1.5" />

                {/* Base Dough (Crust) */}
                <div className={`absolute w-[98%] h-[98%] rounded-full bg-amber-700/80 border-[8px] transition-colors duration-300 ${orillaDeQueso ? 'border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.5)]' : 'border-amber-600/90'} shadow-inner flex items-center justify-center overflow-hidden`}>
                  {/* Textured details on crust */}
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#1c1917_1px,transparent_1px)] [background-size:16px_16px]" />
                  <div className="absolute w-[92%] h-[92%] rounded-full bg-amber-500 border-2 border-amber-600 opacity-80" />
                </div>

                {/* Tomato Sauce Layer */}
                <div className="absolute w-[86%] h-[86%] rounded-full bg-red-700 shadow-md flex items-center justify-center">
                  <div className="absolute w-[96%] h-[96%] rounded-full bg-red-600 opacity-90 border-2 border-red-800" />
                </div>

                {/* Melted Mozzarella Cheese Layer */}
                <div className="absolute w-[82%] h-[82%] rounded-full bg-amber-100 shadow-inner overflow-hidden">
                  {/* Warm melted cheese swirls */}
                  <div className={`absolute inset-0 transition-opacity duration-300 ${quesoExtra ? 'bg-yellow-300 opacity-100' : 'bg-yellow-200/90 opacity-95'} mix-blend-multiply`} />
                  <div className="absolute w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-100 via-yellow-200 to-yellow-300 opacity-60" />

                  {/* Bubbles / Grilled Cheese spots */}
                  <div className="absolute top-6 left-12 w-8 h-4 rounded-full bg-yellow-600/30 blur-xs" />
                  <div className="absolute bottom-10 right-8 w-12 h-6 rounded-full bg-yellow-600/25 blur-xs" />
                  <div className="absolute top-20 right-16 w-6 h-3 rounded-full bg-yellow-600/30 blur-xs" />
                  <div className="absolute top-1/2 left-8 w-10 h-5 rounded-full bg-yellow-600/20 blur-xs" />

                  {/* Extra cheese double glow spots */}
                  {quesoExtra && (
                    <>
                      <div className="absolute top-12 right-12 w-10 h-8 rounded-full bg-yellow-400/40 blur-xs" />
                      <div className="absolute bottom-16 left-16 w-14 h-10 rounded-full bg-yellow-400/40 blur-xs" />
                    </>
                  )}

                  {/* Extra special frijol sauce base if ranchera */}
                  {pizza.id === 'ranchera' && !removedIngredients.some(i => i.toLowerCase() === 'frijol' || i.toLowerCase() === 'frijoles') && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.95 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-2 rounded-full bg-amber-950 border border-amber-900 opacity-90 shadow-inner flex items-center justify-center"
                    >
                      {/* Swirls of cheese on top of frijol */}
                      <div className="absolute w-[88%] h-[88%] rounded-full border-4 border-yellow-200 border-dashed opacity-60" />
                      <div className="absolute w-12 h-12 rounded-full bg-yellow-200/40 blur-md top-4 left-6" />
                      <div className="absolute w-14 h-14 rounded-full bg-yellow-200/40 blur-md bottom-6 right-8" />
                    </motion.div>
                  )}
                </div>

                {/* Toppings Container (Dynamic animation) */}
                <div className="absolute inset-0 rounded-full overflow-hidden">
                  <AnimatePresence>
                    {activeIngredients.map((ingredient) => {
                      // Filter positions so toppings aren't on top of each other
                      // We can seed different indices based on ingredient name hash
                      const nameHash = ingredient.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                      return TOPPING_POSITIONS.map((pos, index) => {
                        // Offset coordinates slightly per ingredient type so they don't overlap perfectly
                        const offsetSeedX = (nameHash * (index + 1)) % 12 - 6; // -6px to +6px
                        const offsetSeedY = (nameHash * (index + 2)) % 12 - 6;

                        const finalX = `calc(${pos.x} + ${offsetSeedX}px)`;
                        const finalY = `calc(${pos.y} + ${offsetSeedY}px)`;

                        // Skip drawing frijol/frijoles and cheese as individual topping pieces (handled in custom layers)
                        if (ingredient.toLowerCase() === 'frijol' || ingredient.toLowerCase() === 'frijoles' || ingredient.toLowerCase() === 'queso') {
                          return null;
                        }

                        // Let's render only 5 toppings of each type for small/personal, 6 for medium, 7 for large, 8 for familiar
                        let maxToppings = 5;
                        if (selectedSize === 'Mediana') maxToppings = 6;
                        if (selectedSize === 'Grande') maxToppings = 7;
                        if (selectedSize === 'Familiar') maxToppings = 8;

                        if (index >= maxToppings) return null;

                        return renderTopping(ingredient, index, { x: finalX, y: finalY });
                      });
                    })}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* Quick Slices Info */}
            <div className="hidden md:flex mt-6 text-center bg-white/5 backdrop-blur-xs px-4 py-2 rounded-full border border-white/10 shadow-lg items-center gap-2 text-xs">
              <span className="font-bold text-pizza-red">{PIZZA_SIZES_INFO.find(s => s.size === selectedSize)?.slices} rebanadas</span>
              <span className="text-white/20">|</span>
              <span className="text-white/60">{PIZZA_SIZES_INFO.find(s => s.size === selectedSize)?.description}</span>
            </div>
          </div>

          {/* RIGHT: Customize Controls */}
          <div className="p-4 sm:p-8 flex flex-col justify-between flex-1 md:h-full bg-[#0e0e0e] overflow-y-auto">
            <div className="space-y-6">
              {/* Size Selector */}
              <div>
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span>1. Selecciona el tamaño</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PIZZA_SIZES_INFO.map((item) => {
                    const price = pizza.prices[item.size];
                    const isSelected = selectedSize === item.size;

                    return (
                      <button
                        key={item.size}
                        id={`size-btn-${item.size}`}
                        type="button"
                        onClick={() => setSelectedSize(item.size)}
                        className={`flex flex-col p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-pizza-red bg-pizza-red-light text-pizza-red shadow-[0_0_15px_rgba(225,29,72,0.15)]'
                            : 'border-white/5 hover:border-white/10 text-white/60 bg-white/5'
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase text-white/30">
                          {item.size}
                        </span>
                        <span className="text-xs font-bold text-white/80 mt-0.5">{item.size === 'Chica' ? 'Individual' : item.size === 'Personal' ? 'Personal' : item.size === 'Mediana' ? 'Compartir' : item.size === 'Grande' ? 'Estándar' : 'Familiar'}</span>
                        <span className={`text-sm font-extrabold mt-1 ${isSelected ? 'text-pizza-red' : 'text-white'}`}>
                          ${price} MXN
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ingredients Customizer (Remove option) */}
              <div>
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span>2. Quitar ingredientes base</span>
                </h3>
                <p className="text-xs text-white/40 mb-3">Toca un ingrediente de la receta original para quitarlo:</p>

                <div className="flex flex-wrap gap-2">
                  {pizza.ingredients.map((ingredient) => {
                    const isRemoved = removedIngredients.includes(ingredient);

                    return (
                      <button
                        key={ingredient}
                        id={`ingredient-btn-${ingredient}`}
                        type="button"
                        onClick={() => handleToggleRemovedIngredient(ingredient)}
                        className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isRemoved
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20 line-through'
                            : 'bg-white/5 text-white/80 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {isRemoved ? (
                          <span className="text-[10px]">✕</span>
                        ) : (
                          <span className="text-emerald-400 text-[10px]">✓</span>
                        )}
                        <span>{ingredient}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Added Ingredients Customizer (Add extras) */}
              {potentialExtraToppings.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>3. Agregar ingredientes extras</span>
                    <span className="text-[10px] text-pizza-red bg-pizza-red-light px-2 py-0.5 rounded-full border border-pizza-red/10">
                      +${extraIngredientCost} c/u
                    </span>
                  </h3>
                  <p className="text-xs text-white/40 mb-3">Personaliza añadiendo otros ingredientes de la casa:</p>

                  <div className="flex flex-wrap gap-2">
                    {potentialExtraToppings.map((ingredient) => {
                      const isAdded = addedIngredients.includes(ingredient);

                      return (
                        <button
                          key={ingredient}
                          id={`extra-ingredient-btn-${ingredient}`}
                          type="button"
                          onClick={() => handleToggleAddedIngredient(ingredient)}
                          className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10 hover:border-white/10'
                          }`}
                        >
                          {isAdded ? (
                            <span className="text-emerald-400 text-[10px] font-bold">✓</span>
                          ) : (
                            <span className="text-white/30 text-[10px] font-bold">+</span>
                          )}
                          <span>{ingredient}</span>
                          {isAdded && (
                            <span className="text-[9px] font-bold ml-0.5 bg-emerald-500/20 px-1 py-0.2 rounded text-emerald-300">
                              +${extraIngredientCost}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Specialties / Extra Upgrades */}
              <div>
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
                  4. Especialidades de la casa
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Orilla de Queso */}
                  <button
                    type="button"
                    onClick={() => setOrillaDeQueso(!orillaDeQueso)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      orillaDeQueso
                        ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.15)]'
                        : 'border-white/5 bg-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex flex-col max-w-[70%]">
                      <span className="text-xs font-extrabold uppercase tracking-wide text-white/80">Orilla de Queso</span>
                      <span className="text-[10px] text-white/40 mt-0.5 leading-snug">Rellena de delicioso queso fundido</span>
                    </div>
                    <span className="text-xs font-black bg-white/15 px-2 py-1 rounded-md">
                      +${orillaDeQuesoCost}
                    </span>
                  </button>

                  {/* Queso Extra */}
                  <button
                    type="button"
                    onClick={() => setQuesoExtra(!quesoExtra)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      quesoExtra
                        ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.15)]'
                        : 'border-white/5 bg-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex flex-col max-w-[70%]">
                      <span className="text-xs font-extrabold uppercase tracking-wide text-white/80">Queso Extra</span>
                      <span className="text-[10px] text-white/40 mt-0.5 leading-snug">Doble porción de queso mozzarella</span>
                    </div>
                    <span className="text-xs font-black bg-white/15 px-2 py-1 rounded-md">
                      +${quesoExtraCost}
                    </span>
                  </button>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">
                  5. Instrucciones especiales
                </h3>
                <textarea
                  id="pizza-notes-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Bien doradita, partir en tiras..."
                  maxLength={120}
                  className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm text-white placeholder-white/30 focus:outline-hidden focus:ring-2 focus:ring-pizza-red/40 focus:border-pizza-red resize-none h-16 transition-all"
                />
              </div>
            </div>

            {/* Bottom Actions and pricing */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex flex-col">
                  <span className="text-xs text-white/40 font-medium uppercase tracking-wider">Precio Unitario</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-white tracking-tight">${currentPrice}</span>
                    <span className="text-sm font-bold text-white/60">MXN</span>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center bg-white/5 rounded-2xl p-1 border border-white/10">
                  <button
                    id="qty-minus-btn"
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all active:scale-95 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-white text-sm">{quantity}</span>
                  <button
                    id="qty-plus-btn"
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white hover:bg-white/10 transition-all active:scale-95 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add to Order button */}
              <button
                id="add-to-cart-action-btn"
                type="button"
                onClick={handleAddClick}
                className="w-full h-14 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(225,29,72,0.4)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <ShoppingBag size={18} />
                <span>Agregar {quantity > 1 ? `${quantity} pizzas` : 'a la orden'} • ${(currentPrice * quantity)} MXN</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
