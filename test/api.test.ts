import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { createHandler } from "../src/app.js";

const API_KEY = "assessment-test-key-please-change-123456";
let server: Server;
let baseUrl: string;

before(async () => {
  server = createServer(createHandler({ apiKey: API_KEY }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function get(path: string, token?: string) {
  return fetch(`${baseUrl}${path}`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
}

 describe("Agentplace Store API", () => {
  it("exposes a public health check", async () => {
    const response = await get("/health");
    assert.equal(response.status, 200);
    assert.equal((await response.json() as any).data.status, "ok");
  });

  it("returns stock for an existing product", async () => {
    const response = await get("/v1/products/P-1001/stock", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 200);
    assert.equal(body.data.stock, 24);
    assert.equal(body.data.inStock, true);
    assert.ok(body.meta.requestId);
  });

  it("represents zero stock explicitly", async () => {
    const response = await get("/v1/products/P-1002/stock", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 200);
    assert.equal(body.data.stock, 0);
    assert.equal(body.data.inStock, false);
  });

  it("returns status for an existing order", async () => {
    const response = await get("/v1/orders/O-2002/status", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "shipped");
    assert.equal(body.data.orderId, "O-2002");
  });

  it("rejects malformed product IDs", async () => {
    const response = await get("/v1/products/not-an-id/stock", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_PRODUCT_ID");
  });

  it("rejects malformed percent-encoded product IDs without crashing", async () => {
    const response = await get("/v1/products/%E0%A4%A/stock", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_PRODUCT_ID");
  });

  it("returns not found for a well-formed unknown product", async () => {
    const response = await get("/v1/products/P-9999/stock", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 404);
    assert.equal(body.error.code, "PRODUCT_NOT_FOUND");
  });

  it("rejects malformed order IDs", async () => {
    const response = await get("/v1/orders/123/status", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_ORDER_ID");
  });

  it("rejects malformed percent-encoded order IDs without crashing", async () => {
    const response = await get("/v1/orders/%E0%A4%A/status", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 400);
    assert.equal(body.error.code, "INVALID_ORDER_ID");
  });

  it("returns not found for a well-formed unknown order", async () => {
    const response = await get("/v1/orders/O-9999/status", API_KEY);
    const body = await response.json() as any;
    assert.equal(response.status, 404);
    assert.equal(body.error.code, "ORDER_NOT_FOUND");
  });

  it("refuses requests without credentials", async () => {
    const response = await get("/v1/products/P-1001/stock");
    const body = await response.json() as any;
    assert.equal(response.status, 401);
    assert.equal(body.error.code, "UNAUTHORIZED");
  });

  it("refuses an incorrect credential", async () => {
    const response = await get("/v1/orders/O-2001/status", "wrong-token");
    const body = await response.json() as any;
    assert.equal(response.status, 401);
    assert.equal(body.error.code, "UNAUTHORIZED");
  });

  it("rejects unsupported HTTP methods", async () => {
    const response = await fetch(`${baseUrl}/v1/products/P-1001/stock`, { method: "POST", headers: { authorization: `Bearer ${API_KEY}` } });
    const body = await response.json() as any;
    assert.equal(response.status, 405);
    assert.equal(body.error.code, "METHOD_NOT_ALLOWED");
    assert.equal(response.headers.get("allow"), "GET");
  });
});
