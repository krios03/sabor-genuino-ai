# SiguaPollos & Asados - POS & Online Ordering

Sistema de punto de venta y pedidos en linea para **SiguaPollos & Asados**, el mejor pollo asado de Siguatepeque, Honduras.

## Requisitos

- Node.js

## Configuracion

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar la API Key de DeepSeek en `.env.local`:
   ```
   DEEPSEEK_API_KEY=tu-api-key
   ```
3. Para Google Maps (calculo de envios), configurar la API Key en `constants.ts`.

## Scripts

| Comando | Descripcion |
|---|---|
| `npm run dev` | Iniciar servidor de desarrollo |
| `npm run build` | Compilar para produccion |
| `npm run preview` | Previsualizar build de produccion |
| `npm run typecheck` | Verificar tipos de TypeScript |
