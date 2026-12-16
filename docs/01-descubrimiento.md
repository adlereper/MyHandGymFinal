# 01 · Descubrimiento: MyHandGym

Fuente: `MyHandGym_Caso_de_negocio.pdf` (Avance 1, UEES, 30-nov-2026) y respuestas del equipo en el chat.

## 1. Negocio y cliente
MyHandGym es un gimnasio **ficticio** de clases grupales que cobra con **paquetes de créditos** en vez de mensualidades. Se inspira en apps como Siclo; el nombre y la identidad visual (naranja, negro y burgundy) son propios. El proyecto es un ejercicio académico (Sistemas Inteligentes de Negocios Digitales): **no se publicará comercialmente ni habrá lucro**. El objetivo es demostrar que se puede construir una app móvil funcional con IA.

## 2. Problema y usuario
- **Usuario:** adultos de 18 a 45 años que van a clases grupales 1 a 3 veces por semana, de forma irregular, y prefieren reservar y pagar desde el celular.
- **Problema (hipótesis):** pagan una mensualidad que no aprovechan, pierden dinero al cancelar tarde y no saben si se liberará un cupo en una clase llena.
- **Rol único:** cliente. No hay administrador ni instructor en la app.

## 3. Evidencia de usuarios

> **AVISO: TESTIMONIOS FICTICIOS.** Por decisión del equipo, las seis entrevistas siguientes son **inventadas** para el ejercicio académico. No son personas reales ni datos de campo, y no validan el problema. Si se hacen entrevistas reales, deben reemplazar esta tabla.

| Persona (ficticia) | Perfil (ficticio) | Frase textual (ficticia) | Problema detectado |
|---|---|---|---|
| E1 | Ana, 27, oficinista, va a clases 1 vez por semana | "Pago la mensualidad completa y apenas voy cuatro veces al mes." | Mensualidad que no se aprovecha |
| E2 | Luis, 34, ingeniero, 2 veces por semana | "Cancelé a última hora porque salí tarde del trabajo y perdí la clase pagada." | Pérdida de dinero por cancelar tarde |
| E3 | Camila, 22, estudiante, irregular | "Cuando la clase está llena no sé si vale la pena esperar a que alguien cancele." | Incertidumbre ante clases llenas |
| E4 | Marco, 41, comerciante, 3 veces por semana | "Reservo por WhatsApp y a veces nadie me confirma el cupo." | Reservas manuales y sin confirmación |
| E5 | Daniela, 30, diseñadora, 1 a 2 veces por semana | "No sé qué clase probar; siempre termino repitiendo la misma." | Falta de sugerencias personalizadas |
| E6 | Jorge, 45, gerente, 1 vez por semana | "Preferiría pagar solo cuando voy, sin atarme a un mes." | Deseo de pago por uso |

## 4. Alcance del MVP
**Dentro (propuesta):**
1. Crear cuenta, iniciar sesión, cambiar contraseña.
2. Comprar paquetes de créditos (pago simulado, ver supuestos).
3. Ver clases (con imagen y cupos), reservar, cancelar con reembolso y lista de espera.
4. Recomendador de clases en la pantalla de inicio, etiquetado "Recomendado por IA".

**Fuera (propuesta):** panel de administrador, pagos reales, notificaciones push reales, escaneo de QR por personal del gimnasio, reseñas, chat.

## 5. Reglas de negocio
**Paquetes de créditos**

| Paquete | Precio (USD) | Por crédito (USD) | Vigencia |
|---|---|---|---|
| 1 crédito | 8,00 | 8,00 | 15 días |
| 5 créditos | 35,00 | 7,00 | 30 días |
| 10 créditos | 60,00 | 6,00 | 60 días |
| 20 créditos | 110,00 | 5,50 | 90 días |

**Catálogo final (según las fotos del equipo; reemplaza al del PDF):**

| Clase | Imagen | Costo |
|---|---|---|
| Aeróbicos | Aerobicos.jpg | 1 crédito (estándar) |
| Pilates | Pilates.jpg | 1 crédito (estándar) |
| Zumba | Zumba.jpg | 1 crédito (estándar) |
| Alta Intensidad | Alta_Intesidad.jpg | 2 créditos (premium) |
| Body Pump / GAP | Body_Pump__GAP.jpg | 2 créditos (premium) |
| Ciclismo indoor | Ciclismo_indoor.jpg | 2 créditos (premium) |
| HIIT / Cross training | HIIT__Cross_training.jpg | 2 créditos (premium) |
**Cancelación:** reembolso completo hasta 5 h antes; después, el crédito se pierde.
**Lista de espera:** el crédito se descuenta solo al ascender. Si no hay saldo en ese momento, se pierde el ascenso y el cupo pasa al siguiente.
**Confirmado:** la lista promueve hasta 1 h antes de la clase; quien asciende dentro de las 5 h previas no puede cancelar con reembolso y la app lo avisa.
**Orden de consumo (decidido):** se gastan primero los créditos que vencen antes (FEFO), para que el cliente pierda lo menos posible. Si se reembolsa una cancelación, el crédito vuelve al lote de donde salió, con su vigencia original.
**Casos borde por definir en Etapa 2:** qué pasa con una reserva si el crédito vence antes de la clase; si se puede reservar dos veces la misma clase.

## 6. Función inteligente
Recomendador de clases en la pantalla de inicio. Entrada: tipos reservados, días y horas habituales, cancelaciones, créditos disponibles. Salida: lista corta de clases próximas con cupo, ordenada por afinidad, con una frase que lo explica. Versión inicial: ranking calculado en el backend; si se añade texto con un modelo, la llamada va desde el backend y no hay claves en la app. Etiqueta visible "Recomendado por IA". Usuario sin historial: se muestran las clases más populares (SUPUESTO).

## 7. Ingresos y métrica
Ingreso: venta de paquetes (los créditos vencidos también cuentan). **Métrica principal:** 40 % de clientes compra un segundo paquete en sus primeros 30 días. **Apoyo:** 25 % de las reservas nace de una sugerencia. Ambas son metas de partida para un negocio ficticio.

## 8. Restricciones y publicación
- Datos de prueba siempre ficticios; sin información personal real.
- Pantallas de inicio de sesión, registro y cambio de contraseña (Supabase Auth).
- Imágenes de clase aportadas por el equipo (7 archivos).
- Ruta de publicación: **A (web instalable por enlace), SUPUESTO**, por ser un ejercicio que se muestra a testers y docente.

## 9. Supuestos y preguntas abiertas
- SUPUESTO: pago **simulado** (botón "Pagar" que acredita créditos, sin pasarela real ni tarjetas), porque la app no se publicará de verdad.
- SUPUESTO: sin administrador; clases, horarios y cupos se cargan como datos de prueba (seed).
- SUPUESTO: el QR de check-in se muestra en la reserva; no hay lector.
- SUPUESTO: moneda USD, zona horaria de Ecuador (America/Guayaquil), idioma español.
- SUPUESTO: ruta A de publicación.
- Catálogo: se usa el de las fotos del equipo (7 clases); el del PDF queda reemplazado. Resuelto.
- Marcas de agua de banco de fotos en Zumba y HIIT/Cross training: aceptable para un ejercicio académico, no para publicar.
- Evidencia: las 6 entrevistas son FICTICIAS por decisión del equipo (marcadas como tales en la sección 3); no sustituyen entrevistas reales.
- Pendiente: equipo, tope de gasto en APIs, colores exactos y logo.
