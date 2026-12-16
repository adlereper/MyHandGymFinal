# 03 · Arquitectura y diseño: MyHandGym

Ruta de publicación: **B (Google Play)**, decidida el 2026-12-13 porque el documento del curso la exige. La app se compila para Android con EAS Build; un sitio web estático mínimo aloja la política de privacidad y la página de eliminación de cuenta. Stack: React Native + Expo (Expo Router, TypeScript), Supabase (Auth, Postgres, RPC, Edge Functions, cron) y GitHub.

## 1. Mapa de pantallas y navegación

18 pantallas. Todas las historias Must tienen al menos una.

```mermaid
flowchart TD
  subgraph AUTH["Autenticación (pila, sin sesión)"]
    S01[S01 Bienvenida] --> S02[S02 Crear cuenta]
    S01 --> S03[S03 Iniciar sesión]
    S03 --> S04[S04 Olvidé mi contraseña]
    S02 --> S17[S17 Documento legal]
  end
  S02 -->|cuenta creada| TABS
  S03 -->|sesión iniciada| TABS
  subgraph TABS["Principal (pestañas)"]
    S05[S05 Inicio + sugerencias IA]
    S06[S06 Clases]
    S07[S07 Mis reservas]
    S08[S08 Perfil]
  end
  S05 --> S09[S09 Detalle de clase]
  S05 --> S18[S18 Avisos]
  S05 --> S11[S11 Mi saldo]
  S06 --> S09
  S09 -->|saldo insuficiente| S10[S10 Comprar créditos]
  S11 --> S10
  S07 --> S12[S12 Detalle de reserva + QR]
  S08 --> S13[S13 Cambiar contraseña]
  S08 --> S14[S14 Editar perfil]
  S08 --> S15[S15 Movimientos]
  S08 --> S16[S16 Información y políticas]
  S08 --> S19[S19 Eliminar cuenta]
  S16 --> S17
```

Navegación: Expo Router. Grupo `(auth)` como pila y grupo `(tabs)` con 4 pestañas inferiores: **Inicio, Clases, Reservas, Perfil**. Las pantallas de detalle (S09 a S18) se apilan sobre las pestañas. El saldo se muestra siempre en la cabecera y abre S11. S16 y S17 también son accesibles sin sesión desde S02, y la política de privacidad tiene una ruta web pública (`/privacidad`).

**Estados de cada pantalla:** todas definen cargando (esqueleto), con datos, vacía y con error con botón "Reintentar".

## 2. Trazabilidad: historia → pantalla → datos

| Historia | Pantallas | Tablas / servicios |
|---|---|---|
| HU-01 Crear cuenta | S02, S17 | Supabase Auth; `profiles` (trigger al crear usuario); `legal_acceptances` |
| HU-02 Iniciar/cerrar sesión | S03, S08 | Supabase Auth |
| HU-03 Cambiar contraseña | S13 | Supabase Auth (reautentica con la actual) |
| HU-04 Recuperar contraseña (Should) | S04 | Supabase Auth (enlace por correo) |
| HU-05 Catálogo y calendario | S06, S09 | `class_types`, `class_sessions`, vista `session_availability` |
| HU-06 Comprar créditos | S10 | RPC `purchase_package`; `packages`, `purchases`, `credit_lots`, `credit_ledger` |
| HU-07 Saldo y vencimientos | S11, S05 | Vista `my_credit_balance`; `credit_lots` |
| HU-08 Reservar | S09 | RPC `book_session`; `bookings`, `credit_lots`, `credit_ledger` |
| HU-09 Cancelar | S12 | RPC `cancel_booking`; `bookings`, `credit_ledger` |
| HU-10 Lista de espera | S09, S12, S18 | RPC `join_waitlist`, `leave_waitlist`, `promote_waitlist`; `waitlist_entries`, `notifications` |
| HU-11 Mis reservas y QR | S07, S12 | `bookings` (con `qr_token`) |
| HU-12 Sugerencias | S05 | RPC `get_recommendations`; Edge Function opcional `explain-recommendation` |
| HU-13 Perfil (Should) | S08, S14 | `profiles` |
| HU-14 Movimientos (Should) | S15 | `credit_ledger`, `purchases` |
| HU-16 Eliminar cuenta | S19 | Edge Function `delete-account` (clave de servicio solo en secretos del backend); borrado en cascada; sitio web `/eliminar-cuenta` |
| HU-15 Políticas e información | S16, S17, S02 | Contenido incluido en la app (`app/content/*.md`), ruta web `/privacidad`; `legal_acceptances` |

Todas las historias Must (01, 02, 03, 05, 06, 07, 08, 09, 10, 11, 12, 15, 16) tienen pantalla y datos.

## 3. Modelo de datos

Convenciones: claves `uuid`, `created_at timestamptz` en todas, dinero en **centavos** (`int`), estados como `text` con `check`, fechas en UTC (la app muestra America/Guayaquil). **RLS activada en todas las tablas.**

| Tabla | Propósito | Columnas clave |
|---|---|---|
| `profiles` | Datos del cliente | `id` (= `auth.users.id`), `full_name`, `email` |
| `legal_acceptances` | Prueba de aceptación de términos | `user_id`, `document` (`terms`, `privacy`), `version`, `accepted_at` |
| `packages` | Paquetes de créditos | `id`, `name`, `credits`, `price_cents`, `valid_days`, `active` |
| `class_types` | Las 7 clases | `id`, `slug`, `name`, `tier` (`standard`/`premium`), `cost_credits` (1 o 2), `image_path`, `description` |
| `class_sessions` | Clases programadas | `id`, `class_type_id`, `starts_at`, `duration_min`, `capacity`, `instructor` (nombre ficticio) |
| `purchases` | Compras (simuladas) | `id`, `user_id`, `package_id`, `price_cents`, `status`, `idempotency_key` único, `simulated` (siempre `true`) |
| `credit_lots` | Un lote por compra | `id`, `user_id`, `purchase_id`, `credits_total`, `credits_remaining`, `expires_at` |
| `credit_ledger` | Libro de movimientos | `id`, `user_id`, `lot_id`, `delta`, `reason` (`purchase`, `booking`, `refund`, `expiry`), `booking_id`, `created_at` |
| `bookings` | Reservas | `id`, `user_id`, `session_id`, `status` (`confirmed`, `cancelled`), `cost_credits`, `no_refund` (bool), `from_waitlist` (bool), `qr_token`, `cancelled_at`. Índice único parcial: `(user_id, session_id)` donde `status = 'confirmed'` (RN-09) |
| `waitlist_entries` | Lista de espera | `id`, `user_id`, `session_id`, `status` (`waiting`, `promoted`, `skipped`, `closed`, `left`), `created_at`. Posición = orden de `created_at` entre las `waiting` |
| `notifications` | Avisos dentro de la app | `id`, `user_id`, `kind`, `message`, `read_at` |
| `ai_usage` | Control de costo de IA | `user_id`, `day`, `calls` |

**Saldo = suma de `credits_remaining` de los lotes vigentes.** El libro registra cada movimiento y cada fila apunta a su lote, de modo que un reembolso vuelve al lote original (RN-12).

Esquema esencial (resto en la etapa 4):

```sql
create table public.credit_lots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  purchase_id uuid not null references public.purchases(id),
  credits_total int not null check (credits_total > 0),
  credits_remaining int not null check (credits_remaining between 0 and credits_total),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create table public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  lot_id uuid not null references public.credit_lots(id),
  delta int not null,
  reason text not null check (reason in ('purchase','booking','refund','expiry')),
  booking_id uuid,
  created_at timestamptz not null default now()
);
create unique index one_active_booking on public.bookings(user_id, session_id) where status = 'confirmed';
```

### Políticas de acceso (RLS)

| Tabla | Cliente autenticado puede | Nunca puede |
|---|---|---|
| `profiles` | `select` y `update` solo de su fila (solo `full_name`) | Leer otras filas; cambiar `email` directamente |
| `legal_acceptances` | `select` de sus filas (el registro lo crea el servidor al crear la cuenta) | `insert`, `update`, `delete` |
| `packages`, `class_types` | `select` de filas activas (también anónimo para el catálogo informativo) | Escribir |
| `class_sessions` | `select` de sesiones futuras | Escribir |
| `purchases`, `credit_lots`, `credit_ledger`, `bookings`, `waitlist_entries` | `select` solo de sus filas | `insert`, `update`, `delete` directos. Solo las funciones del servidor (`security definer`) los modifican |
| `notifications` | `select` de las suyas y `update` de `read_at` | Crear o borrar |
| `ai_usage` | Nada | Todo acceso directo; solo el servidor |

Cuando se muestran los cupos libres se usa la vista `session_availability` (cuenta reservas sin exponer los datos de otros clientes).

## 4. Servicios y backend

| Necesidad | Dónde vive |
|---|---|
| Registro, inicio de sesión, cambio y recuperación de contraseña | Supabase Auth |
| Reglas de acceso | Postgres + RLS |
| Reglas críticas (saldo, cupos, lista de espera) | Funciones SQL atómicas (RPC), una transacción cada una |
| Sugerencias de clases | RPC `get_recommendations` (ranking en SQL) |
| Texto con modelo (opcional, apagado por defecto) | Edge Function `explain-recommendation`, clave en secretos |
| Eliminar cuenta | Edge Function `delete-account`: verifica el token del usuario y borra el usuario de Auth con la clave de servicio guardada en secretos; las tablas usan `on delete cascade` |
| Tareas programadas | Supabase cron (`pg_cron`) |
| Alojamiento web | Compilación Android con EAS Build (`.aab` firmado). Sitio estático en GitHub Pages (política de privacidad y eliminación de cuenta) |

El cliente solo conoce la URL del proyecto y la clave pública `anon`. Nunca la clave `service_role`.

### Funciones atómicas (RPC)

| Función | Qué hace (reglas) |
|---|---|
| `purchase_package(package_id, idempotency_key)` | Si la clave ya existe devuelve la compra previa (evita doble compra). Crea `purchases`, un `credit_lots` con `expires_at = now() + valid_days` y un movimiento `purchase`. Pago simulado (RN-01, 02, 07). |
| `book_session(session_id)` | Bloquea la sesión (`for update`), comprueba que no empezó, que hay cupo (RN-10), que no existe reserva activa (RN-09), calcula el costo (RN-03/04), toma créditos de los lotes con `expires_at` mayor que `starts_at`, ordenados por `expires_at` ascendente (RN-05, 06), descuenta, escribe movimientos y crea la reserva con `qr_token` (RN-08). Falla sin cambiar nada si falta saldo. |
| `cancel_booking(booking_id)` | Valida que la reserva sea del usuario y la clase no haya empezado. Si faltan 5 h o más y `no_refund = false`, devuelve cada crédito a su lote original (RN-11, 12); si no, no devuelve (RN-13, 18). Marca la reserva cancelada y llama a `promote_waitlist`. |
| `join_waitlist(session_id)` / `leave_waitlist(session_id)` | Solo si la clase está llena y falta más de 1 h (RN-14, 17). No descuenta créditos. |
| `promote_waitlist(session_id)` | Mientras haya cupo y falte más de 1 h (RN-17): toma al primero en espera. Si tiene saldo vigente suficiente, crea la reserva descontando como `book_session`, marca `no_refund = true` si faltan menos de 5 h, y crea el aviso (RN-15, 18). Si no, marca la entrada `skipped`, avisa y sigue con el siguiente (RN-16). |
| `get_recommendations()` | Ver sección 5. |

Tareas programadas: cada 5 minutos `close_waitlists()` cierra las entradas en espera de clases que empiezan en menos de 1 hora (RN-17); cada día `expire_lots()` registra un movimiento `expiry` por los créditos restantes de lotes vencidos.

**Invariante clave:** como los lotes usados en una reserva vencen después de la clase (RN-06) y la cancelación con reembolso ocurre al menos 5 h antes de ella, el lote nunca está vencido al devolver créditos.

## 5. Función inteligente: recomendador de clases (HU-12)

- **Entradas:** reservas pasadas del usuario (tipo, día de la semana, hora), cancelaciones, créditos vigentes y sesiones futuras con cupo. Nunca se usan datos de otros usuarios, salvo el conteo agregado de popularidad.
- **Dónde corre:** RPC `get_recommendations()` en Postgres, con `auth.uid()`. La app solo muestra el resultado. No hay clave de modelo en el cliente.
- **Fórmula (v1, ranking por reglas):**
  `puntuación = 0,5 × afinidad_tipo + 0,3 × afinidad_horario + 0,2 × disponibilidad − 0,1 × tasa_cancelación_del_tipo`
  - `afinidad_tipo`: proporción de sus reservas que fueron de ese tipo.
  - `afinidad_horario`: cercanía al día y la hora en que suele asistir (1 si coincide, baja con la distancia).
  - `disponibilidad`: mayor con más cupo libre; 0 si la clase está llena (esas se excluyen).
  - Si el saldo vigente no alcanza el costo, la sugerencia se muestra con "Necesitas comprar créditos".
- **Salida:** hasta 3 sesiones próximas, cada una con la frase de motivo generada por plantilla ("porque sueles ir a Pilates los martes por la noche").
- **Costo:** USD 0 en la versión inicial (SQL, sin llamadas externas).
- **Texto con modelo (opcional, apagado):** si se activa, la Edge Function `explain-recommendation` verifica el token del usuario, envía solo tipo de clase, día y hora, y limita a 20 llamadas por usuario por día (`ai_usage`), 100 tokens por respuesta y un tope de USD 5 al mes (SUPUESTO). Se trata el texto como datos y no como instrucciones.
- **Etiqueta:** cada sugerencia muestra "Recomendado por IA" (RN-22). La política de privacidad explica qué datos usa.
- **Plan B:** usuario nuevo → las clases más reservadas de los últimos 30 días con el texto "Populares esta semana" y sin etiqueta de personalización. Si falla el RPC o la función con modelo → se muestra la lista normal o la frase por plantilla. Inicio nunca se rompe.
- **Evaluación:** 10 casos con datos ficticios (usuario nuevo, frecuente, gustos mixtos, sin cupos, sin saldo), revisados a mano en la etapa 5. Métrica de apoyo: 25 % de las reservas nace de una sugerencia (se guarda `from_recommendation` en `bookings`).

## 6. Tema visual y verificación de contraste

Identidad: naranja, negro y burgundy. Tokens en un solo archivo (`app/src/theme/`).

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#121212` | Fondo de pantallas |
| `surface` | `#1E1B1C` | Tarjetas |
| `primary` | `#FF6A13` | Botones principales y acentos |
| `onPrimary` | `#121212` | Texto sobre botones naranja |
| `brand` | `#7A1E32` (burgundy) | Cabeceras, etiqueta IA, tarjeta de saldo |
| `onBrand` | `#FFFFFF` | Texto sobre burgundy |
| `text` | `#FFFFFF` | Texto principal |
| `textMuted` | `#B8B0B2` | Texto secundario |
| `success` / `error` / `warning` | `#4CD964` / `#FF8A8A` / `#FFC247` | Estados |

Contrastes calculados (WCAG, mínimo 4,5:1 para texto):

| Combinación | Contraste | Resultado |
|---|---|---|
| Blanco sobre `bg` | 18,7 | Cumple |
| Blanco sobre `surface` | 17,1 | Cumple |
| `textMuted` sobre `surface` | 8,1 | Cumple |
| `onPrimary` (negro) sobre `primary` (naranja) | 6,5 | Cumple |
| Blanco sobre burgundy | 10,2 | Cumple |
| Naranja sobre `bg` | 6,5 | Cumple |
| Naranja sobre `surface` | 6,0 | Cumple |
| Error `#FF8A8A` sobre `surface` | 7,5 | Cumple |
| Éxito sobre `surface` | 9,3 | Cumple |
| Aviso sobre `surface` | 10,6 | Cumple |
| **Blanco sobre naranja** | **2,9** | **No cumple: nunca se usa texto blanco sobre naranja** |

Objetivos táctiles de al menos 44 × 44 px. Tipografía del sistema para evitar cargas externas.

**Imágenes de clase:** las 7 fotos se incluyen en la app (`app/assets/classes/`), se recortan a formato vertical 4:5 centrado en el sujeto y se optimizan a 600 px de ancho (HIIT pesa 202 KB, el resto menos de 80 KB). Nombres normalizados: `aerobicos`, `alta-intensidad` (el archivo original tiene un error de ortografía), `body-pump-gap`, `ciclismo-indoor`, `hiit-cross-training`, `pilates`, `zumba`. Cada imagen lleva texto alternativo. Una capa oscura bajo el título asegura el contraste sobre la foto. Zumba y HIIT/Cross training tienen marca de agua de banco de fotos: aceptable para el ejercicio académico, no para publicar.

## 7. Compatibilidad con la ruta B (Android) y sitio web mínimo

| Función | En web | Decisión |
|---|---|---|
| Notificaciones | Push nativas no equivalen | Avisos dentro de la app (S18) y punto rojo en la campana. Ya cubierto por el MVP |
| QR de check-in | Solo se muestra, no se lee | `react-native-qrcode-svg` (SVG, funciona en web); sin cámara |
| Sesión | No hay almacenamiento seguro nativo | La sesión de Supabase usa el almacenamiento del navegador |
| Pagos | Simulados | Sin pasarela; aviso visible en S10 |
| Recuperar contraseña | Enlace por correo vuelve a una URL web | Configurar la URL del sitio en Supabase Auth en la etapa 6 |
| Imágenes | Incluidas en la app | Funcionan igual |
| Política de privacidad | Ruta web pública | Página `/privacidad` sin sesión |

En Android todo funciona de forma nativa. La app no necesita salida web; solo el sitio estático para dos páginas públicas (`/privacidad`, `/eliminar-cuenta`), requeridas por Google Play. La tabla anterior queda como referencia si luego se quiere una versión web.

## 8. Prototipo

`docs/prototipo/index.html`: wireframes de baja fidelidad de las pantallas S01 a S18 (S19 Eliminar cuenta se agregó después, ver HU-16), abribles en el navegador. Los textos de políticas e información están en `docs/contenido/` (6 documentos).

## 9. Decisiones de stack y alternativas descartadas

| Decisión | Motivo | Alternativa descartada |
|---|---|---|
| Supabase (Auth + Postgres + RPC) | Auth lista, RLS y transacciones para saldo y cupos | Firebase: reglas de consistencia más difíciles para saldos |
| Lógica de reservas en funciones SQL | Atomicidad contra reservas dobles | Lógica en el cliente: insegura |
| Saldo por lotes con libro de movimientos | Vigencias distintas y reembolso al lote original | Un solo número de saldo |
| Ranking por reglas en SQL | Costo cero, explicable, sin enviar datos a terceros | Modelo de lenguaje desde el inicio |
| Avisos dentro de la app | Funcionan en web | Push nativas |
| Pago simulado | La app no se publicará de verdad | Pasarela real: requiere cuentas y cumplimiento |
| Android con EAS Build + sitio estático mínimo | El curso exige Google Play; la política y la eliminación de cuenta necesitan URL pública | Publicar la app como web (ruta A): no cumple el requisito |

## 10. Supuestos y preguntas abiertas
- SUPUESTO: quien pierde el ascenso por falta de saldo (RN-16) sale de la lista para esa clase (`skipped`).
- SUPUESTO: cupo por clase: Ciclismo indoor 14, Pilates 10, Alta Intensidad 16, Body Pump/GAP 16, HIIT/Cross training 16, Aeróbicos 20, Zumba 20.
- SUPUESTO: horario de datos de prueba de lunes a sábado, 3 a 4 clases por día durante 14 días; instructores con nombres ficticios.
- SUPUESTO: tope de USD 5 al mes para el texto con modelo, que arranca apagado.
- Pendiente de decisión del equipo: ¿activar el texto generado por un modelo o quedarse con el ranking por plantilla? Recomiendo quedarse con la plantilla en el MVP.

## 11. Lista de verificación
- [x] Toda historia Must tiene pantalla y datos
- [x] Toda tabla tiene política de acceso definida
- [x] Las operaciones con saldo o cupos están en el servidor y son atómicas
- [x] La función inteligente tiene etiqueta, tope de costo y plan B
- [x] Los contrastes cumplen 4,5:1 donde hay texto (con la regla del naranja)
- [x] Cada función tiene equivalente en la ruta A
