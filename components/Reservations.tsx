
import React, { useState } from 'react';

const Reservations: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '19:00',
    guests: 2
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-display font-bold mb-4">¡Gracias, {formData.name}!</h2>
          <p className="text-lg text-amber-200">Hemos recibido tu solicitud de reserva para {formData.guests} personas el {formData.date} a las {formData.time}.</p>
          <p className="text-lg mt-2">Recibirás una confirmación en tu correo electrónico ({formData.email}) muy pronto.</p>
           <button onClick={() => setSubmitted(false)} className="mt-8 bg-secondary text-primary font-bold py-2 px-6  hover:bg-amber-300 transition-colors">
            Hacer otra reserva
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-primary mb-4">Reserva tu Mesa</h2>
          <p className="text-lg text-text-light mb-8">
            Asegura tu lugar en SiguaPollos. Completa el formulario y prepárate para una experiencia culinaria excepcional.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white p-8  shadow-lg">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="col-span-2 md:col-span-1">
              <label htmlFor="name" className="block text-sm font-bold text-text-main mb-2">Nombre Completo</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
             <div className="col-span-2 md:col-span-1">
              <label htmlFor="phone" className="block text-sm font-bold text-text-main mb-2">Teléfono</label>
              <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
            <div className="col-span-2">
              <label htmlFor="email" className="block text-sm font-bold text-text-main mb-2">Correo Electrónico</label>
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-bold text-text-main mb-2">Fecha</label>
              <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
            <div>
              <label htmlFor="time" className="block text-sm font-bold text-text-main mb-2">Hora</label>
              <select id="time" name="time" value={formData.time} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required>
                <option>19:00</option>
                <option>19:30</option>
                <option>20:00</option>
                <option>20:30</option>
                <option>21:00</option>
                <option>21:30</option>
              </select>
            </div>
            <div className="col-span-2">
               <label htmlFor="guests" className="block text-sm font-bold text-text-main mb-2">Número de Personas</label>
              <input type="number" id="guests" name="guests" min="1" max="10" value={formData.guests} onChange={handleChange} className="w-full px-4 py-2 border  focus:outline-none focus:ring-2 focus:ring-secondary" required />
            </div>
          </div>
          <button type="submit" className="w-full mt-8 bg-primary text-white font-bold py-3 px-6  hover:bg-slate-700 transition-colors duration-300">
            Confirmar Reserva
          </button>
        </form>
      </div>
    </section>
  );
};

export default Reservations;
