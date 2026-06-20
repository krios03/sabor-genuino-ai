
import React from 'react';

const About: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <img 
              src="https://picsum.photos/seed/chef/800/600" 
              alt="Nuestro Chef" 
              className=" shadow-2xl w-full"
            />
          </div>
          <div className="md:w-1/2">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-primary mb-6">Nuestra Pasión, Tu Plato</h2>
            <p className="text-lg text-text-light mb-4">
              En SiguaPollos, creemos que cada comida debe ser una celebración. Nacimos de un sueño familiar por compartir las recetas que han pasado de generación en generación, llevando el auténtico sabor catracho a tu mesa.
            </p>
            <p className="text-lg text-text-light">
              Utilizamos solo los ingredientes más frescos y locales para crear platos que no solo deleitan el paladar, sino que también cuentan una historia. Te invitamos a ser parte de nuestra familia y a vivir una experiencia que va más allá de la comida.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
