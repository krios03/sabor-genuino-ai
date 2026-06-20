
// DeepSeek AI Service - reemplaza Gemini con DeepSeek V4 Flash
// API OpenAI-compatible: https://api.deepseek.com/v1

import { MENU_ITEMS } from '../constants';

const BASE_URL = import.meta.env.DEV
  ? '/api/deepseek/v1'
  : 'https://api.deepseek.com/v1';
const API_KEY = import.meta.env.PROD ? process.env.DEEPSEEK_API_KEY : '';
const MODEL = 'deepseek-chat';

interface DeepSeekMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

async function deepseekChat(messages: DeepSeekMessage[], options?: { responseFormat?: 'text' | 'json_object' }): Promise<string> {
    const body: any = {
        model: MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
    };
    
    if (options?.responseFormat === 'json_object') {
        body.response_format = { type: 'json_object' };
    }

    const response = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(API_KEY ? { 'Authorization': `Bearer ${API_KEY}` } : {}),
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`DeepSeek API error: ${response.status} ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

// ─── Recomendaciones AI ───
export const getAIRecommendations = async (userPreference: string): Promise<any[]> => {
    const menuString = MENU_ITEMS.map(item =>
        `- ${item.name} (${item.category}): ${item.description} [${item.price}]`
    ).join('\n');

    const systemPrompt = `Eres un sommelier y experto culinario para el restaurante 'SiguaPollos'. 
Tu única tarea es recomendar platos del menú. Responde SOLO en JSON.

Menú:
${menuString}

Analiza la preferencia del usuario y recomienda 1 a 3 platos.
Responde con este formato JSON:
[
  {
    "dishName": "nombre exacto del plato",
    "description": "breve descripción apetitosa",
    "reasonForRecommendation": "por qué encaja con la preferencia"
  }
]`;

    const result = await deepseekChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPreference }
    ], { responseFormat: 'json_object' });

    try {
        const parsed = JSON.parse(result);
        return Array.isArray(parsed) ? parsed : parsed.recommendations || [parsed];
    } catch {
        console.error("Failed to parse recommendations:", result);
        throw new Error("No pudimos obtener recomendaciones.");
    }
};

// ─── Procesar archivos para base de conocimiento ───
export const processFileForKnowledge = async (file: File): Promise<string> => {
    // Solo soporta texto plano (DeepSeek no tiene visión)
    if (!file.type.startsWith('text/')) {
        throw new Error('DeepSeek solo procesa archivos de texto (.txt).');
    }

    const textContent = await file.text();
    const prompt = `Resume la siguiente información del restaurante 'SiguaPollos' para una base de conocimiento. 
Extrae datos clave como horarios, políticas, promociones, descripciones, etc. Sé claro y conciso.

Contenido:
"""
${textContent.slice(0, 8000)}
"""`;

    return await deepseekChat([
        { role: 'system', content: 'Eres un asistente que resume información de restaurantes para bases de conocimiento.' },
        { role: 'user', content: prompt }
    ]);
};
