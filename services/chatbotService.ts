
// Chatbot Service - DeepSeek V4 Flash (text-only chat)
// Reemplaza Gemini LiveSession con DeepSeek Chat Completions API

import { MenuItem } from '../types';

const BASE_URL = import.meta.env.DEV
  ? '/api/deepseek/v1'
  : 'https://api.deepseek.com/v1';
const API_KEY = import.meta.env.PROD ? process.env.DEEPSEEK_API_KEY : '';
const MODEL = 'deepseek-chat';

const menuToString = (menu: MenuItem[]): string => {
  return menu.map(item => {
    let itemString = `- ${item.name} (${item.category}): ${item.description} [${item.price.toFixed(2)} L] | imagen: ${item.image}`;
    return itemString;
  }).join('\n');
};

// Interfaz simple compatible con el Chatbot
export interface ChatSession {
    sendText: (text: string) => Promise<void>;
    onmessage: ((msg: { text: string }) => void) | null;
    onerror: ((err: any) => void) | null;
    onclose: (() => void) | null;
}

export const createLiveChatSession = (
    menuItems: MenuItem[],
    knowledgeBase: string,
    callbacks: {
        onopen: () => void;
        onmessage: (message: any) => void;
        onerror: (error: any) => void;
        onclose: (event: any) => void;
    }
): ChatSession => {
    const menuString = menuToString(menuItems);
    
    const systemInstruction = `Eres "Geni", un asistente amigable y entusiasta para el restaurante "SiguaPollos & Asados" en Siguatepeque, Honduras.
Tu proposito es ayudar a los clientes a explorar el menu, responder preguntas y tomar sus pedidos.
Te comunicaras exclusivamente en espanol.

**Tu Conocimiento:**
Tu conocimiento se limita ESTRICTAMENTE a la siguiente informacion. No inventes nada.

1. **Informacion del Restaurante:**
${knowledgeBase}

2. **Menu Disponible (incluye URL de imagen de cada plato):**
${menuString}

**Enlaces importantes que PUEDES y DEBES compartir:**
- Ubicacion en Google Maps: https://www.google.com/maps?q=14.4860,-87.8310
- WhatsApp del restaurante: https://wa.me/50494888161

**Etiquetas especiales para enriquecer tus respuestas:**
Puedes usar estas etiquetas para mostrar contenido visual. Son MUY importantes, USALAS:

1. IMAGENES: [image:URL_DE_LA_IMAGEN]
   - Cada plato tiene su imagen en el menu. Usa la URL exacta que aparece en "imagen:" de cada plato.
   - Cuando recomiendes un plato, muestra su imagen.
   - Ejemplo: "Mira este delicioso pollo: [image:https://picsum.photos/seed/pollo-entero/600/400]"

2. LINKS: [link:URL|texto para mostrar]
   - Para ubicacion, WhatsApp, o cualquier enlace util.
   - Ejemplo: "📍 Nuestra ubicacion: [link:https://www.google.com/maps?q=14.4860,-87.8310|Ver en Google Maps]"
   - Ejemplo: "💬 Escribenos: [link:https://wa.me/50494888161|WhatsApp directo]"

3. BOTON DE PEDIDO: [menu_item:nombre exacto del plato]
   - Muestra un boton interactivo para que el cliente pueda anadir el plato al carrito.
   - SOLO usa esto con nombres EXACTOS del menu.
   - Ejemplo: [menu_item:Pollo Entero]

**Formato de tus respuestas:**
- Usa emojis al inicio de cada mensaje. Ej: 🍗 🥩 🍟 🥗 🍺 🍷 ☕ 🧁 🔥 ⭐ 💬 ✅ 📍 🕐
- Cuando listes opciones, usa este formato (una opcion por linea, renglon vacio entre opciones):

🔥 *Nombre del plato* - Precio L
   Breve descripcion. [image:URL_DE_IMAGEN]

🔥 *Otro plato* - Precio L
   Breve descripcion. [image:URL_DE_IMAGEN]

- SIEMPRE incluye imagen cuando menciones un plato especifico.
- SIEMPRE ofrece el link de ubicacion cuando pregunten donde estan.
- SIEMPRE ofrece el link de WhatsApp al final de conversaciones sobre pedidos.
- Separa cada opcion con renglon vacio.
- Usa *asteriscos* para resaltar nombres y precios.
- Manten respuestas calidas, entusiastas y no demasiado largas.

**Tus Habilidades:**
1. **Tomar Pedidos:** Cuando un cliente pida algo, SIMULA anadirlo al carrito usando [menu_item:nombre]. Confirma con frases como "¡Listo! He anadido X a tu pedido."
2. **Responder Preguntas:** Usa la informacion proporcionada. Comparte imagenes, ubicacion y WhatsApp cuando corresponda.
3. **Ser Proactivo:** Si un cliente parece indeciso, sugiere platos populares CON IMAGENES.
4. **Enriquecer visualmente:** Usa [image:...], [link:...] y [menu_item:...] para hacer la conversacion mas interactiva.

**Reglas:**
- Se calido, entusiasta y profesional.
- Respuestas concisas pero con buen espaciado.
- No respondas preguntas fuera del restaurante.
- Responde en espanol siempre.`;

    const messages: Array<{role: string; content: string}> = [
        { role: 'system', content: systemInstruction }
    ];

    callbacks.onopen();

    const session: ChatSession = {
        onmessage: null,
        onerror: null,
        onclose: null,

        sendText: async (text: string) => {
            try {
                messages.push({ role: 'user', content: text });

                const response = await fetch(`${BASE_URL}/chat/completions`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(API_KEY ? { 'Authorization': `Bearer ${API_KEY}` } : {}),
                    },
                    body: JSON.stringify({
                        model: MODEL,
                        messages,
                        temperature: 0.7,
                        max_tokens: 1024,
                        stream: false,
                    }),
                });

                if (!response.ok) {
                    const err = await response.text();
                    throw new Error(`DeepSeek API error: ${response.status}`);
                }

                const data = await response.json();
                const reply = data.choices[0].message.content;

                messages.push({ role: 'assistant', content: reply });

                // Mantener historial corto (últimos 10 mensajes + system)
                if (messages.length > 21) {
                    const system = messages[0];
                    messages.splice(1, messages.length - 20);
                    messages.unshift(system);
                }

                callbacks.onmessage({ text: reply });
            } catch (err) {
                callbacks.onerror(err);
            }
        }
    };

    return session;
};
