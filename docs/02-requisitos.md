# 02 · Requisitos: MyHandGym

## 1. Alcance del MVP
App móvil (ruta A, web instalable) para clientes de un gimnasio ficticio de clases grupales. El cliente crea su cuenta, inicia sesión, cambia su contraseña, compra paquetes de créditos (pago simulado), reserva y cancela clases, entra en lista de espera y recibe sugerencias etiquetadas "Recomendado por IA". Solo existe el rol cliente; las clases y los cupos se cargan como datos de prueba. Las 7 clases usan las imágenes aportadas por el equipo.

## 2. Reglas de negocio

**Créditos y paquetes**
- RN-01 Paquetes: 1 crédito = USD 8,00; 5 = USD 35,00; 10 = USD 60,00; 20 = USD 110,00.
- RN-02 Vigencia por paquete: 1 crédito = 15 días; 5 = 30 días; 10 = 60 días; 20 = 90 días, contados desde la compra.
- RN-03 Clase estándar (Aeróbicos, Pilates, Zumba) cuesta 1 crédito.
- RN-04 Clase premium (Alta Intensidad, Body Pump/GAP, Ciclismo indoor, HIIT/Cross training) cuesta 2 créditos.
- RN-05 Consumo: se gastan primero los créditos que vencen antes.
- RN-06 Solo se pueden usar créditos que sigan vigentes en la fecha y hora de la clase que se reserva.
- RN-07 El pago es simulado: confirmar la compra acredita los créditos sin cobro real.

**Reservas y cancelación**
- RN-08 Reservar descuenta los créditos en el momento de confirmar.
- RN-09 Un cliente no puede tener dos reservas activas en la misma clase.
- RN-10 Cada clase tiene un cupo máximo; no se aceptan reservas por encima de él.
- RN-11 Cancelar con 5 horas o más de anticipación devuelve todos los créditos de la reserva.
- RN-12 Los créditos devueltos vuelven al lote del que salieron, con su vigencia original.
- RN-13 Cancelar con menos de 5 horas de anticipación no devuelve créditos.

**Lista de espera**
- RN-14 Si la clase está llena, el cliente puede entrar en la lista de espera sin que se le descuenten créditos.
- RN-15 Al liberarse un cupo, asciende el primero de la lista que tenga saldo vigente suficiente; el descuento se hace al ascender.
- RN-16 Si el primero no tiene saldo suficiente, pierde el ascenso y el cupo pasa al siguiente.
- RN-17 La lista de espera solo promueve hasta 1 hora antes de la clase; después, las entradas pendientes se cierran.
- RN-18 Quien asciende dentro de las 5 horas previas a la clase no recibe reembolso al cancelar, y la notificación se lo avisa.

**Cuenta y seguridad**
- RN-19 El correo identifica la cuenta y no puede repetirse.
- RN-20 La contraseña tiene mínimo 8 caracteres e incluye al menos una letra y un número. (SUPUESTO)
- RN-21 Cada cliente solo ve y modifica sus propios datos (reservas, saldo, compras).
- RN-30 El cliente puede eliminar su cuenta desde la app; se borran su perfil, reservas, compras, créditos, movimientos y avisos, y el correo queda libre para registrarse de nuevo. Antes de borrar, la app avisa que se pierden los créditos y las reservas.
- RN-31 Existe una página web pública donde se explica cómo pedir la eliminación de la cuenta y los datos (requisito de Google Play).

**Información y políticas**
- RN-26 Para crear la cuenta, el cliente debe aceptar los Términos y condiciones y la Política de privacidad.
- RN-27 Los documentos legales y la información de la app se pueden leer sin iniciar sesión.
- RN-28 Todo el contenido legal e informativo indica que MyHandGym es un proyecto académico ficticio y que el pago es simulado.

**Función inteligente y datos**
- RN-22 Cada sugerencia del recomendador muestra la etiqueta visible "Recomendado por IA" y una frase que la explica.
- RN-23 El recomendador usa tipos reservados, días y horas habituales, cancelaciones y saldo; el cálculo y cualquier llamada a un modelo se hacen en el backend.
- RN-24 Sin historial, se muestran las clases más reservadas con cupo. (SUPUESTO; plan B sin IA)
- RN-29 Los datos de prueba son ficticios; la moneda es USD y la hora, America/Guayaquil.

## 3. Historias de usuario

### Cuenta
**HU-01 · Crear cuenta**
Como cliente nuevo, quiero crear una cuenta con correo y contraseña, para poder comprar créditos y reservar.
Prioridad: Must · Reglas: RN-19, RN-20, RN-26
- CA1. Dado que estoy en "Crear cuenta", cuando ingreso nombre, un correo nuevo y una contraseña válida y toco "Registrarme", entonces entro a la pantalla de inicio con 0 créditos.
- CA2. Dado que el correo ya existe, cuando toco "Registrarme", entonces veo el mensaje "Este correo ya está registrado" y no se crea otra cuenta.
- CA3. Dado que la contraseña tiene menos de 8 caracteres o no tiene un número, cuando toco "Registrarme", entonces veo qué requisito falta y no se crea la cuenta.
- CA4. Dado que no hay conexión, cuando toco "Registrarme", entonces veo un aviso de error de red y mis datos escritos se conservan.

**HU-02 · Iniciar y cerrar sesión**
Como cliente, quiero iniciar y cerrar sesión, para acceder a mi saldo y reservas de forma segura.
Prioridad: Must · Reglas: RN-21
- CA1. Dado que tengo cuenta, cuando ingreso correo y contraseña correctos, entonces veo la pantalla de inicio.
- CA2. Dado que la contraseña es incorrecta, cuando toco "Entrar", entonces veo "Correo o contraseña incorrectos" sin indicar cuál de los dos falló.
- CA3. Dado que estoy dentro, cuando toco "Cerrar sesión" en Perfil, entonces vuelvo a la pantalla de inicio de sesión y no puedo abrir Mis reservas sin entrar de nuevo.
- CA4. Dado que cerré la app sin cerrar sesión, cuando la abro de nuevo, entonces sigo dentro de mi cuenta.

**HU-03 · Cambiar contraseña**
Como cliente, quiero cambiar mi contraseña desde mi perfil, para mantener mi cuenta segura.
Prioridad: Must · Reglas: RN-20, RN-21
- CA1. Dado que estoy en Perfil > Cambiar contraseña, cuando ingreso mi contraseña actual correcta y una nueva válida dos veces iguales, entonces veo "Contraseña actualizada" y puedo iniciar sesión con la nueva.
- CA2. Dado que la contraseña actual es incorrecta, cuando toco "Guardar", entonces veo un error y la contraseña no cambia.
- CA3. Dado que la nueva contraseña no cumple RN-20 o las dos no coinciden, cuando toco "Guardar", entonces veo el motivo y no se guarda.
- CA4. Dado que cambié la contraseña, cuando intento iniciar sesión con la anterior, entonces el acceso se rechaza.

**HU-04 · Recuperar contraseña olvidada**
Como cliente que olvidó su contraseña, quiero recibir un enlace para crear una nueva, para volver a entrar.
Prioridad: Should · Reglas: RN-20
- CA1. Dado que estoy en "Olvidé mi contraseña", cuando ingreso mi correo registrado, entonces veo "Si el correo existe, enviamos un enlace".
- CA2. Dado que ingreso un correo no registrado, cuando toco "Enviar", entonces veo exactamente el mismo mensaje que en CA1.

### Clases
**HU-05 · Ver catálogo y calendario de clases**
Como cliente, quiero ver las clases próximas con su imagen, costo y cupos, para elegir cuál reservar.
Prioridad: Must · Reglas: RN-03, RN-04, RN-10
- CA1. Dado que estoy en "Clases", cuando se carga la pantalla, entonces veo las clases de los próximos 7 días con imagen, nombre, horario, costo en créditos y cupos libres, en menos de 3 segundos con conexión normal.
- CA2. Dado que filtro por tipo de clase, cuando elijo "Pilates", entonces solo veo clases de Pilates.
- CA3. Dado que una clase no tiene cupos, cuando la veo en la lista, entonces muestra "Llena" y la acción "Unirme a la lista de espera".
- CA4. Dado que no hay clases para el filtro elegido, entonces veo el mensaje "No hay clases con este filtro".
- CA5. Dado un ancho de pantalla de 360 px, cuando abro la pantalla, entonces no hay texto cortado ni scroll horizontal.

### Créditos
**HU-06 · Comprar un paquete de créditos**
Como cliente, quiero comprar un paquete de créditos, para tener saldo con el que reservar clases.
Prioridad: Must · Reglas: RN-01, RN-02, RN-07
- CA1. Dado que estoy en "Comprar créditos", cuando abro la pantalla, entonces veo los 4 paquetes con precio, precio por crédito y vigencia.
- CA2. Dado que elijo el paquete de 10 créditos, cuando confirmo el pago simulado, entonces mi saldo aumenta en 10 créditos y la compra muestra vencimiento a 60 días desde hoy.
- CA3. Dado que la compra falla en el servidor, cuando confirmo, entonces veo un error, mi saldo no cambia y no se registra la compra.
- CA4. Dado que toco "Confirmar" dos veces seguidas, entonces se registra una sola compra.
- CA5. La pantalla indica de forma visible que el pago es una simulación y no se cobra dinero real.

**HU-07 · Ver saldo y vencimientos**
Como cliente, quiero ver cuántos créditos tengo y cuándo vencen, para no perderlos.
Prioridad: Must · Reglas: RN-02, RN-05, RN-06
- CA1. Dado que tengo 5 créditos que vencen en 30 días y 10 que vencen en 60, cuando abro "Mi saldo", entonces veo 15 créditos en total y el detalle por vencimiento.
- CA2. Dado que un lote vence en menos de 7 días, cuando abro Inicio, entonces veo un aviso con la cantidad y la fecha.
- CA3. Dado que no tengo créditos vigentes, cuando abro "Mi saldo", entonces veo 0 créditos y el botón "Comprar créditos".

### Reservas
**HU-08 · Reservar una clase**
Como cliente, quiero reservar una clase con mis créditos, para asegurar mi cupo.
Prioridad: Must · Reglas: RN-03, RN-04, RN-05, RN-06, RN-08, RN-09, RN-10
- CA1. Dado que tengo saldo vigente suficiente y la clase tiene cupo, cuando confirmo, entonces se descuentan 1 o 2 créditos según el tipo y la clase aparece en "Mis reservas".
- CA2. Dado que tengo 5 créditos de 30 días y 10 de 60, cuando reservo, entonces se descuentan del lote de 30 días.
- CA3. Dado que no tengo saldo suficiente, cuando intento reservar, entonces veo un aviso con la opción "Comprar créditos" y no se crea la reserva.
- CA4. Dado que mis únicos créditos vencen antes de la hora de la clase, cuando intento reservar, entonces se rechaza con el motivo.
- CA5. Dado que ya reservé esa clase, cuando intento reservarla otra vez, entonces veo "Ya tienes una reserva en esta clase".
- CA6. Dado que dos clientes reservan el último cupo a la vez, entonces solo uno lo obtiene y el otro ve "La clase se llenó".

**HU-09 · Cancelar una reserva**
Como cliente, quiero cancelar una reserva, para recuperar mis créditos si no puedo asistir.
Prioridad: Must · Reglas: RN-11, RN-12, RN-13, RN-18
- CA1. Dado que faltan 5 horas o más, cuando cancelo, entonces recupero todos los créditos en su lote original y el cupo queda libre.
- CA2. Dado que faltan menos de 5 horas, cuando toco "Cancelar", entonces antes de confirmar veo "No se devolverán los créditos" y, si confirmo, no se devuelven.
- CA3. Dado que la clase ya empezó, entonces no aparece la opción de cancelar.
- CA4. Dado que fallo al cancelar por un error del servidor, entonces la reserva y mi saldo quedan sin cambios y veo un error.

**HU-10 · Lista de espera**
Como cliente, quiero entrar en la lista de espera de una clase llena, para recibir el cupo si alguien cancela.
Prioridad: Must · Reglas: RN-14, RN-15, RN-16, RN-17, RN-18
- CA1. Dado que la clase está llena, cuando toco "Unirme a la lista de espera", entonces aparezco en la lista con mi posición y no se descuentan créditos.
- CA2. Dado que soy el primero y alguien cancela con más de 1 hora de margen, cuando se libera el cupo, entonces asciendo, se descuentan mis créditos y recibo una notificación dentro de la app.
- CA3. Dado que soy el primero pero no tengo saldo vigente suficiente, cuando se libera un cupo, entonces pierdo el ascenso y asciende el siguiente.
- CA4. Dado que faltan menos de 1 hora para la clase, cuando alguien cancela, entonces nadie asciende y las entradas pendientes se cierran.
- CA5. Dado que ascendí con menos de 5 horas de anticipación, entonces la notificación dice que ya no hay reembolso al cancelar.
- CA6. Dado que estoy en la lista, cuando toco "Salir de la lista", entonces dejo de aparecer en ella.

**HU-11 · Ver mis reservas y mi código QR**
Como cliente, quiero ver mis reservas próximas y pasadas con un código QR, para presentarlo al llegar.
Prioridad: Must · Reglas: RN-21
- CA1. Dado que tengo reservas, cuando abro "Mis reservas", entonces veo las próximas ordenadas por fecha y un historial de las pasadas y canceladas.
- CA2. Dado que abro una reserva próxima, entonces veo un código QR único de esa reserva.
- CA3. Dado que no tengo reservas, entonces veo "Aún no tienes reservas" y el botón "Ver clases".
- CA4. Dado que otro cliente tiene reservas, entonces yo nunca las veo.

### Función inteligente
**HU-12 · Recibir sugerencias de clases**
Como cliente, quiero ver clases sugeridas en la pantalla de inicio, para descubrir qué reservar según mis hábitos.
Prioridad: Must · Reglas: RN-22, RN-23, RN-24
- CA1. Dado que reservé Pilates tres veces los martes por la noche, cuando abro Inicio, entonces veo hasta 3 clases próximas con cupo, y la primera es una de Pilates con la frase "porque sueles ir a Pilates los martes por la noche".
- CA2. Cada sugerencia muestra la etiqueta "Recomendado por IA".
- CA3. Dado que soy un cliente nuevo sin reservas, cuando abro Inicio, entonces veo las clases más reservadas con cupo (plan B) y el texto indica que son populares, no personalizadas.
- CA4. Dado que falla el servicio de sugerencias, entonces Inicio se carga igual con la lista de clases normal y sin etiqueta de IA.
- CA5. Dado que inspecciono el código de la app, entonces no existe ninguna clave de API de un modelo.

### Información y políticas
**HU-15 · Ver políticas e información de la app**
Como cliente, quiero leer las políticas y la información del gimnasio dentro de la app, para saber cómo funcionan los créditos, las cancelaciones y el uso de mis datos.
Prioridad: Must · Reglas: RN-26, RN-27, RN-28
- CA1. Dado que estoy en Perfil > "Información y políticas", cuando abro la pantalla, entonces veo 6 documentos: Cómo funcionan los créditos, Política de cancelación, Preguntas frecuentes, Términos y condiciones, Política de privacidad y Acerca de MyHandGym.
- CA2. Dado que toco un documento, entonces se muestra su texto completo con la fecha de última actualización y puedo volver con un solo toque.
- CA3. Dado que estoy en "Crear cuenta" y no marqué la casilla de aceptación, cuando toco "Registrarme", entonces veo "Debes aceptar los términos y la política de privacidad" y no se crea la cuenta.
- CA4. Dado que no he iniciado sesión, cuando toco los enlaces de Términos y Política de privacidad en la pantalla de registro, entonces puedo leerlos sin entrar.
- CA5. Dado que abro cualquier documento, entonces aparece el aviso "Proyecto académico ficticio: el pago es simulado y no se cobra dinero real".
- CA6. Dado que la política de privacidad existe como dirección web pública, cuando la abro sin la app, entonces se muestra el mismo texto.

### Eliminación de cuenta
**HU-16 · Eliminar mi cuenta y mis datos**
Como cliente, quiero eliminar mi cuenta y mis datos desde la app, para dejar de usar el servicio sin dejar información mía guardada.
Prioridad: Must (requisito de Google Play) · Reglas: RN-21, RN-30, RN-31
- CA1. Dado que estoy en Perfil > "Eliminar cuenta", cuando abro la pantalla, entonces veo qué se borrará (reservas, créditos, compras, avisos) y que la acción no se puede deshacer.
- CA2. Dado que escribo la palabra ELIMINAR y toco "Eliminar mi cuenta", entonces mi cuenta se borra, cierro sesión y vuelvo a la bienvenida.
- CA3. Dado que no escribo ELIMINAR exactamente, entonces el botón queda desactivado.
- CA4. Dado que eliminé mi cuenta, cuando intento iniciar sesión con ese correo, entonces veo "Correo o contraseña incorrectos" y puedo registrarme otra vez con él.
- CA5. Dado que elimino mi cuenta, entonces ningún dato de otros clientes cambia y los cupos de mis reservas futuras quedan libres.
- CA6. Dado que abro la dirección web pública de eliminación sin la app, entonces veo los pasos para pedirla y un correo de contacto.
- CA7. Dado que falla el servidor al eliminar, entonces la cuenta sigue activa y veo un error con "Reintentar".

### Perfil
**HU-13 · Ver y editar mi perfil**
Como cliente, quiero ver mi nombre y correo y poder editar mi nombre, para mantener mis datos al día.
Prioridad: Should · Reglas: RN-19, RN-21
- CA1. Dado que abro Perfil, entonces veo mi nombre y correo, y los accesos a Cambiar contraseña y Cerrar sesión.
- CA2. Dado que cambio mi nombre y guardo, entonces el nuevo nombre aparece en Inicio.
- CA3. Dado que dejo el nombre vacío, cuando guardo, entonces veo un error y no se guarda.

**HU-14 · Historial de compras y movimientos de créditos**
Como cliente, quiero ver mis compras y movimientos de créditos, para entender en qué gasté mi saldo.
Prioridad: Should · Reglas: RN-05, RN-08, RN-11, RN-13
- CA1. Dado que compré y reservé, cuando abro "Movimientos", entonces veo cada compra, descuento y reembolso con fecha y cantidad.
- CA2. Dado que no tengo movimientos, entonces veo "Aún no tienes movimientos".

## 4. Resumen de prioridades

| Prioridad | Historias |
|---|---|
| Must (MVP) | HU-01, 02, 03, 05, 06, 07, 08, 09, 10, 11, 12, 15, 16 |
| Should | HU-04, 13, 14 |
| Could | Etiquetas de dificultad en clases; modo oscuro |

Cobertura: información y políticas (15), registro e inicio de sesión (01, 02), catálogo (05), acción principal (06, 08), historial (11, 14), perfil (13), función inteligente con plan B (12), estados vacíos y de error (en cada historia). La operación del administrador se decide fuera de la app: clases y cupos se cargan como datos de prueba.

Trazabilidad de reglas: RN-01/02 → HU-06; RN-03/04 → HU-05, 08; RN-05/06 → HU-07, 08; RN-07 → HU-06; RN-08/09/10 → HU-08; RN-11/12/13 → HU-09; RN-14 a 18 → HU-10; RN-19/20 → HU-01, 03, 04; RN-26/27/28 → HU-15, HU-01; RN-30/31 → HU-16; RN-21 → HU-02, 11, 13; RN-22 a 24 → HU-12; RN-29 → datos de prueba y toda la app.

## 5. Fuera de alcance (ruta B: la app es Android en Google Play)
Panel de administrador o instructor; pagos reales y pasarela; notificaciones push (solo avisos dentro de la app); lector de QR; reseñas y chat; inicio de sesión con Google o Apple; idiomas distintos al español; descuentos o cupones.

## 6. Preguntas abiertas
- El plazo del proyecto no está definido. Hay 13 historias Must (la guía sugiere 6 a 8 para 2 semanas). Si el tiempo aprieta, propongo bajar a Should primero HU-10 (lista de espera), luego HU-07 (saldo detallado).
- SUPUESTO: contraseña de mínimo 8 caracteres con letra y número (RN-20).
- SUPUESTO: el cupo máximo de cada clase es un dato de prueba (por ejemplo 12 a 20 según la clase); define si quieres cupos concretos.
- SUPUESTO: si la clase se cancela por el gimnasio no existe en el MVP (no hay administrador).
- SUPUESTO: la ventana del calendario son los próximos 7 días.
