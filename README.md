# NestJS Interview Lab

Proyecto de estudio para entrevistas que ahora combina dos niveles:

- un API Gateway HTTP (`apps/api-gateway`) con autenticación JWT y endpoints hacia microservicios
- un ejemplo de arquitectura de microservicios con `api-gateway -> orders -> payments -> notifications`

## Puesta en marcha

### Con Docker

```bash
docker compose up --build
```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`
- RabbitMQ Management: `http://localhost:15672` (`guest` / `guest`)
- Health check: `GET http://localhost:3000/api/health`

Servicios levantados:

- `api-gateway`: app HTTP pública, auth, Swagger y entrada al sistema.
- `orders-service`: microservicio RMQ dueño de órdenes y outbox.
- `payments-service`: microservicio RMQ que responde RPC de autorización de pagos.
- `notifications-service`: microservicio RMQ que consume eventos e implementa idempotencia.
- `rabbitmq`: broker AMQP para RPC y eventos.

### Local sin Docker

Necesitás RabbitMQ disponible en `amqp://localhost:5672`.

```bash
npm install
cp .env.example .env
npm run start:dev
npm run start:orders:dev
npm run start:payments:dev
npm run start:notifications:dev
```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`
- Health check: `GET http://localhost:3000/api/health`

## Flujo para probarlo

1. Registra un usuario con `POST /api/auth/register`.
2. Copia el `accessToken`.
3. En Swagger, pulsa **Authorize** e introduce el token.
4. Crea una orden en `/api/orders` para disparar el flujo distribuido.

Ejemplo con curl:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@example.com","name":"Ana","password":"Password123"}'
```

Crear una orden que pasa por microservicios:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer REEMPLAZAR_TOKEN' \
  -H 'x-correlation-id: demo-corr-001' \
  -d '{"reference":"PRO-PLAN-2026-001","amountCents":4900}'
```

Forzar un pago rechazado:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer REEMPLAZAR_TOKEN' \
  -H 'x-correlation-id: demo-corr-reject' \
  -d '{"reference":"PRO-PLAN-REJECT","amountCents":4900}'
```

## Mapa de conceptos

| Concepto | Dónde estudiarlo |
| --- | --- |
| Módulos y encapsulación | `apps/api-gateway/src/app.module.ts`, `orders.module.ts` |
| Inyección de dependencias | constructores de services/controllers |
| Controllers y routing | `orders.controller.ts`, `auth.controller.ts` |
| Providers/services | `orders.service.ts`, `auth.service.ts` |
| DTO y validación | `orders/dto`, `auth/dto`, `ValidationPipe` en `main.ts` |
| DTOs de salida y mappers | `*/dto/*-response.dto.ts`, `*/mappers/*.ts` |
| Pipes | `ValidationPipe` |
| Guards | `JwtAuthGuard` |
| Strategies/Passport | `jwt.strategy.ts` |
| Decoradores propios | `CurrentUser` |
| Interceptors y RxJS | `LoggingInterceptor` |
| Exception filters | `HttpExceptionFilter` |
| Excepciones de dominio | `common/errors`, `*/errors` |
| Configuración | `ConfigModule`, `.env` |
| ORM mínimo del gateway | entidad `User` para auth/JWT |
| OpenAPI/Swagger | decoradores `Api*` y `main.ts` |
| Respuestas de error documentadas | `common/swagger/api-error-responses.decorator.ts` |
| Microservicios NestJS | `apps/orders-service`, `apps/payments-service`, `apps/notifications-service` |
| RPC con `send()` | `api-gateway/src/orders/orders.service.ts`, `orders-service/src/orders/orders.service.ts` |
| Eventos con `emit()` | `orders-service/src/orders/orders.publisher.ts` |
| Consumers con `@EventPattern()` | `notifications-service/src/notifications.controller.ts` |
| Handlers RPC con `@MessagePattern()` | `orders-service/src/orders/orders.controller.ts`, `payments-service/src/payments/payments.controller.ts` |
| Contratos compartidos | `libs/contracts/src` |
| Unit tests/mocks | `apps/**/**.spec.ts` |
| E2E tests | `apps/api-gateway/test/app.e2e-spec.ts` |

## Preguntas para practicar

### Node.js

1. ¿Qué diferencia existe entre concurrencia y paralelismo?
2. Explica el event loop, la call stack y las colas de microtasks/macrotasks.
3. ¿Por qué una operación CPU-intensiva bloquea una API Node.js?
4. ¿Cuándo usarías streams, worker threads o child processes?
5. ¿Qué diferencias hay entre CommonJS y ES Modules?
6. ¿Cómo se propagan y manejan errores con `async/await`?

### Express

1. ¿Qué es un middleware y por qué importa su orden?
2. ¿Cómo se diferencia un middleware de manejo de errores?
3. ¿Qué objetos abstraen `request`, `response` y `next`?
4. ¿Cómo protegerías una API contra CORS incorrecto, payloads enormes y abuso?
5. ¿Qué responsabilidad suele terminar repetida en Express sin arquitectura?

### NestJS

1. ¿Qué resuelve el contenedor de inyección de dependencias?
2. ¿Cuál es la diferencia entre middleware, guard, interceptor, pipe y filter?
3. ¿Por qué un provider debe pertenecer a un módulo y ser exportado/importado?
4. ¿Qué ocurre en el ciclo de una request en NestJS?
5. ¿Cuándo usarías scopes singleton, request o transient?
6. ¿Qué ventajas y riesgos tiene `synchronize: true` en TypeORM?
7. ¿Por qué el gateway no debería ser dueño de la lógica de órdenes?
8. ¿Qué probarías con unit tests y qué dejarías para E2E?

## Ejercicios progresivos

1. Añade roles `admin/user` y un `RolesGuard` en el gateway.
2. Mueve auth a un `identity-service` para comparar gateway liviano vs gateway con auth local.
3. Cambia SQLite por PostgreSQL y agrega migraciones por servicio.
4. Implementa refresh tokens revocables.
5. Agrega retries con backoff para el outbox dispatcher.
6. Agrega una dead letter queue para eventos que fallan.
7. Añade un endpoint de consulta que lea el estado de una orden desde `orders-service`.
8. Agrega tests E2E del flujo HTTP -> RMQ -> eventos.

## Ejemplo de microservicios

El repo ahora incluye un ejemplo estructural de comunicación entre servicios:

- `apps/api-gateway`: recibe HTTP, valida JWT y llama a `orders-service`
- `apps/orders-service`: dueño de órdenes, persiste outbox y coordina pagos
- `apps/payments-service`: responde una autorización de pago por RPC
- `apps/notifications-service`: consume eventos `order.created`, `payment.approved` y `payment.rejected`
- `libs/contracts`: comparte nombres de eventos y envelopes tipados

### Diagrama

```text
Cliente HTTP
  |
  v
API Gateway (Nest HTTP app)
  |
  | POST /api/orders
  | ClientProxy.send("orders.create")
  v
Orders Microservice (Nest RMQ app)
  |
  | 1. guarda order payment_pending
  | 2. guarda outbox order.created
  | 3. emit("order.created")
  | 4. ClientProxy.send("payments.authorize")
  v
Payments Microservice
  |
  | return approved/rejected
  v
Orders Microservice
  |
  | 5. actualiza order payment_approved/payment_rejected
  | 6. guarda outbox payment.approved/payment.rejected
  | 7. emit("payment.*")
  v
RabbitMQ
  |
  v
Notifications Microservice (Nest RMQ app)
  |
  | 1. consume eventos con @EventPattern()
  | 2. verifica processed_messages por messageId
  | 2. si es nuevo, genera notification_receipt
  | 3. marca processed_message
  v
Ack / Nack
```

### Qué muestra este ejemplo

- **API Gateway**: el cliente solo conoce HTTP; los servicios internos usan broker.
- **RPC con `send()`**: gateway pide crear orden y orders pide autorizar pago.
- **Eventos con `emit()`**: orders avisa hechos ya ocurridos.
- **Contracts compartidos**: el shape del mensaje no vive como string suelto.
- **Outbox pattern**: el evento se persiste antes de intentar publicarlo.
- **Idempotencia**: el consumer ignora mensajes ya procesados.
- **Correlation ID**: la request HTTP deja un identificador que viaja al mensaje.

### `send()` vs `emit()`

`send()` es request/response:

- espera una respuesta
- sirve para preguntas o comandos donde el caller necesita el resultado
- en este repo: `orders.create` y `payments.authorize`

`emit()` es fire-and-forget:

- publica un evento y no espera resultado de negocio
- sirve para notificar que algo ya ocurrió
- en este repo: `order.created`, `payment.approved`, `payment.rejected`

### Componentes NestJS de microservicios

- `Transport.RMQ`: transporte RabbitMQ usado por todos los microservicios.
- `ClientsModule.registerAsync()`: registra clientes RMQ inyectables.
- `ClientProxy`: abstracción para llamar `send()` o `emit()`.
- `@MessagePattern()`: handler de mensajes RPC.
- `@EventPattern()`: handler de eventos asíncronos.
- `RmqContext`: acceso al canal y mensaje original para `ack/nack`.
- `MessageEnvelope<T>`: wrapper compartido con `messageId`, `correlationId`, `eventName`, `version` y `payload`.

## Correlation ID / tracing

El gateway agrega o propaga `x-correlation-id` con un middleware. Ese valor:

- se guarda en `request.correlationId`
- se escribe en logs HTTP
- se persiste en `outbox_messages` dentro de `orders-service`
- viaja dentro del `MessageEnvelope`
- se reutiliza en logs del consumer

### Qué problema resuelve

Sin correlation id, seguir una operación distribuida es difícil:

- el cliente llama `POST /api/orders`
- después falla el publish a RabbitMQ
- o falla el RPC a pagos
- o falla el consumer

Con `correlationId`, podés buscar el mismo identificador en:

- logs del gateway
- logs de `orders-service`
- logs de `payments-service`
- tabla `outbox_messages` de órdenes
- logs del consumer
- tabla `processed_messages`

### Diferencia entre IDs

- `correlationId`: identifica toda la operación de negocio entre servicios
- `messageId`: identifica un mensaje puntual y sirve para deduplicación
- `requestId`: suele identificar solo una request HTTP concreta

## Outbox pattern

El problema clásico es este:

1. guardás la orden en la base
2. intentás publicar el evento
3. la publicación falla

Resultado: la orden existe, pero ningún microservicio se enteró.

### Cómo se modela acá

En `orders` se guardan dos cosas:

- `orders`
- `outbox_messages`

La idea es que el registro de outbox sea la fuente durable de “todavía debo publicar este evento”.

Estados modelados:

- `pending`
- `published`
- `failed`

El dispatcher:

- busca mensajes pendientes o fallidos
- publica `order.created`, `payment.approved` o `payment.rejected`
- si sale bien, marca `published`
- si falla, incrementa `attempts` y guarda `lastError`

### Qué evita

Evita perder eventos por fallas entre DB y broker. En una app real, el siguiente paso sería sacar el dispatcher a un worker o scheduler independiente.

## Idempotencia y eventos duplicados

En sistemas reales tenés que asumir que un mensaje puede llegar dos veces.

Eso puede pasar por:

- reintentos del broker
- caída del consumer antes del ack
- timeouts o reprocesos operativos

### Regla clave

El consumer no debe asumir “exactly once”. Debe ser idempotente.

### Cómo se modela acá

El `notifications-service` guarda `processed_messages` con `messageId` único.

Flujo:

1. llega `order.created`, `payment.approved` o `payment.rejected`
2. busca `messageId` en `processed_messages`
3. si ya existe, responde como duplicado y no reprocesa
4. si no existe, crea `notification_receipt`
5. registra `processed_message`
6. recién ahí hace `ack`

Eso evita procesar dos veces el mismo evento lógico.

### Qué harías en producción

- índice único por `messageId`
- transacción entre efecto de negocio y `processed_message`
- retries con backoff
- dead letter queue
- métricas de duplicados y fallos

## Decisiones deliberadas

- SQLite reduce dependencias para estudiar localmente.
- `synchronize: true` es cómodo para desarrollo, pero no debe usarse en
  producción; allí se usan migraciones.
- El password nunca se devuelve porque `passwordHash` usa `select: false`.
- Los controllers devuelven DTOs de salida mediante mappers explícitos para no
  exponer entidades TypeORM como contrato HTTP.
- El manejo de excepciones usa errores de dominio y un filtro global para
  mapearlos a un contrato HTTP uniforme, similar al rol de `@ControllerAdvice`
  en Spring Boot.
- El ejemplo de microservicios usa RabbitMQ real, pero mantiene SQLite para no
  mezclar el aprendizaje con administración de bases de datos.

## Comandos

```bash
docker compose up --build
npm run build
npm run start:dev
npm run start:orders:dev
npm run start:payments:dev
npm run start:notifications:dev
npm test
npm run test:e2e
npm run lint
```
