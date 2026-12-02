# Automated test results

Local integration run: 2 December 2026

Command:

```bash
tsc -p tsconfig.json
node --test dist/test/*.test.js
```

Result: **13 passed, 0 failed**.

| # | Scenario | Expected | Observed |
|---:|---|---|---|
| 1 | Public health check | 200, status `ok` | PASS |
| 2 | Existing product `P-1001` | 200, stock 24, `inStock: true` | PASS |
| 3 | Existing product `P-1002` with zero stock | 200, stock 0, `inStock: false` | PASS |
| 4 | Existing order `O-2002` | 200, status `shipped` | PASS |
| 5 | Malformed product ID | 400, `INVALID_PRODUCT_ID` | PASS |
| 6 | Malformed percent-encoded product ID | 400, `INVALID_PRODUCT_ID` without process error | PASS |
| 7 | Well-formed unknown product `P-9999` | 404, `PRODUCT_NOT_FOUND` | PASS |
| 8 | Malformed order ID | 400, `INVALID_ORDER_ID` | PASS |
| 9 | Malformed percent-encoded order ID | 400, `INVALID_ORDER_ID` without process error | PASS |
| 10 | Well-formed unknown order `O-9999` | 404, `ORDER_NOT_FOUND` | PASS |
| 11 | Missing bearer token | 401, `UNAUTHORIZED` | PASS |
| 12 | Incorrect bearer token | 401, `UNAUTHORIZED` | PASS |
| 13 | Unsupported POST method | 405, `METHOD_NOT_ALLOWED`, `Allow: GET` | PASS |

These are automated local API tests. The Agentplace Luna tool-calling tests are not marked as passed until they have been run in the live Agentplace workspace and evidence has been added to `AGENT_TEST_EVIDENCE.md`.
