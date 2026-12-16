# Estado del proyecto: MyHandGym

Última actualización: 2026-12-13

## Etapas

- [x] 1 Descubrimiento → `docs/01-descubrimiento.md`
- [x] 2 Requisitos (aprobada) → `docs/02-requisitos.md`
- [x] 3 Arquitectura y diseño (aprobada) → `docs/03-diseno.md`
- [ ] 4 Construcción → código en `app/`
- [ ] 5 Pruebas y seguridad → `docs/05-pruebas.md`
- [ ] 6 Publicación → `docs/06-publicacion.md`

**Etapa actual:** 4 Construcción (en curso)

## Configuración del proyecto

- **Ruta de publicación:** B (Google Play), decidida el 2026-12-13 (A: web instalable por enlace · B: Google Play)
- **Tope de gasto (USD):** por definir
- **Gasto acumulado (USD):** 0
- **Equipo:** por definir

## Decisiones (fecha · decisión · motivo)

- 2026-12-13 · Solo rol cliente, pago simulado · el proyecto es académico y no se publicará comercialmente
- 2026-12-13 · Catálogo de 7 clases (4 premium, 3 estándar); créditos FEFO; lista de espera promueve hasta 1 h antes · confirmado por el equipo
- 2026-12-13 · Entrevistas ficticias, marcadas como tales · decisión del equipo (ejercicio académico)

## Supuestos abiertos

- Pago simulado, sin admin, QR sin lector (confirmados)
- Ver sección 9 de docs/01-descubrimiento.md

## Preguntas pendientes para el humano
- 2026-12-13 · HU-15 (políticas e información) añadida como Must; contenido ficticio en docs/contenido/
- 2026-12-13 · Etapa 3 aprobada; cupos, datos de prueba, lista de espera (skipped) y frases por plantilla confirmados
- 2026-12-13 · Ruta B (Google Play) · lo exige el documento del curso; se añade HU-16 Eliminar cuenta por política de Google Play (verificada en support.google.com)
- 2026-12-13 · Incremento 0 (andamio, tema, 4 pestañas) hecho y comprobado: tsc sin errores, lint sin avisos, exportación Android correcta
- 2026-12-13 · Incremento HU-01/02/03 hecho: 16 pruebas pasan, tsc y lint sin errores, bundle Android compila, migración 001 probada en Postgres local (12 comprobaciones). Falta que el equipo lo pruebe con su proyecto de Supabase
