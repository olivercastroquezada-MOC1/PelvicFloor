# Kegel · Suelo pélvico

App web instalable (PWA) para entrenar el suelo pélvico: rutinas guiadas, ejercicios con guía ilustrada, rutinas propias y seguimiento de progreso. Funciona sin conexión y guarda los datos en el propio dispositivo.

Sitio estático: no necesita servidor ni base de datos.

## Estructura

| Archivo | Función |
|---|---|
| `index.html`, `app.js`, `styles.css` | La app |
| `sw.js` | Modo sin conexión y actualizaciones |
| `manifest.webmanifest`, `icons/` | Instalación en pantalla de inicio |
| `vendor/`, `fonts/` | React, htm y fuente, incluidos en local (sin CDN) |
| `src/input.css`, `tailwind.config.js` | Origen de `styles.css` |
| `tests/` | Pruebas automáticas (Playwright) |

## Desarrollo

```
npm install
npm run build     # regenera styles.css si cambias clases en app.js
npm run serve     # http://localhost:4173
npm test          # 21 pruebas de extremo a extremo (requiere Python + Playwright)
```

## Publicar una nueva versión

1. Haz los cambios y ejecuta `npm run build` y `npm test`.
2. **Sube `VERSION` en `sw.js`** (por ejemplo `kegel-2.0.1`). Sin esto, los teléfonos seguirán con los archivos anteriores en caché.
3. Sube a GitHub; Vercel publica solo.

Los usuarios verán el aviso «Nueva versión disponible» y la instalan con un toque.

## Datos del usuario

Se guardan en `localStorage` bajo la clave `kegel.v1`. En Ajustes hay exportar/importar respaldo en JSON. En iPhone, la app instalada y Safari guardan datos por separado.
