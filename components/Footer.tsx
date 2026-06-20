
import React from 'react';
import { LogoIcon } from './icons/LogoIcon';

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary text-gray-300">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          
          <div className="space-y-4">
             <div className="flex items-center gap-2">
                <LogoIcon className="h-8 w-8 text-secondary"/>
                <img src="/logo-siguapollos.png" alt="SiguaPollos" className="h-10 w-10  object-cover inline mr-2" /><span className="text-white text-xl font-display font-bold">SiguaPollos</span>
            </div>
            <p className="text-gray-400">La mejor cocina de autor, donde la tradición se encuentra con la innovación.</p>
          </div>
          
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Contacto</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="mailto:info@saborgenuino.com" className="hover:text-secondary">info@saborgenuino.com</a></li>
              <li><a href="tel:+34912345678" className="hover:text-secondary">+34 912 345 678</a></li>
              <li>Calle de la Gastronomía, 123</li>
              <li>28001 Madrid, España</li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-4">Horario</h3>
            <ul className="space-y-2 text-gray-400">
              <li><strong>Martes - Sábado:</strong> 13:00 - 16:00, 20:00 - 23:30</li>
              <li><strong>Domingo:</strong> 13:00 - 16:00</li>
              <li><strong>Lunes:</strong> Cerrado</li>
            </ul>
          </div>

        </div>
        <div className="mt-12 border-t border-gray-800 pt-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} SiguaPollos. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
