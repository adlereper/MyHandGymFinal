# 04 · Construcción: registro de incrementos

## Incremento 0 · Andamio (commit `chore: andamio Expo…`)
Proyecto Expo, tema, navegación con 4 pestañas, 7 imágenes de clase optimizadas.

## Incremento 1 · Cuenta e inicio de sesión (HU-01, HU-02, HU-03)
**Qué se hizo:** migración `supabase/migrations/001_auth_profiles.sql` (perfil, aceptación de términos, seguridad por fila); servicios de autenticación; pantallas Bienvenida, Crear cuenta, Iniciar sesión, Perfil y Cambiar contraseña; visor de documentos legales (parte de HU-15); guardián de rutas según la sesión.

**Evidencia real (ejecutada el 2026-12-13):**
- `npx jest`: 2 suites, 16 pruebas pasan (reglas RN-19/RN-20 y mensajes de error).
- `npx tsc --noEmit` y `npx expo lint`: sin errores.
- `npx expo export --platform android`: compila.
- Migración 001 probada en Postgres 16 local con un esquema `auth` simulado: perfil y aceptaciones se crean; falla sin aceptar términos o sin nombre; cada usuario solo ve y edita lo suyo; no se puede cambiar el correo, borrar ni insertar aceptaciones; un usuario anónimo no ve nada; borrar el usuario borra sus datos.
- **No verificado:** el flujo en un teléfono con un proyecto real de Supabase (lo prueba el equipo, ver plan abajo).

**Parte más delicada para revisar:** `src/services/auth.ts` (cambio de contraseña: comprueba la actual iniciando sesión y luego actualiza) y `supabase/migrations/001_auth_profiles.sql` (el disparador que exige aceptar los términos).

## Configuración de Supabase para este incremento
1. SQL Editor: pegar y ejecutar `supabase/migrations/001_auth_profiles.sql`.
2. Authentication > Sign In / Providers > Email: **desactivar "Confirm email"** (así las cuentas de prueba no necesitan un correo real).
3. En el mismo lugar, configurar la longitud mínima de contraseña en 8 si el panel lo permite (la app ya lo exige).
4. Project Settings > API: copiar *Project URL* y la clave pública (*Publishable key* o *anon public*) en `app/.env`.

## Plan de prueba manual (HU-01, 02, 03)
| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Crear cuenta con nombre, correo nuevo y contraseña `Gimnasio1`, marcando la casilla | Entra a la app y en Perfil aparece el nombre y el correo |
| 2 | Crear otra cuenta con el mismo correo | "Este correo ya está registrado" |
| 3 | Contraseña `abc` | Muestra qué falta y no crea la cuenta |
| 4 | Dejar la casilla sin marcar | "Debes aceptar los términos y la política de privacidad" |
| 5 | Tocar "Términos y condiciones" sin sesión | Se abre el documento |
| 6 | Modo avión y tocar "Registrarme" | Aviso de sin conexión; los datos escritos siguen ahí |
| 7 | Cerrar sesión, iniciar con contraseña mala | "Correo o contraseña incorrectos" |
| 8 | Cerrar y abrir la app sin cerrar sesión | Sigue dentro |
| 9 | Cambiar contraseña con la actual mal | "La contraseña actual no es correcta" |
| 10 | Cambiar contraseña bien, cerrar sesión y entrar con la nueva | Funciona; con la anterior, no |
