import React from 'react';
import { motion } from 'motion/react';
import { BUSINESS_DETAILS } from '../data/pizzaMenu';
import { MapPin, Navigation, Phone, ExternalLink, Calendar, Compass, Star } from 'lucide-react';

export default function MapView() {
  const handleOpenMaps = () => {
    window.open(BUSINESS_DETAILS.googleMapsUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCall = () => {
    window.open(`tel:${BUSINESS_DETAILS.phone.replace(/\s+/g, '')}`, '_self');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-28">
      <h2 className="text-2xl font-black text-white tracking-tight mb-1 uppercase italic font-display">Dónde Encontrarnos</h2>
      <p className="text-xs text-white/60 mb-6">Estamos ubicados en Ecatepec. ¡Te esperamos con las pizzas listas!</p>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Map and coordinates (8 cols on desktop) */}
        <div className="md:col-span-7 space-y-6">
          {/* Embedded Google Map */}
          <div className="bg-[#121212] border border-white/10 rounded-3xl overflow-hidden shadow-lg h-80 sm:h-96 relative">
            <iframe
              title="Ubicación de Pizzas La Nueva"
              src="https://maps.google.com/maps?q=19.5061735,-99.019765&hl=es&z=17&output=embed"
              className="w-full h-full border-0 grayscale invert opacity-80 contrast-125"
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {/* Compass badge */}
            <div className="absolute top-4 left-4 bg-pizza-red/80 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 shadow-md border border-white/20">
              <Compass size={12} className="animate-spin-slow" />
              <span>Mapa En Vivo</span>
            </div>
          </div>

          {/* Map action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              id="maps-navigation-btn"
              onClick={handleOpenMaps}
              className="flex-1 h-12 bg-pizza-red hover:bg-pizza-red-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Navigation size={16} />
              <span>Cómo llegar (Google Maps)</span>
              <ExternalLink size={14} className="opacity-70" />
            </button>

            <button
              id="maps-call-btn"
              onClick={handleCall}
              className="px-5 h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Phone size={16} className="text-pizza-red" />
              <span>Llamar por teléfono</span>
            </button>
          </div>
        </div>

        {/* Local guide and schedule (5 cols on desktop) */}
        <div className="md:col-span-5 space-y-6">
          {/* Physical Identifier card */}
          <div className="bg-[#121212] border border-white/10 rounded-3xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <MapPin size={15} className="text-pizza-red" />
              <span>Dirección Física</span>
            </h3>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-bold text-white leading-snug">
                  {BUSINESS_DETAILS.address}
                </p>
                <p className="text-xs text-white/40 mt-1">
                  Esquina Av. Mañana s/n y calle Despertar, Colonia Nuevo Sol, Ecatepec de Morelos, Estado de México.
                </p>
              </div>

              {/* Landmark info from photos */}
              <div className="bg-pizza-yellow-light/10 border border-pizza-yellow/20 p-3 rounded-2xl">
                <span className="text-[10px] uppercase font-black text-pizza-yellow">Guía Visual de Identificación</span>
                <p className="text-xs text-white/80 mt-1 leading-relaxed">
                  Busca nuestro emblemático <strong>carrito de pizzas de color rojo</strong> con vistosos paneles de fondo amarillo y letrero luminoso de <strong>"PIZZA"</strong> en luz roja de neón. ¡Se encuentra estacionado en la esquina!
                </p>
              </div>
            </div>
          </div>

          {/* Schedule / Business Hours card */}
          <div className="bg-[#121212] border border-white/10 rounded-3xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Calendar size={15} className="text-pizza-red" />
              <span>Horarios de Servicio</span>
            </h3>

            <div className="space-y-3">
              {BUSINESS_DETAILS.hours.map((hr, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span className="font-bold text-white/80">{hr.days}</span>
                  <span className={`px-2.5 py-1 rounded-lg font-mono font-bold ${
                    hr.time.includes('Cerrado')
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'bg-white/5 text-white/90 border border-white/10'
                  }`}>
                    {hr.time}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/5 pt-3 flex items-center gap-2 text-[11px] text-white/40">
              <Star size={13} className="text-pizza-yellow fill-pizza-yellow" />
              <span>Preparamos la masa fresca todos los días antes de abrir.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
