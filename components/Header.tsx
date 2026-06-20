
import React, { useState } from 'react';
import { LogoIcon } from './icons/LogoIcon';

interface HeaderProps {
  onMenuClick: () => void;
  onAssistantClick: () => void;
  onReservationsClick: () => void;
  onAboutClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, onAssistantClick, onReservationsClick, onAboutClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = (
    <>
      <button onClick={onAssistantClick} className="text-white hover:text-secondary transition-colors duration-300">Asistente IA</button>
      <button onClick={onMenuClick} className="text-white hover:text-secondary transition-colors duration-300">Menú</button>
      <button onClick={onAboutClick} className="text-white hover:text-secondary transition-colors duration-300">Nosotros</button>
      <button onClick={onReservationsClick} className="bg-secondary text-primary font-bold py-2 px-4  hover:bg-amber-300 transition-all duration-300 shadow-lg">Reservar</button>
    </>
  );

  return (
    <header className="bg-primary/90 backdrop-blur-sm sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <LogoIcon className="h-8 w-8 text-secondary"/>
            <img src="/logo-siguapollos.png" alt="SiguaPollos" className="h-10 w-10  object-cover mr-2" /><span className="text-white text-xl font-display font-bold">SiguaPollos</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-8 font-body">
          {navLinks}
        </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white focus:outline-none">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"}></path>
            </svg>
          </button>
        </div>
      </div>
      
      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden bg-primary pb-4">
          <nav className="flex flex-col items-center space-y-4 font-body">
            {navLinks}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
