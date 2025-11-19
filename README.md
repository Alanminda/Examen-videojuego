# Mi tienda de juegos - Demo

Este proyecto contiene una demo de tienda de videojuegos (estilo Steam/Epic) que consume la API pública de CheapShark para mostrar ofertas.

Cómo ejecutar (Windows PowerShell):

```powershell
# desde la raíz del proyecto
npm start
```

El comando `npm start` usa `npx http-server public -p 5173` (ya presente en `package.json`) y servirá la carpeta `public/` en http://localhost:5173.

Qué contiene `public/`:
- `index.html` - HTML principal
- `styles.css` - estilos de la demo
- `script.js` - lógica: obtiene ofertas, renderiza tarjetas con miniaturas, modal y paginación simple

Notas:
- Las imágenes se obtienen desde la API (campos `thumb`). Si alguna falla, se muestra un placeholder SVG.
- Si prefieres probar con Tailwind, puedes usar los scripts ya presentes en `package.json` para generar `public/output.css` desde `src/input.css`.
