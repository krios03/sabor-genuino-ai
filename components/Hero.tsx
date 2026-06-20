
import React from 'react';

interface HeroProps {
  onCTAClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onCTAClick }) => {
  return (
    <section className="relative h-[80vh] min-h-[500px] flex items-center justify-center text-center text-white bg-black">
      <div 
        className="absolute top-0 left-0 w-full h-full bg-cover bg-center opacity-50"
        style={{ backgroundImage: "url('https://picsum.photos/seed/restaurant/1920/1080')" }}
      ></div>
      <div className="relative z-10 p-6 flex flex-col items-center">
        <h1 className="font-display text-5xl md:text-7xl font-bold mb-4 tracking-wider leading-tight">
          Una Experiencia Culinaria Inolvidable
        </h1>
        <p className="font-body text-lg md:text-xl max-w-2xl mb-8 font-light">
          Descubre la auténtica cocina de autor en un ambiente elegante y acogedor. Deja que nuestro asistente IA te guíe hacia tu plato perfecto.
        </p>
        <button 
          onClick={onCTAClick}
          className="bg-secondary text-primary font-bold text-lg py-3 px-8  hover:bg-amber-300 transform hover:scale-105 transition-all duration-300 shadow-xl"
        >
          Haz tu Reserva
        </button>
      </div>
    </section>
  );
};

export default Hero;
