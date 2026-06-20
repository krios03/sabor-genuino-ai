import { MenuItem } from './types';

// IMPORTANT: Set your Google Maps API key in .env.local
export const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

export const RESTAURANT_WHATSAPP_NUMBER = "50494888161"; 

export const NOTIFICATION_SOUND_URL = "data:audio/mp3;base64,SUQzBAAAAAABEVRYWFgAAAAtAAADY29tbWVudABCaW5nIM0BCRgAAAAC/iTIxQwAAAAA";

const S = (seed: string) => `https://picsum.photos/seed/${seed}/600/400`;

export const MENU_ITEMS: MenuItem[] = [
  // ==================== POLLOS ====================
  { id: 1,  name: "Pollo Entero", description: "Jugoso pollo entero asado a la parrilla con nuestro sazón secreto.", price: 245, category: "Pollos", image: S("pollo-entero") },
  { id: 2,  name: "Pollo Entero (Salsas Especiales)", description: "Nuestro clásico pollo entero bañado en exquisitas salsas especiales de la casa.", price: 295, category: "Pollos", image: S("pollo-salsas") },
  { id: 3,  name: "Pollo 1/2", description: "Media porción de pollo asado. Perfecto para compartir entre dos.", price: 135, category: "Pollos", image: S("pollo-mitad") },
  { id: 4,  name: "Pollo Frito", description: "Pollo crujiente frito a la perfección. Dorado y sabroso.", price: 255, category: "Pollos", image: S("pollo-frito") },
  { id: 5,  name: "Porción Pechuga", description: "Pechuga jugosa a la parrilla con hierbas y especias de la casa.", price: 85, category: "Pollos", image: S("pechuga") },
  { id: 6,  name: "Porción Pierna", description: "Pierna de pollo asada, tierna y llena de sabor.", price: 75, category: "Pollos", image: S("pierna-pollo") },
  { id: 7,  name: "Pollo Chuco Pierna", description: "Deliciosa pierna de pollo bañada en salsa secreta con tajadas y encurtido.", price: 170, category: "Pollos", image: S("chuco-pierna") },
  { id: 8,  name: "Pollo Chuco Pechuga", description: "Pechuga bañada en nuestra salsa de la casa con tajadas y encurtido.", price: 180, category: "Pollos", image: S("chuco-pechuga") },
  { id: 9,  name: "Pollo Chuco Doble", description: "Doble porción de pollo chuco. Para los de buen diente.", price: 245, category: "Pollos", image: S("chuco-doble") },
  { id: 10, name: "Pollo Doble Pierna", description: "Dos piernas completas de pollo asado.", price: 205, category: "Pollos", image: S("doble-pierna") },
  { id: 11, name: "Chiqui Pollo", description: "Porción pequeña perfecta para niños o antojo ligero.", price: 110, category: "Pollos", image: S("chiqui-pollo") },

  // ==================== COMBOS FAMILIARES ====================
  { id: 12, name: "Clásico Catracho Familiar", description: "El combo tradicional: pollo entero + tajadas + ensalada + salsas.", price: 395, category: "Combos Familiares", image: S("clasico-catracho") },
  { id: 13, name: "Combo Cronchy", description: "Pollo frito entero + nachitos + tajadas + salsas. ¡Crujiente y delicioso!", price: 485, category: "Combos Familiares", image: S("combo-cronchy") },
  { id: 14, name: "Combo Parrillero", description: "Selección de carnes a la parrilla con todas las guarniciones.", price: 495, category: "Combos Familiares", image: S("combo-parrillero") },
  { id: 15, name: "Combo Supremo", description: "Lo mejor de la casa en un solo combo. Para los que quieren todo.", price: 565, category: "Combos Familiares", image: S("combo-supremo") },
  { id: 16, name: "Combo Mundialista", description: "Edición especial Mundial 2026. Carnes premium + guarniciones de lujo.", price: 589, category: "Combos Familiares", image: S("combo-mundialista") },
  { id: 17, name: "Combo Brasileño", description: "El más grande: carnes selectas, guarniciones abundantes. Estilo brasileño.", price: 950, category: "Combos Familiares", image: S("combo-brasileno") },
  { id: 18, name: "Combo Garra Catracha", description: "Puro sabor hondureño: carnes asadas con el toque auténtico de casa.", price: 690, category: "Combos Familiares", image: S("garra-catracha") },

  // ==================== COMPLEMENTOS ====================
  { id: 19, name: "Orden Tortillas", description: "Tortillas de maíz recién hechas.", price: 20, category: "Complementos", image: S("tortillas") },
  { id: 20, name: "Arroz Chino", description: "Arroz frito estilo chino con vegetales y salsa de soya.", price: 85, category: "Complementos", image: S("arroz-chino") },
  { id: 21, name: "Arroz con Pollo (4 Personas)", description: "Arroz amarillo con pollo desmenuzado y vegetales.", price: 100, category: "Complementos", image: S("arroz-pollo") },
  { id: 22, name: "Orden Tajada Familiar", description: "Tajadas de plátano maduro fritas. Porción familiar.", price: 95, category: "Complementos", image: S("tajada-familiar") },
  { id: 23, name: "Orden Papa", description: "Papas fritas doradas y crujientes.", price: 120, category: "Complementos", image: S("orden-papa") },
  { id: 24, name: "1/2 Orden Tajada", description: "Media porción de tajadas de plátano frito.", price: 50, category: "Complementos", image: S("media-tajada") },
  { id: 25, name: "1/2 Orden Papa", description: "Media porción de papas fritas.", price: 60, category: "Complementos", image: S("media-papa") },
  { id: 26, name: "Puré de Papa Familiar", description: "Cremoso puré de papa para toda la familia.", price: 120, category: "Complementos", image: S("pure-papa") },
  { id: 27, name: "Anafre Básico", description: "Frijoles refritos con queso derretido servidos en anafre.", price: 95, category: "Complementos", image: S("anafre-basico") },
  { id: 28, name: "Anafre con Chorizo", description: "Anafre básico con chorizo asado. ¡Una delicia!", price: 135, category: "Complementos", image: S("anafre-chorizo") },
  { id: 29, name: "Orden de Frijoles", description: "Frijoles refritos de la casa.", price: 50, category: "Complementos", image: S("frijoles") },
  { id: 30, name: "Orden de 2 Chorizos", description: "Dos chorizos asados a la parrilla.", price: 70, category: "Complementos", image: S("2-chorizos") },
  { id: 31, name: "Ensalada Verde", description: "Ensalada fresca con lechuga, tomate, pepino y aderezo.", price: 85, category: "Complementos", image: S("ensalada-verde") },
  { id: 32, name: "Ensalada Americano", description: "Ensalada con repollo, zanahoria y mayonesa.", price: 50, category: "Complementos", image: S("ensalada-americano") },
  { id: 33, name: "Encurtido", description: "Encurtido de cebolla y jalapeño.", price: 25, category: "Complementos", image: S("encurtido") },
  { id: 34, name: "Chimichurri", description: "Salsa chimichurri casera. El toque argentino.", price: 20, category: "Complementos", image: S("chimichurri") },
  { id: 35, name: "Aderezo", description: "Aderezo cremoso de la casa.", price: 20, category: "Complementos", image: S("aderezo") },

  // ==================== PARRILLADAS ====================
  { id: 36, name: "Mini Parrillada (Normal)", description: "Parrillada individual con selección de carnes y guarnición.", price: 380, category: "Parrilladas", image: S("mini-parrillada") },
  { id: 37, name: "Mini Parrillada (Especial)", description: "Versión premium con cortes selectos.", price: 450, category: "Parrilladas", image: S("mini-parri-especial") },
  { id: 38, name: "Parrillada 4 Personas (Normal)", description: "Variedad de carnes para 4: pollo, res, chuleta, chorizo y complementos.", price: 545, category: "Parrilladas", image: S("parrillada-4") },
  { id: 39, name: "Parrillada 4 Personas (Especial)", description: "Premium para 4. Cortes selectos y guarniciones extras.", price: 715, category: "Parrilladas", image: S("parrillada-4-especial") },
  { id: 40, name: "Parrillada 6 Personas (Normal)", description: "La favorita para grupos. Variedad de carnes, guarniciones y salsas.", price: 845, category: "Parrilladas", image: S("parrillada-6") },
  { id: 41, name: "Parrillada 6 Personas (Especial)", description: "Experiencia premium para 6.", price: 1095, category: "Parrilladas", image: S("parrillada-6-especial") },
  { id: 42, name: "Parrillada 10 Personas (Normal)", description: "Para eventos. Abundante variedad de carnes para 10.", price: 1445, category: "Parrilladas", image: S("parrillada-10") },
  { id: 43, name: "Parrillada 10 Personas (Especial)", description: "Lo mejor de la casa para 10. Carnes premium.", price: 1645, category: "Parrilladas", image: S("parrillada-10-especial") },
  { id: 44, name: "Parrillada 25 Personas (Normal)", description: "¡El evento grande! Parrillada gigante para 25.", price: 3645, category: "Parrilladas", image: S("parrillada-25") },
  { id: 45, name: "Parrillada 25 Personas (Especial)", description: "Experiencia definitiva. Cortes premium para 25.", price: 4595, category: "Parrilladas", image: S("parrillada-25-especial") },
  { id: 46, name: "Chuletiada Familiar (5 Personas)", description: "Fiesta de chuletas de cerdo asadas para 5.", price: 745, category: "Parrilladas", image: S("chuletiada-familiar") },
  { id: 47, name: "La Picadera", description: "Mix de carnes, tajadas, chorizo y guarniciones para picar.", price: 495, category: "Parrilladas", image: S("la-picadera") },

  // ==================== MIXTOS ASADOS ====================
  { id: 48, name: "Pollo y Res", description: "Combinación de pollo asado y carne de res a la parrilla con guarnición.", price: 275, category: "Mixtos Asados", image: S("pollo-res") },
  { id: 49, name: "Pollo y Chuleta", description: "Pollo asado y chuleta de cerdo. Dos clásicos.", price: 245, category: "Mixtos Asados", image: S("pollo-chuleta") },
  { id: 50, name: "Chorizo", description: "Chorizo asado a la parrilla. Ahumado y jugoso.", price: 35, category: "Mixtos Asados", image: S("chorizo") },
  { id: 51, name: "Mega Chuleta", description: "Chuleta gigante de cerdo asada lentamente.", price: 215, category: "Mixtos Asados", image: S("mega-chuleta") },
  { id: 52, name: "Chuleta Personal", description: "Chuleta individual asada a la perfección.", price: 170, category: "Mixtos Asados", image: S("chuleta-personal") },
  { id: 53, name: "Costilla de Res", description: "Costilla asada a fuego lento. Carne que se desprende del hueso.", price: 255, category: "Mixtos Asados", image: S("costilla-res") },
  { id: 54, name: "Res Costeño", description: "Carne de res estilo costeño con tajadas y chimol.", price: 225, category: "Mixtos Asados", image: S("res-costeno") },
  { id: 55, name: "Mega Pincho", description: "Brocheta gigante de carne asada con vegetales.", price: 215, category: "Mixtos Asados", image: S("mega-pincho") },
  { id: 56, name: "Choriziada (4 Chorizos)", description: "Cuatro chorizos cerveceros para compartir.", price: 235, category: "Mixtos Asados", image: S("choriziada") },
  { id: 57, name: "Combo del Patrón", description: "Tajadas, ensalada de repollo, res y chuleta con salsa de la casa.", price: 295, category: "Mixtos Asados", image: S("combo-patron") },
  { id: 58, name: "Fajitas Argentinas", description: "Carne de res con papas y ensalada. Estilo argentino.", price: 235, category: "Mixtos Asados", image: S("fajitas-argentinas") },
  { id: 59, name: "Pollo a la Plancha", description: "Filete de pollo a la plancha con papas o tajadas, ensalada y salsas.", price: 230, category: "Mixtos Asados", image: S("pollo-plancha") },

  // ==================== DESAYUNOS ====================
  { id: 71, name: "Burrita Catracha", description: "Tortilla de harina rellena de frijoles, queso, huevo y aguacate.", price: 70, category: "Desayunos", image: S("burrita-catracha") },
  { id: 72, name: "Burrita Power", description: "Burrita catracha + carne asada. ¡Pura energía!", price: 105, category: "Desayunos", image: S("burrita-power") },
  { id: 73, name: "Desayuno Parrillero (Completo)", description: "Huevos, carne asada, frijoles, aguacate, queso y tortillas.", price: 190, category: "Desayunos", image: S("desayuno-parrillero") },
  { id: 74, name: "Desayuno Parrillero (Medio)", description: "Media porción del desayuno parrillero.", price: 120, category: "Desayunos", image: S("desayuno-parrillero-medio") },
  { id: 75, name: "Desayuno Parrillero Res (Completo)", description: "Desayuno parrillero con carne de res premium.", price: 220, category: "Desayunos", image: S("desayuno-res") },
  { id: 76, name: "Desayuno Parrillero Res (Medio)", description: "Media porción con carne de res.", price: 160, category: "Desayunos", image: S("desayuno-res-medio") },
  { id: 77, name: "Desayuno Ranchero", description: "Huevos rancheros con salsa, frijoles y tortillas.", price: 150, category: "Desayunos", image: S("desayuno-ranchero") },
  { id: 78, name: "Panqueques de la Casa", description: "Panqueques esponjosos con miel de maple y frutas.", price: 80, category: "Desayunos", image: S("panqueques") },

  // ==================== CENAS ====================
  { id: 79, name: "Cena Parrillera", description: "Carne asada con guarniciones para cerrar el día con todo.", price: 190, category: "Cenas", image: S("cena-parrillera") },

  // ==================== POSTRES ====================
  { id: 80, name: "Tres Leches Clásico (Personal)", description: "Pastel tres leches clásico. Esponjoso y dulce.", price: 85, category: "Postres", image: S("tres-leches") },
  { id: 81, name: "Tres Leches Clásico (Familiar)", description: "Tres leches tamaño familiar para compartir.", price: 150, category: "Postres", image: S("tres-leches-familiar") },
  { id: 82, name: "Tres Leches Oreo (Personal)", description: "Pastel tres leches con galletas Oreo.", price: 85, category: "Postres", image: S("tres-leches-oreo") },
  { id: 83, name: "Tres Leches Oreo (Familiar)", description: "Tres leches Oreo tamaño familiar.", price: 150, category: "Postres", image: S("tres-leches-oreo-fam") },
  { id: 84, name: "Cono de Ice Cream", description: "Helado cremoso en cono. Variedad de sabores.", price: 55, category: "Postres", image: S("ice-cream") },
  { id: 85, name: "Paleta Artesanal", description: "Paleta helada artesanal con frutas naturales.", price: 45, category: "Postres", image: S("paleta-artesanal") },

  // ==================== BEBIDAS ====================
  { id: 86, name: "Café Catracho", description: "Café negro estilo hondureño, fuerte y aromático.", price: 30, category: "Bebidas", image: S("cafe-catracho") },
  { id: 87, name: "Café Colombiano", description: "Café suave colombiano, perfecto para cualquier hora.", price: 60, category: "Bebidas", image: S("cafe-colombiano") },
  { id: 88, name: "Chocolate", description: "Chocolate caliente cremoso estilo casero.", price: 50, category: "Bebidas", image: S("chocolate") },
  { id: 89, name: "Fresa", description: "Refresco natural de fresa. Dulce y refrescante.", price: 55, category: "Bebidas", image: S("fresa-bebida") },
  { id: 90, name: "Limonada", description: "Limonada natural recién preparada.", price: 55, category: "Bebidas", image: S("limonada") },
  { id: 91, name: "Piña", description: "Refresco natural de piña tropical.", price: 55, category: "Bebidas", image: S("pina-bebida") },
  { id: 92, name: "Tamarindo", description: "Agua fresca de tamarindo natural.", price: 55, category: "Bebidas", image: S("tamarindo") },
  { id: 93, name: "Mango", description: "Refresco natural de mango dulce.", price: 40, category: "Bebidas", image: S("mango-bebida") },
  { id: 94, name: "Limonada Fresa", description: "Mezcla refrescante de limonada con fresa natural.", price: 40, category: "Bebidas", image: S("limonada-fresa") },
  { id: 95, name: "Horchata", description: "Horchata casera cremosa con canela.", price: 55, category: "Bebidas", image: S("horchata") },
  { id: 96, name: "Té Frío", description: "Té helado refrescante con limón.", price: 55, category: "Bebidas", image: S("te-frio") },

  // ==================== GRANITAS ====================
  { id: 97, name: "D' Fruta", description: "Granita refrescante de frutas naturales.", price: 60, category: "Granitas", image: S("d-fruta") },
  { id: 98, name: "D' Café", description: "Granita de café helado. Energía y sabor.", price: 65, category: "Granitas", image: S("d-cafe") },
  { id: 99, name: "Ice Coffee", description: "Café helado cremoso. Perfecto para el calor.", price: 60, category: "Granitas", image: S("ice-coffee") },

  // ==================== VINOS ====================
  { id: 100, name: "Welch", description: "Vino dulce Welch's. Suave y afrutado.", price: 90, category: "Vinos", image: S("welch") },
  { id: 101, name: "Malbec", description: "Vino tinto Malbec. Cuerpo intenso y especiado.", price: 250, category: "Vinos", image: S("malbec") },
  { id: 102, name: "Merlot", description: "Vino tinto Merlot. Suave, redondo y elegante.", price: 250, category: "Vinos", image: S("merlot") },
  { id: 103, name: "Cabernet Sauvignon", description: "Vino tinto Cabernet Sauvignon. Robusto y estructurado.", price: 250, category: "Vinos", image: S("cabernet") },

  // ==================== ESPECIALES ====================
  { id: 104, name: "Patitas de Cerdo con Yuca", description: "Patitas de cerdo guisadas acompañadas de yuca cocida.", price: 150, category: "Especiales", image: S("patitas-yuca") },
  { id: 105, name: "Patitas de Cerdo con Tajadas", description: "Patitas de cerdo con tajadas de plátano fritas.", price: 140, category: "Especiales", image: S("patitas-tajadas") },
  { id: 106, name: "Chicharrón Garra", description: "Chicharrón de cerdo estilo garra. Crujiente y sabroso.", price: 210, category: "Especiales", image: S("chicharron-garra") },
  { id: 107, name: "Chicharrón Carne", description: "Chicharrón con carne. La combinación perfecta.", price: 210, category: "Especiales", image: S("chicharron-carne") },
  { id: 108, name: "Chicharrón Panceta", description: "Panceta de cerdo frita hasta quedar crujiente.", price: 290, category: "Especiales", image: S("chicharron-panceta") },

  // ==================== SOPAS ====================
  { id: 109, name: "Sopa de Res", description: "Sopa de res casera con verduras frescas y hueso.", price: 180, category: "Sopas", image: S("sopa-res") },
  { id: 110, name: "Sopa de Mondongo", description: "Tradicional sopa de mondongo hondureña con vegetales.", price: 150, category: "Sopas", image: S("sopa-mondongo") },

];

export const HONDURAN_ISV_RATE = 0.15;
