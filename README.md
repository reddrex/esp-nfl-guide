# Guía de la NFL en español

Guía web para empezar a ver la NFL desde cero: la liga, la temporada y la Super Bowl, reglas y campo, posiciones, fichas de los 32 equipos (con una página especial para los Kansas City Chiefs), enfrentamientos con las alineaciones titulares sobre el campo, mapa, historia, rivalidades, cultura pop y glosario.

Datos revisados a diciembre de 2026.

## Cómo editar

- Los textos de cada página están en `src/*.html`. Después de editarlos, ejecuta `python3 build.py` para regenerar las páginas de la raíz.
- Los datos de los equipos están en `data/teams-afc.js` y `data/teams-nfc.js`; las alineaciones titulares, en `data/lineups.js`.
- El estilo está en `assets/style.css`.
