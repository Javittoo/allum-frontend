# Allum — Frontend

## Requisitos
- Node.js 18+
- Backend corriendo en puerto 3001

## Instalación

```bash
npm install
npm start
```

La app corre en `http://localhost:3000`

## Estructura

```
src/
  App.js              → Router principal
  context/
    AuthContext.js    → Estado global de autenticación
  lib/
    api.js            → Todas las llamadas al backend
  components/
    ui.js             → Componentes reutilizables (Button, Card, Avatar...)
  pages/
    AuthPage.js       → Login y registro
    CoachDashboard.js → Panel completo del coach
    MemberDashboard.js→ Panel del alumno
    PublicSpace.js    → Página pública (lo que ve cualquier visitante)
```

## Rutas

| URL | Descripción |
|-----|-------------|
| `/` | Login / Dashboard según rol |
| `/s/:slug` | Página pública del coach |

## Variables de entorno

```
REACT_APP_API_URL=http://localhost:3001
```

## Deploy recomendado

- **Frontend**: Vercel (gratis, deploy automático desde GitHub)
- **Backend**: Railway ($5/mes, siempre activo)
- **Dominio**: Namecheap o Porkbun (~$10/año)

## Flujo completo

1. Coach se registra → crea su espacio → comparte `allum.app/su-slug`
2. Alumno entra al link → ve la página pública → paga → accede
3. Alumno ve contenido, participa en comunidad, hace check-ins
4. Coach ve todo en su panel en tiempo real
