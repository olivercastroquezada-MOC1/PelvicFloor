# PelvicFloor · Entrenamiento del suelo pélvico

App web instalable (PWA) para entrenar el suelo pélvico: rutinas guiadas, ejercicios con guía ilustrada, rutinas propias y seguimiento de progreso. Funciona sin conexión y guarda los datos en el propio dispositivo.

Publicada en GitHub Pages: **https://olivercastroquezada-moc1.github.io/PelvicFloor/**

Sitio estático: no necesita servidor ni base de datos.

## Estructura

| Archivo | Función |
|---|---|
| `index.html`, `app.js`, `styles.css` | La app |
| `sw.js` | Modo sin conexión y actualizaciones (caché aislada con prefijo `pelvicfloor-`) |
| `manifest.webmanifest`, `icons/` | Instalación en pantalla de inicio |
| `vendor/`, `fonts/` | React, htm y fuente, incluidos en local (sin CDN) |
| `src/input.css`, `tailwind.config.js` | Origen de `styles.css` |
| `tests/` | Pruebas automáticas (Playwright) |

## Desarrollo

```
npm install
npm run build     # regenera styles.css si cambias clases en app.js
npm run serve     # http://localhost:4173
npm test          # 22 pruebas de extremo a extremo (requiere Python + Playwright)
```

## Publicar una nueva versión

1. Haz los cambios y ejecuta `npm run build` y `npm test`.
2. **Sube `VERSION` en `sw.js`** (por ejemplo `PREFIX + '2.0.3'`). Sin esto, los teléfonos seguirán con los archivos anteriores en caché.
3. Haz `git push`; GitHub Pages actualiza el sitio automáticamente.

Los usuarios verán el aviso «Nueva versión disponible» y la instalan con un toque.

## Datos del usuario

Se guardan en `localStorage` bajo la clave `pelvicfloor.v1` (y `pelvicfloor.pending` para recuperación de sesiones interrumpidas), totalmente aisladas de otros proyectos en el mismo dominio. En Ajustes hay exportar/importar respaldo en JSON. En iPhone, la app instalada y Safari guardan datos por separado.
