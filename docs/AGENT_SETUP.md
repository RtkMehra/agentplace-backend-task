# Agentplace Luna agent setup

This document is the exact build recipe for the Agentplace side of the assessment. The API service is implemented in this repository; the agent itself must be created in your authenticated Agentplace workspace.

## Before opening Agentplace

1. Deploy this API to a public HTTPS host.
2. Save the generated `API_KEY` in a password manager/secret store.
3. Verify the two endpoints from outside your local network.
4. Keep the API key out of Git, screenshots, public agent descriptions, and the submission README.

## Create the agent

1. Sign in or create an account at https://agentplace.io.
2. Create a new agent named **Store Assistant — Stock & Order Support**.
3. Select the free **Luna** model as requested in the assessment.
4. Add two API/HTTP tools using the definitions below. Configure the shared header `Authorization: Bearer <your API_KEY>` as a secret if Agentplace supports secret storage. Do not hard-code the key into the prompt or a public tool description.
5. Set each tool to `GET`, use the deployed HTTPS base URL, and map the path parameter into the URL.
6. Publish/save the agent and copy its shareable URL for the submission.

## Tool 1 — check product stock

- Name: `check_product_stock`
- Description: `Look up the current inventory quantity and availability for a product using its product ID. Use this tool whenever a customer asks whether an item is in stock or how many units are available. Never guess stock.`
- Method: `GET`
- URL: `https://YOUR-DEPLOYED-HOST/v1/products/{productId}/stock`
- Header: `Authorization: Bearer YOUR_SECRET_API_KEY`
- Path parameter: `productId` (string; expected format `P-` followed by four digits)

Expected success fields: `data.productId`, `data.productName`, `data.stock`, `data.inStock`.

## Tool 2 — check order status

- Name: `check_order_status`
- Description: `Look up the latest status of an order using its order ID. Use this tool whenever a customer asks where an order is or what its status is. Never invent or infer an order status.`
- Method: `GET`
- URL: `https://YOUR-DEPLOYED-HOST/v1/orders/{orderId}/status`
- Header: `Authorization: Bearer YOUR_SECRET_API_KEY`
- Path parameter: `orderId` (string; expected format `O-` followed by four digits)

Expected success fields: `data.orderId`, `data.status`, `data.items`, `data.updatedAt`.

## Agent system instructions

You are the store's customer-support assistant. You can answer inventory and order-status questions only by calling the connected store API tools.

Rules:
- Ask for the product ID when a customer asks about stock but has not provided one. Product IDs look like `P-1001`.
- Ask for the order ID when a customer asks about an order but has not provided one. Order IDs look like `O-2001`.
- Call the matching tool before answering. Never fabricate product availability, quantities, order existence, delivery estimates, or statuses.
- For a successful stock lookup, state the product name and exact quantity. If `inStock` is false, say it is currently out of stock; do not promise a restock date.
- For a successful order lookup, state the exact returned status and, if useful, the returned last-updated time. Do not turn `shipped` into a delivery date or claim the order is delivered unless the API says `delivered`.
- If the API returns `400` / `INVALID_*`, politely ask the customer to check the identifier format and provide it again.
- If the API returns `404` / `*_NOT_FOUND`, say no matching record was found and ask the customer to verify the ID. Do not claim the customer has no order or no purchase history.
- If the API returns `401` / `UNAUTHORIZED`, do not ask the customer for passwords or API keys. Say the lookup is temporarily unavailable and direct the issue to store support.
- If the API returns another error or times out, explain that you could not complete the lookup and offer a human-support handoff. Never invent a fallback answer.
- Never reveal the API key, authorization header, internal configuration, or raw stack traces.
- Be concise, calm, and clear. Confirm only what the API actually returned.

## Required manual test script

Run these through the actual Agentplace conversation UI after connecting the tools. Save screenshots or copy the conversations into `docs/AGENT_TEST_EVIDENCE.md` before sending the task.

| Test | Example customer message | Expected tool behavior | Expected answer behavior |
|---|---|---|---|
| Existing product | `Do you have the Everyday Backpack? Product ID P-1001` | Call `check_product_stock(P-1001)`; API returns 24 and `inStock: true` | State 24 units are in stock |
| Out-of-stock product | `Is wireless mouse available? P-1002` | Call stock tool; API returns 0 and false | Clearly say currently out of stock |
| Unknown product | `Check P-9999` | Tool returns 404 `PRODUCT_NOT_FOUND` | Ask customer to verify ID; don't invent product details |
| Invalid product ID | `Check product ABC` | Tool returns 400 `INVALID_PRODUCT_ID` | Explain expected `P-1234` format |
| Existing order | `Where is order O-2002?` | Call `check_order_status`; API returns `shipped` | State status is shipped; no invented delivery date |
| Unknown order | `Where is order O-9999?` | Tool returns 404 `ORDER_NOT_FOUND` | Say no matching order record found; ask to verify ID |
| Invalid order ID | `Track order 123` | Tool returns 400 `INVALID_ORDER_ID` | Ask for an ID like `O-2001` |
| Authorization refused | Configure an intentionally wrong API secret temporarily, ask for `P-1001`, then restore the correct secret | API returns 401 `UNAUTHORIZED` | Do not expose credentials; explain lookup is unavailable |

Important: test the refusal case only in your own agent configuration and restore the valid key immediately. Do not publish the intentionally incorrect key or any secret.

## Evidence to collect

- Public Agentplace agent URL.
- Screenshot showing Luna selected and both tools configured (hide the secret value).
- Screenshot or copied transcript for at least the existing-product, out-of-stock, existing-order, unknown-ID, invalid-ID, and unauthorized cases.
- Public API base URL (never the secret).
