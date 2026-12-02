import { randomUUID, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { orders, products } from "./data.js";
import type { ApiError } from "./types.js";

const PRODUCT_ID = /^P-\d{4}$/;
const ORDER_ID = /^O-\d{4}$/;

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  res.end(JSON.stringify(body));
}

function fail(res: ServerResponse, status: number, code: string, message: string, requestId: string, details?: Record<string, unknown>): void {
  const body: ApiError = { error: { code, message, requestId, ...(details ? { details } : {}) } };
  sendJson(res, status, body);
}

function requestPath(req: IncomingMessage): string {
  try {
    return new URL(req.url ?? "/", "http://localhost").pathname;
  } catch {
    return "";
  }
}

export type AppOptions = { apiKey: string };

export function createHandler({ apiKey }: AppOptions) {
  if (!apiKey || apiKey.length < 24) throw new Error("API_KEY must be at least 24 characters long.");

  return (req: IncomingMessage, res: ServerResponse): void => {
    const requestId = randomUUID();
    const path = requestPath(req);

    if (req.method === "GET" && path === "/health") {
      sendJson(res, 200, { data: { status: "ok", service: "agentplace-store-api" }, meta: { requestId } });
      return;
    }

    if (req.method !== "GET") {
      res.setHeader("allow", "GET");
      fail(res, 405, "METHOD_NOT_ALLOWED", "Only GET requests are supported.", requestId);
      return;
    }

    const authorization = req.headers.authorization;
    const suppliedKey = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!suppliedKey || !safeEqual(suppliedKey, apiKey)) {
      res.setHeader("www-authenticate", "Bearer");
      fail(res, 401, "UNAUTHORIZED", "A valid bearer token is required to access store data.", requestId);
      return;
    }

    const stockMatch = path.match(/^\/v1\/products\/([^/]+)\/stock$/);
    if (stockMatch) {
      let id = "";
      try {
        id = decodeURIComponent(stockMatch[1] ?? "");
      } catch {
        // Treat malformed percent-encoding as an invalid identifier, not a server error.
      }
      if (!PRODUCT_ID.test(id)) {
        fail(res, 400, "INVALID_PRODUCT_ID", "Product ID must use the format P- followed by four digits.", requestId, { field: "productId", received: id });
        return;
      }
      const product = products.find((item) => item.id === id);
      if (!product) {
        fail(res, 404, "PRODUCT_NOT_FOUND", `No product was found with ID ${id}.`, requestId, { productId: id });
        return;
      }
      sendJson(res, 200, {
        data: { productId: product.id, productName: product.name, sku: product.sku, stock: product.stock, inStock: product.stock > 0 },
        meta: { requestId }
      });
      return;
    }

    const orderMatch = path.match(/^\/v1\/orders\/([^/]+)\/status$/);
    if (orderMatch) {
      let id = "";
      try {
        id = decodeURIComponent(orderMatch[1] ?? "");
      } catch {
        // Treat malformed percent-encoding as an invalid identifier, not a server error.
      }
      if (!ORDER_ID.test(id)) {
        fail(res, 400, "INVALID_ORDER_ID", "Order ID must use the format O- followed by four digits.", requestId, { field: "orderId", received: id });
        return;
      }
      const order = orders.find((item) => item.id === id);
      if (!order) {
        fail(res, 404, "ORDER_NOT_FOUND", `No order was found with ID ${id}.`, requestId, { orderId: id });
        return;
      }
      sendJson(res, 200, {
        data: { orderId: order.id, status: order.status, items: order.items, updatedAt: order.updatedAt },
        meta: { requestId }
      });
      return;
    }

    fail(res, 404, "ROUTE_NOT_FOUND", "The requested endpoint does not exist.", requestId);
  };
}
