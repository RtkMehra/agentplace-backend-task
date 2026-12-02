import type { Order, Product } from "./types.js";

// Deliberately deterministic fixtures: the assessment can be reproduced without a database.
export const products: Product[] = [
  { id: "P-1001", name: "Everyday Backpack", sku: "BAG-001", stock: 24, priceCents: 4999 },
  { id: "P-1002", name: "Wireless Mouse", sku: "ACC-002", stock: 0, priceCents: 2499 },
  { id: "P-1003", name: "Mechanical Keyboard", sku: "ACC-003", stock: 12, priceCents: 8999 },
  { id: "P-1004", name: "USB-C Hub", sku: "ACC-004", stock: 7, priceCents: 3999 },
  { id: "P-1005", name: "27-inch Monitor", sku: "DSP-005", stock: 5, priceCents: 22999 },
  { id: "P-1006", name: "Laptop Stand", sku: "DSK-006", stock: 31, priceCents: 3499 },
  { id: "P-1007", name: "Noise-Cancelling Headphones", sku: "AUD-007", stock: 9, priceCents: 12999 },
  { id: "P-1008", name: "Webcam", sku: "VID-008", stock: 3, priceCents: 6999 },
  { id: "P-1009", name: "Portable SSD 1TB", sku: "STR-009", stock: 18, priceCents: 10999 },
  { id: "P-1010", name: "Desk Lamp", sku: "DSK-010", stock: 14, priceCents: 2999 }
];

export const orders: Order[] = [
  { id: "O-2001", customerName: "Alex Morgan", status: "processing", items: [{ productId: "P-1001", quantity: 1 }], updatedAt: "2026-11-28T10:15:00.000Z" },
  { id: "O-2002", customerName: "Jamie Lee", status: "shipped", items: [{ productId: "P-1003", quantity: 1 }], updatedAt: "2026-11-29T08:30:00.000Z" },
  { id: "O-2003", customerName: "Taylor Smith", status: "delivered", items: [{ productId: "P-1004", quantity: 2 }], updatedAt: "2026-11-25T14:00:00.000Z" },
  { id: "O-2004", customerName: "Jordan Kim", status: "pending", items: [{ productId: "P-1005", quantity: 1 }], updatedAt: "2026-12-01T09:00:00.000Z" },
  { id: "O-2005", customerName: "Casey Brown", status: "cancelled", items: [{ productId: "P-1002", quantity: 1 }], updatedAt: "2026-11-20T11:45:00.000Z" },
  { id: "O-2006", customerName: "Riley Davis", status: "processing", items: [{ productId: "P-1006", quantity: 2 }], updatedAt: "2026-12-01T12:20:00.000Z" },
  { id: "O-2007", customerName: "Morgan Wilson", status: "shipped", items: [{ productId: "P-1007", quantity: 1 }], updatedAt: "2026-11-30T16:10:00.000Z" },
  { id: "O-2008", customerName: "Avery Garcia", status: "pending", items: [{ productId: "P-1008", quantity: 1 }], updatedAt: "2026-12-02T07:30:00.000Z" },
  { id: "O-2009", customerName: "Quinn Patel", status: "delivered", items: [{ productId: "P-1009", quantity: 1 }], updatedAt: "2026-11-22T13:05:00.000Z" },
  { id: "O-2010", customerName: "Drew Thompson", status: "processing", items: [{ productId: "P-1010", quantity: 2 }], updatedAt: "2026-12-01T17:40:00.000Z" }
];
