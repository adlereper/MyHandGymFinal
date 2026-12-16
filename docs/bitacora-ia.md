# Bitácora de uso de IA: MyHandGym

Registra los prompts clave, lo que produjo el agente y lo que el equipo corrigió. El agente puede redactar el borrador de cada entrada, pero la columna "Qué corrigió el equipo" la completa una persona.

## Entradas

| # | Fecha | Etapa | Prompt clave | Qué produjo el agente | Qué corrigió el equipo y por qué | Quién lo detectó y cómo |
|---|---|---|---|---|---|---|
| 1 | 2026-12-13 | 1 Descubrimiento | "Es una skill para crear una app móvil donde se compran créditos y se reservan clases; agregar inicio de sesión, crear cuenta, cambiar contraseña; imágenes de clases" | Primera ronda de preguntas y observaciones sobre las 7 imágenes | | |
| 2 | 2026-12-13 | 1 Descubrimiento | Respuestas del equipo + PDF del caso de negocio | `docs/01-descubrimiento.md` con supuestos marcados; catálogo según las fotos; testimonios ficticios marcados como tales | | |
| 3 | 2026-12-13 | 2 Requisitos | "Apruebo. Recuerda colocar políticas e información, puedes inventarlas" | `docs/02-requisitos.md` con 29 reglas y 15 historias; HU-15 y 6 documentos ficticios en `docs/contenido/` | | |
| 4 | 2026-12-13 | 3 Diseño | Aprobación de la Etapa 2 | `docs/03-diseno.md`, modelo de datos con RLS, funciones atómicas, prototipo HTML | | |
| 5 | 2026-12-13 | 4 Construcción | Subida de `Proyecto_SI_2P_2026.docx` y elección de la ruta B | Cambio de ruta A a B, HU-16 (eliminar cuenta, verificada contra la política de Google Play), andamio Expo con tema y 4 pestañas | | |
| 6 | 2026-12-13 | 4 Construcción | "Ya creé el proyecto en Supabase. ¿Qué sigue?" | Incremento HU-01/02/03: migración 001, registro, inicio de sesión, cambio de contraseña, visor de documentos, 16 pruebas | | |

## Errores del agente (mínimo 3 analizados)

Un error por bloque. Copia el bloque cuantas veces haga falta.

### Error E-01: ruta de publicación asumida sin verificar el documento del curso
- **Etapa y fecha:** 1 a 3, 2026-12-13
- **Qué pidió el equipo:** crear una app de créditos y reservas; dijo que no la publicaría de verdad
- **Qué hizo mal el agente:** asumió la ruta A (web por enlace) como `SUPUESTO` y diseñó la etapa 3 sobre ella; el documento del curso exige Google Play
- **Cómo se detectó:** al leer `Proyecto_SI_2P_2026.docx` que el equipo subió después
- **Cómo se corrigió:** se cambió a ruta B, se añadió HU-16 y un sitio estático para privacidad y eliminación de cuenta
- **Riesgo si no se detectaba:** perder los puntos de la prueba cerrada y de la publicación
- **Cambio propuesto al skill para evitarlo:** en la Etapa 1, pedir el documento o la rúbrica del curso antes de proponer la ruta de publicación

### Error E-02: afirmación incorrecta sobre las marcas de agua
- **Etapa y fecha:** 1 Descubrimiento, 2026-12-13
- **Qué pidió el equipo:** revisar sus 7 imágenes
- **Qué hizo mal el agente:** escribió que Pilates y Alta Intensidad tenían marca de agua; las que la tienen son Zumba y HIIT/Cross training
- **Cómo se detectó:** el agente volvió a revisar las imágenes al preparar la etapa 3
- **Cómo se corrigió:** se corrigió `docs/01-descubrimiento.md`
- **Riesgo si no se detectaba:** descartar imágenes buenas y conservar las que no se pueden publicar
- **Cambio propuesto al skill para evitarlo:** pedir que el agente mire cada imagen y anote el archivo exacto antes de afirmar algo sobre ella

### Error E-03: tipos de TypeScript en los íconos de las pestañas
- **Etapa y fecha:** 4 Construcción, 2026-12-13
- **Qué pidió el equipo:** navegación con 4 pestañas
- **Qué hizo mal el agente:** tipó el color del ícono como `string`; la API de Expo Router usa un tipo de color más amplio y `tsc` falló dos veces
- **Cómo se detectó:** `npx tsc --noEmit`
- **Cómo se corrigió:** se aceptó `ColorValue` y se convierte a texto antes de usarlo
- **Riesgo si no se detectaba:** la compilación habría fallado en EAS Build
- **Cambio propuesto al skill para evitarlo:** exigir `tsc --noEmit` después de cada archivo de navegación, no solo al final

### Error E-04: el .gitignore no protegía el archivo .env
- **Etapa y fecha:** 4 Construcción, 2026-12-13
- **Qué pidió el equipo:** guardar la URL y la clave pública de Supabase en `app/.env`
- **Qué hizo mal el agente:** indicó crear `app/.env` sin revisar que la plantilla de Expo solo ignora `.env*.local`; el archivo se habría subido al repositorio
- **Cómo se detectó:** el agente revisó el `.gitignore` antes de que el equipo creara el archivo
- **Cómo se corrigió:** se agregó `.env` y `.env.*` al `.gitignore`, con excepción de `.env.example`
- **Riesgo si no se detectaba:** subir claves al repositorio (aquí eran públicas, pero el hábito sería peligroso con claves privadas)
- **Cambio propuesto al skill para evitarlo:** en la Etapa 4, revisar el `.gitignore` antes de pedir cualquier archivo de variables de entorno

### Error E-05: repositorio git anidado creado por create-expo-app
- **Etapa y fecha:** 4 Construcción, 2026-12-13
- **Qué hizo mal el agente:** no previó que `create-expo-app` crea su propio `.git` dentro de `app/`, lo que impidió el primer commit
- **Cómo se detectó:** `git add` falló con un aviso de repositorio embebido
- **Cómo se corrigió:** se eliminó `app/.git` y se hizo el commit desde la raíz
- **Cambio propuesto al skill para evitarlo:** añadir al script `init-project.sh --with-expo` el borrado de `app/.git`

### Error E-06: TypeScript 6 ya no carga tipos de pruebas automáticamente
- **Etapa y fecha:** 4 Construcción, 2026-12-13
- **Qué hizo mal el agente:** escribió pruebas con Jest y `tsc` no reconocía `describe` ni `expect`
- **Cómo se detectó:** `npx tsc --noEmit`
- **Cómo se corrigió:** se agregó `"types": ["jest"]` en `tsconfig.json`
- **Cambio propuesto al skill para evitarlo:** mencionar en `testing-guide.md` esta configuración al instalar Jest

## Métricas (actualizar en cada avance)

| Métrica | Valor |
|---|---|
| Horas invertidas por persona | |
| Costo de APIs y cuentas (USD) | |
| Tope de gasto fijado (USD) | |
| Líneas generadas por el agente | |
| Líneas corregidas a mano | |

## Reflexión

Al cierre de cada avance, 3 a 5 líneas: qué hizo bien la IA, qué hizo mal y qué haríamos distinto.
