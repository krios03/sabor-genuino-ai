import { GOOGLE_MAPS_API_KEY } from '../constants';
import type { RestaurantLocation } from '../types';

// Type definitions to avoid needing @types/google.maps
declare global {
  interface Window {
    google: any;
  }
}

let isGoogleMapsScriptLoaded = false;
let googleMapsPromise: Promise<void> | null = null;

export function loadGoogleMapsScript(): Promise<void> {
  if (isGoogleMapsScriptLoaded && window.google) {
    return Promise.resolve();
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  if (!GOOGLE_MAPS_API_KEY) {
    const errorMsg = 'La clave de API de Google Maps no está configurada. Por favor, añádela en constants.ts.';
    console.error(errorMsg);
    return Promise.reject(new Error(errorMsg));
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    // Check if script already exists
    if (document.querySelector(`script[src*="maps.googleapis.com"]`)) {
        isGoogleMapsScriptLoaded = true;
        resolve();
        return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      isGoogleMapsScriptLoaded = true;
      googleMapsPromise = null;
      resolve();
    };
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error('No se pudo cargar el script de Google Maps.'));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export async function calculateDrivingDistance(
  userLocation: { lat: number; lng: number },
  restaurantLocation: RestaurantLocation
): Promise<{ distanceKm: number; durationText: string }> {
  await loadGoogleMapsScript();

  if (!window.google || !window.google.maps || !window.google.maps.DistanceMatrixService) {
    throw new Error('El servicio de Matriz de Distancia de Google Maps no está disponible.');
  }

  const service = new window.google.maps.DistanceMatrixService();
  const request = {
    origins: [new window.google.maps.LatLng(userLocation.lat, userLocation.lng)],
    destinations: [new window.google.maps.LatLng(restaurantLocation.lat, restaurantLocation.lng)],
    travelMode: window.google.maps.TravelMode.DRIVING,
    unitSystem: window.google.maps.UnitSystem.METRIC,
  };

  return new Promise((resolve, reject) => {
    service.getDistanceMatrix(request, (response: any, status: any) => {
      if (status === 'OK' && response) {
        const result = response.rows[0].elements[0];
        if (result.status === 'OK') {
          const distanceKm = result.distance.value / 1000;
          const durationText = result.duration.text;
          resolve({ distanceKm, durationText });
        } else {
          reject(new Error(`Error al obtener la distancia: ${result.status}. Puede ser una dirección inválida o no hay ruta disponible.`));
        }
      } else {
        reject(new Error(`La API de Matriz de Distancia falló con el estado: ${status}. Verifica tu clave de API y las APIs habilitadas en Google Cloud Console.`));
      }
    });
  });
}