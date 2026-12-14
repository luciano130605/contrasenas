# Contraseñas

Generador de contraseñas y frases seguras, hecho con [Astro](https://astro.build).

- Usa `crypto.getRandomValues` con muestreo por rechazo; nunca `Math.random`.
- Todo se calcula en el navegador: nada se envía a ningún servidor.
- Muestra la entropía en bits y cuánto tardaría en adivinarse.
- Solo guarda en `localStorage` las opciones elegidas, nunca la contraseña.
- Los textos entran con desenfoque; si el sistema pide menos movimiento, aparecen sin animación.

## Estructura

- `src/pages/index.astro`: la página.
- `src/layouts/Base.astro`: el `<head>` y las fuentes.
- `src/styles/global.css`: los estilos.
- `src/lib/generador.js`: el azar, la entropía y los tiempos.
- `src/lib/palabras.js`: las palabras del modo frase.
- `src/scripts/pagina.js`: los controles y las animaciones.

## Uso

```sh
npm install
npm run dev     # http://localhost:4321
npm run build   # genera dist/
```
