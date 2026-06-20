
import React, { useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { DeliveryPricingTier } from '../../types';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(amount);
};

const DeliveryManagement: React.FC = () => {
  const { 
    restaurantLocation, 
    updateRestaurantLocation,
    deliveryConfig,
    updateDeliveryConfig,
    addDeliveryTier,
    deleteDeliveryTier 
  } = useConfig();

  const [location, setLocation] = useState(restaurantLocation);
  const [newTier, setNewTier] = useState<Omit<DeliveryPricingTier, 'id'>>({ fromKm: 0, toKm: 0, cost: 0 });

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocation(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleGetCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation = { lat: latitude, lng: longitude };
        setLocation(newLocation);
        updateRestaurantLocation(newLocation);
      },
      (error) => {
        alert(`Error obteniendo ubicación: ${error.message}`);
      }
    );
  };
  
  const handleTierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewTier(prev => ({...prev, [name]: parseFloat(value) || 0 }));
  }

  const handleAddTier = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTier.toKm > newTier.fromKm && newTier.cost >= 0) {
        addDeliveryTier(newTier);
        setNewTier({ fromKm: 0, toKm: 0, cost: 0 });
    } else {
        alert("Asegúrese que 'Hasta (km)' sea mayor que 'Desde (km)' y el costo sea válido.");
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold font-display text-primary mb-6">Gestión de Envíos</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Restaurant Location */}
        <div className="bg-white p-6  shadow-md">
          <h2 className="text-xl font-bold mb-4">Ubicación del Restaurante</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div>
                    <label className="font-bold text-text-main">Latitud</label>
                    <input type="number" name="lat" value={location.lat} onChange={handleLocationChange} className="w-full mt-1 p-2 border " step="any" />
                </div>
                 <div>
                    <label className="font-bold text-text-main">Longitud</label>
                    <input type="number" name="lng" value={location.lng} onChange={handleLocationChange} className="w-full mt-1 p-2 border " step="any" />
                </div>
            </div>
            <div className="flex gap-3">
                <button onClick={() => updateRestaurantLocation(location)} className="w-full bg-primary text-white font-bold py-2  hover:bg-slate-700">Guardar Ubicación</button>
                <button onClick={handleGetCurrentLocation} className="w-full bg-info text-white font-bold py-2  hover:bg-blue-700">Usar mi ubicación actual</button>
            </div>
          </div>
        </div>

        {/* Delivery Pricing */}
        <div className="bg-white p-6  shadow-md">
           <h2 className="text-xl font-bold mb-4">Tarifas de Envío por Zona</h2>
           <form onSubmit={handleAddTier} className="grid grid-cols-3 gap-3 items-end p-3 bg-gray-50  mb-4">
               <div>
                 <label className="text-sm font-bold">Desde (km)</label>
                 <input type="number" name="fromKm" value={newTier.fromKm} onChange={handleTierChange} className="w-full mt-1 p-2 border " step="0.1" required />
               </div>
               <div>
                 <label className="text-sm font-bold">Hasta (km)</label>
                 <input type="number" name="toKm" value={newTier.toKm} onChange={handleTierChange} className="w-full mt-1 p-2 border " step="0.1" required />
               </div>
               <div>
                 <label className="text-sm font-bold">Costo (L)</label>
                 <input type="number" name="cost" value={newTier.cost} onChange={handleTierChange} className="w-full mt-1 p-2 border " step="1" required />
               </div>
               <button type="submit" className="col-span-3 bg-success text-white font-bold py-2  hover:bg-green-700">Añadir Zona</button>
           </form>

            <div className="space-y-2">
                {deliveryConfig.tiers.sort((a,b) => a.fromKm - b.fromKm).map(tier => (
                    <div key={tier.id} className="flex justify-between items-center p-2 bg-gray-100 ">
                        <p>
                            <span className="font-semibold">{tier.fromKm} km</span> a <span className="font-semibold">{tier.toKm} km</span>
                        </p>
                        <div className="flex items-center gap-4">
                             <p className="font-bold text-info">{formatCurrency(tier.cost)}</p>
                             <button onClick={() => deleteDeliveryTier(tier.id)} className="text-danger hover:text-red-700 font-semibold">Eliminar</button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4">
                <label className="font-bold text-text-main">Mensaje Fuera de Zona</label>
                <input 
                    type="text"
                    value={deliveryConfig.outOfZoneMessage}
                    onChange={(e) => updateDeliveryConfig({ outOfZoneMessage: e.target.value })}
                    className="w-full mt-1 p-2 border "
                />
            </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryManagement;