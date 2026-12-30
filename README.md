# 10 en Mates

PWA para practicar Matemáticas I de 1.º de Bachillerato desde el móvil, sin conexión y sin papel.

- `app/`: la aplicación. Es lo único que se publica en GitHub Pages. No hay que compilar nada.
- `tools/verificar.mjs`: revisa todas las preguntas y recalcula resultados (`npm test`).
- `tools/iconos.py`: genera los iconos.

## Publicar cambios

Sube el número `VERSION` de `app/sw.js`. Si añades archivos, inclúyelos en `FILES`. Los móviles se actualizan al abrir la app con internet.

## Datos

El progreso se guarda solo en el móvil, en la clave `mates10.v1`. La caché usa el prefijo `mates10-`. La app no lee ni borra nada de otras aplicaciones del mismo dominio.

KaTeX (MIT) y la fuente Outfit (OFL) van incluidas en `app/vendor/`.
