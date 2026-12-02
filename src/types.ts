export type Product = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  priceCents: number;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  customerName: string;
  status: OrderStatus;
  items: Array<{ productId: string; quantity: number }>;
  updatedAt: string;
};

export type ApiError = {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: Record<string, unknown>;
  };
};
