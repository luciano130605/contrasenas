# Contraseñas

Generador de contraseñas y frases seguras. Es una sola página estática (`index.html`), sin dependencias ni build.

- Usa `crypto.getRandomValues` con muestreo por rechazo; nunca `Math.random`.
- Todo se calcula en el navegador: nada se envía a ningún servidor.
- Muestra la entropía en bits y cuánto tardaría en adivinarse.
- Solo guarda en `localStorage` las opciones elegidas, nunca la contraseña.

Para verla, abrí `index.html` en el navegador.
