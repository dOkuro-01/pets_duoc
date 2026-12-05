# PawCats Frontend

Requisitos: Node.js 22.12 o posterior con npm y la API PawCats en ejecución.

Desde la carpeta frontend:

```powershell
npm ci
npm run dev -- --port 5174 --strictPort
```

Abre http://localhost:5174. Vite reenvía /api a http://127.0.0.1:3002. Si el backend usa otro puerto, define PETS_API_TARGET antes de iniciar Vite. Si cambias el origen web, configura APP_ORIGIN en el backend con la dirección exacta del frontend.

El catálogo y Contacto son públicos. Inicia sesión con el administrador configurado en el backend para ver **Gestionar fichas**.

```powershell
npm run build
npm run lint
```
