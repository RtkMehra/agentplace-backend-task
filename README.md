# Agentplace Store API

A small, secure, agent-friendly REST API built for the **Agentplace Backend Engineer** practical task.

It provides exactly the two read operations requested: product stock lookup and order status lookup. The implementation uses TypeScript, Node.js built-in HTTP/crypto modules, deterministic in-memory fixtures, bearer-token authentication, strict identifier validation, stable error responses, and automated integration tests.

## Assessment requirements covered

- 10 sample products and 10 sample orders.
- `GET /v1/products/{productId}/stock` — current stock and an explicit `inStock` boolean.
- `GET /v1/orders/{orderId}/status` — order status, line items, and last-updated timestamp.
- Bearer-token authorization on both data endpoints.
- Format validation before record lookup (`400` for malformed IDs; `404` for well-formed but unknown IDs).
- Clear, machine-readable error codes and customer-safe messages.
- Automated tests for successful lookups, zero stock, malformed and unknown IDs, missing/wrong credentials, unsupported methods, and health check.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
cp .env.example .env
# Set API_KEY to a private random value of at least 24 characters.
# Example: openssl rand -hex 32
npm run build
API_KEY='replace-with-a-private-random-secret-at-least-24-chars' npm start
```

The service listens on `http://localhost:3000` by default. Set `PORT` to change the port.

Health check (no authentication):

```bash
curl http://localhost:3000/health
```

Product stock:

```bash
curl http://localhost:3000/v1/products/P-1001/stock \
  -H 'Authorization: Bearer YOUR_API_KEY'
```

Order status:

```bash
curl http://localhost:3000/v1/orders/O-2002/status \
  -H 'Authorization: Bearer YOUR_API_KEY'
```

Run the automated suite:

```bash
npm test
```

## API contract

All data routes require `Authorization: Bearer <API_KEY>` and accept `GET` only.

| Method | Path | Success response |
|---|---|---|
| GET | `/health` | `200` service health |
| GET | `/v1/products/{productId}/stock` | `200` stock details |
| GET | `/v1/orders/{orderId}/status` | `200` order status |

### Product response

```json
{
  "data": {
    "productId": "P-1001",
    "productName": "Everyday Backpack",
    "sku": "BAG-001",
    "stock": 24,
    "inStock": true
  },
  "meta": { "requestId": "<unique-request-id>" }
}
```

### Order response

```json
{
  "data": {
    "orderId": "O-2002",
    "status": "shipped",
    "items": [{ "productId": "P-1003", "quantity": 1 }],
    "updatedAt": "2026-11-29T08:30:00.000Z"
  },
  "meta": { "requestId": "<unique-request-id>" }
}
```

### Error contract

Errors use the same envelope so an agent can branch on `error.code` instead of parsing prose:

```json
{
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "No product was found with ID P-9999.",
    "requestId": "<unique-request-id>",
    "details": { "productId": "P-9999" }
  }
}
```

| HTTP | Code | Meaning | Agent guidance |
|---:|---|---|---|
| 400 | `INVALID_PRODUCT_ID` / `INVALID_ORDER_ID` | Identifier does not match required format | Ask customer to re-check the ID; do not retry unchanged |
| 401 | `UNAUTHORIZED` | Missing or invalid API token | Do not expose credentials; report temporary access issue to operator |
| 404 | `PRODUCT_NOT_FOUND` / `ORDER_NOT_FOUND` | Valid-format ID has no matching record | Explain that no matching record was found; confirm the ID |
| 404 | `ROUTE_NOT_FOUND` | Unknown path | Treat as configuration/integration issue |
| 405 | `METHOD_NOT_ALLOWED` | Non-GET method | Use GET only |

`requestId` is returned on every response to make support and log correlation possible. Data responses are marked `Cache-Control: no-store`.

## Security and design notes

- Both business-data endpoints require a bearer token. The health check intentionally reveals only service liveness.
- The API key is read from the environment; no secret is committed to the repository.
- Token comparison uses Node's `timingSafeEqual` after checking equal byte length.
- IDs are validated before lookup to distinguish malformed input from a missing record.
- Error responses are structured and do not reveal internal implementation details.
- Customer names are intentionally not returned by the order endpoint; they are unnecessary for a status check and should not be disclosed to an agent.
- The fixtures are static and in-memory for a self-contained assessment. A production implementation would use a database/repository layer, tenant-scoped authorization, secret rotation, rate limiting, structured logs, and operational monitoring.

## Agentplace Luna agent setup

See [`docs/AGENT_SETUP.md`](docs/AGENT_SETUP.md) for the agent instructions, tool definitions, and manual test script. The API must be reachable over public HTTPS before connecting it to an Agentplace agent. Never paste the API key into public documentation or commit it to Git.

## Deployment

A `Dockerfile` and `render.yaml` are included as deployment starting points. Configure `API_KEY` as a secret environment variable in the hosting provider. After deployment, verify `/health` and both authenticated endpoints using the commands in [`docs/DEPLOYMENT_AND_SUBMISSION.md`](docs/DEPLOYMENT_AND_SUBMISSION.md).

## Test results

The included integration suite currently contains 13 tests. See [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md) for the exact cases and observed local run.
