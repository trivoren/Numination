import { admin } from "./auth.ts";
import { getBillingPlan, getPublicBillingPlans } from "./billing.ts";
import { error, json } from "./http.ts";

type Provider = "paypal" | "airtm";
type Payment = {
  id: string;
  user_id: string;
  provider: Provider;
  provider_order_id: string | null;
  provider_transaction_id: string | null;
  package_id: string | null;
  amount: number | string;
  currency: string;
  status: string;
  credits_granted: number;
};

type RateLimit = (req: Request, userId?: string) => Promise<Response | null>;
type ReadJson = (req: Request) => Promise<Record<string, any>>;

const paypalReady = () =>
  Boolean(Deno.env.get("PAYPAL_CLIENT_ID")?.trim() &&
          Deno.env.get("PAYPAL_CLIENT_SECRET")?.trim());
const airtmReady = () =>
  Boolean(Deno.env.get("AIRTM_API_KEY")?.trim() &&
          Deno.env.get("AIRTM_API_SECRET")?.trim());

function paypalHost(): string {
  const env = (Deno.env.get("PAYPAL_ENV") ?? "sandbox").trim().toLowerCase();
  return env === "live" || env === "production"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}
function airtmHost(): string {
  const env = (Deno.env.get("AIRTM_ENV") ?? "sandbox").trim().toLowerCase();
  return env === "live" || env === "production"
    ? "https://payments.air-pay.io"
    : "https://payments.static-stg.tests.airtm.org";
}
function apiBase(): string {
  const root = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(root)) throw new Error("PAYMENT_URL_INVALID");
  return root + "/functions/v1/api";
}
function appBaseUrl(): string {
  const configured = (Deno.env.get("NUMINATION_APP_URL") ?? "https://www.numination.app").trim();
  const url = new URL(configured);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error("PAYMENT_APP_URL_INVALID");
  }
  return url.origin;
}
function returnUrl(provider: Provider, status: string, paymentId: string): string {
  const url = new URL("/chat", appBaseUrl());
  url.searchParams.set("payment", provider);
  url.searchParams.set("status", status);
  url.searchParams.set("paymentId", paymentId);
  return url.toString();
}
async function fetchTimed(url: string, init: RequestInit, timeoutMs = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
async function readResponse(response: Response): Promise<Record<string, any>> {
  const raw = await response.text();
  if (!raw) return {};
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, any>
      : {};
  } catch {
    return {};
  }
}
const statusUpper = (value: unknown) => String(value ?? "").trim().toUpperCase();
const centsEqual = (a: unknown, b: unknown) => {
  const x = Number(a);
  const y = Number(b);
  return Number.isFinite(x) && Number.isFinite(y) &&
    Math.round(x * 100) === Math.round(y * 100);
};

async function paypalToken(): Promise<string> {
  if (!paypalReady()) throw new Error("PAYPAL_NOT_CONFIGURED");
  const client = Deno.env.get("PAYPAL_CLIENT_ID")!.trim();
  const secret = Deno.env.get("PAYPAL_CLIENT_SECRET")!.trim();
  const response = await fetchTimed(paypalHost() + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(client + ":" + secret),
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
  });
  const data = await readResponse(response);
  if (!response.ok || typeof data.access_token !== "string") {
    throw new Error("PAYPAL_AUTH_FAILED");
  }
  return data.access_token;
}
async function paypalRequest(
  path: string,
  method = "GET",
  body?: Record<string, unknown>,
  requestId?: string,
): Promise<{ response: Response; data: Record<string, any> }> {
  const token = await paypalToken();
  const headers: Record<string, string> = {
    Authorization: "Bearer " + token,
    Accept: "application/json",
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (requestId) headers["PayPal-Request-Id"] = requestId;
  const response = await fetchTimed(paypalHost() + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: await readResponse(response) };
}

async function airtmRequest(
  path: string,
  method = "GET",
  body?: Record<string, unknown>,
): Promise<{ response: Response; data: Record<string, any> }> {
  if (!airtmReady()) throw new Error("AIRTM_NOT_CONFIGURED");
  const apiKey = Deno.env.get("AIRTM_API_KEY")!.trim();
  const apiSecret = Deno.env.get("AIRTM_API_SECRET")!.trim();
  const headers: Record<string, string> = {
    Authorization: "Basic " + btoa(apiKey + ":" + apiSecret),
    Accept: "application/json",
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetchTimed(airtmHost() + path, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { response, data: await readResponse(response) };
}

async function createPayment(userId: string, provider: Provider, packageId: string) {
  const plan = getBillingPlan(packageId);
  if (!plan) return null;
  const id = crypto.randomUUID();
  const { data, error: dbError } = await admin.from("payments").insert({
    id,
    user_id: userId,
    paypal_order_id: null,
    provider,
    provider_order_id: null,
    provider_transaction_id: null,
    package_id: plan.id,
    amount: Number(plan.priceUsd),
    currency: "USD",
    status: "PENDING",
    credits_granted: 0,
  }).select("*").single();
  if (dbError || !data) {
    console.error("[PAYMENTS] Could not create payment record.");
    throw new Error("PAYMENT_CREATE_FAILED");
  }
  return { payment: data as Payment, plan };
}
async function updatePayment(id: string, updates: Record<string, unknown>): Promise<void> {
  const { error: dbError } = await admin.from("payments")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (dbError) {
    console.error("[PAYMENTS] Could not update payment record.");
    throw new Error("PAYMENT_UPDATE_FAILED");
  }
}
async function getPayment(id: string, userId: string, provider?: Provider): Promise<Payment | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = provider
    ? await admin.from("payments").select("*").eq("id", id).eq("user_id", userId).eq("provider", provider).maybeSingle()
    : await admin.from("payments").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
  if (result.error) throw new Error("PAYMENT_LOOKUP_FAILED");
  return result.data as Payment | null;
}
async function getPaymentById(id: string, provider: Provider): Promise<Payment | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error: dbError } = await admin.from("payments")
    .select("*").eq("id", id).eq("provider", provider).maybeSingle();
  if (dbError) throw new Error("PAYMENT_LOOKUP_FAILED");
  return data as Payment | null;
}
async function fulfill(provider: Provider, orderId: string, eventId: string | null) {
  const { data, error: rpcError } = await admin.rpc("fulfill_verified_payment", {
    p_provider: provider,
    p_provider_order_id: orderId,
    p_event_id: eventId,
  });
  if (rpcError) {
    console.error("[PAYMENTS] Atomic fulfillment failed.");
    throw new Error("PAYMENT_FULFILLMENT_FAILED");
  }
  if (!data || data.ok !== true) throw new Error(String(data?.reason ?? "PAYMENT_NOT_FULFILLED"));
  return data as Record<string, any>;
}

function isVerifiedPayPalOrder(order: Record<string, any>, orderId: string, payment: Payment): boolean {
  if (String(order.id ?? "") !== orderId || statusUpper(order.status) !== "COMPLETED") return false;
  const units = Array.isArray(order.purchase_units) ? order.purchase_units : [];
  const unit = units.find((u: any) =>
    String(u?.custom_id ?? "") === payment.id ||
    String(u?.invoice_id ?? "") === payment.id ||
    String(u?.reference_id ?? "") === payment.id
  );
  if (!unit) return false;
  const captures = Array.isArray(unit.payments?.captures)
    ? unit.payments.captures.filter((c: any) => statusUpper(c.status) === "COMPLETED")
    : [];
  if (!captures.length) return false;
  const currency = String(captures[0]?.amount?.currency_code ?? unit.amount?.currency_code ?? "");
  const total = captures.reduce((sum: number, c: any) => sum + Number(c?.amount?.value ?? 0), 0);
  return currency === "USD" && currency === payment.currency && centsEqual(total, payment.amount);
}
async function inspectPayPal(payment: Payment, eventId: string | null = null) {
  if (!paypalReady() || !payment.provider_order_id) return null;
  const orderId = payment.provider_order_id;
  const { response, data } = await paypalRequest("/v2/checkout/orders/" + encodeURIComponent(orderId));
  if (!response.ok) return null;
  const providerStatus = statusUpper(data.status);
  if (providerStatus === "VOIDED" || providerStatus === "CANCELLED") {
    await updatePayment(payment.id, { status: "CANCELLED" });
    return null;
  }
  if (!isVerifiedPayPalOrder(data, orderId, payment)) return null;
  return await fulfill("paypal", orderId, eventId);
}
async function inspectAirtm(payment: Payment, operationId?: string, eventId: string | null = null) {
  if (!airtmReady() || !payment.provider_order_id) return null;
  const candidates = [...new Set([
    operationId,
    payment.provider_transaction_id ?? undefined,
    payment.provider_order_id,
  ].map(v => String(v ?? "").trim()).filter(Boolean))];
  for (const candidate of candidates) {
    let response: Response;
    let data: Record<string, any>;
    try {
      ({ response, data } = await airtmRequest("/operations/" + encodeURIComponent(candidate)));
    } catch {
      continue;
    }
    if (!response.ok) continue;
    const operation = data.operation && typeof data.operation === "object" ? data.operation
      : data.data && typeof data.data === "object" ? data.data : data;
    if (String(operation.code ?? "") !== payment.id ||
        !centsEqual(operation.amount, payment.amount) ||
        String(operation.operation_type ?? "").toLowerCase() !== "purchase") {
      continue;
    }
    const status = String(operation.status ?? "").trim().toLowerCase();
    if (status === "confirmed") {
        if (operation.airtm_operation_id && !payment.provider_transaction_id) {
        await updatePayment(payment.id, { provider_transaction_id: String(operation.airtm_operation_id) });
      }
      return await fulfill("airtm", payment.provider_order_id, eventId);
    }
    if (status === "canceled" || status === "failed") {
      await updatePayment(payment.id, { status: status === "canceled" ? "CANCELLED" : "FAILED" });
    }
    if (operation.airtm_operation_id && !payment.provider_transaction_id) {
      await updatePayment(payment.id, { provider_transaction_id: String(operation.airtm_operation_id) });
    }
    return null;
  }
  return null;
}

async function createPayPalOrder(userId: string, packageId: string): Promise<Response> {
  if (!paypalReady()) return error("PayPal Checkout aún no está configurado en el servidor.", 503);
  const created = await createPayment(userId, "paypal", packageId);
  if (!created) return error("Paquete no disponible.", 400);
  const { payment, plan } = created;
  const orderPayload = {
    intent: "CAPTURE",
    purchase_units: [{
      reference_id: payment.id,
      custom_id: payment.id,
      invoice_id: payment.id,
      description: ("Numination " + plan.title).slice(0, 120),
      amount: { currency_code: "USD", value: Number(plan.priceUsd).toFixed(2) },
    }],
    payment_source: {
      paypal: {
        experience_context: {
          brand_name: "Numination",
          landing_page: "LOGIN",
          payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
          shipping_preference: "NO_SHIPPING",
          user_action: "PAY_NOW",
          return_url: returnUrl("paypal", "approved", payment.id),
          cancel_url: returnUrl("paypal", "cancelled", payment.id),
        },
      },
    },
  };
  try {
    const { response, data } = await paypalRequest("/v2/checkout/orders", "POST", orderPayload, payment.id);
    const orderId = String(data.id ?? "").trim();
    const approval = (Array.isArray(data.links) ? data.links : []).find((link: any) =>
      ["approve", "payer-action"].includes(String(link?.rel)) &&
      typeof link.href === "string" && link.href.startsWith("https://")
    )?.href;
    if (!response.ok || !orderId || typeof approval !== "string") {
      await updatePayment(payment.id, { status: "FAILED" });
      console.error("[PAYMENTS] PayPal did not create a valid order.");
      return error("PayPal no pudo crear la orden. Inténtalo de nuevo.", 502);
    }
    const approvalUri = new URL(approval);
    if (!(approvalUri.hostname === "paypal.com" || approvalUri.hostname.endsWith(".paypal.com"))) {
      await updatePayment(payment.id, { status: "FAILED" });
      return error("PayPal devolvió un enlace no válido.", 502);
    }
    await updatePayment(payment.id, { paypal_order_id: orderId, provider_order_id: orderId });
    return json({
      paymentId: payment.id, provider: "paypal", providerOrderId: orderId,
      approvalUrl: approvalUri.toString(), packageId: plan.id,
      credits: plan.credits, amount: Number(plan.priceUsd).toFixed(2),
      currency: "USD", status: "PENDING",
    }, 201);
  } catch {
    try { await updatePayment(payment.id, { status: "FAILED" }); } catch { /* Preserve original failure. */ }
    console.error("[PAYMENTS] PayPal order setup failed.");
    return error("No se pudo iniciar el pago de PayPal. Inténtalo de nuevo.", 502);
  }
}
async function capturePayPalOrder(userId: string, paymentId: string): Promise<Response> {
  if (!paypalReady()) return error("PayPal Checkout aún no está configurado en el servidor.", 503);
  const payment = await getPayment(paymentId, userId, "paypal");
  if (!payment) return error("No encontramos esa compra.", 404);
  if (payment.status === "COMPLETED") {
    return json({ paymentId, status: payment.status, creditsGranted: payment.credits_granted, alreadyCompleted: true });
  }
  if (!payment.provider_order_id) return error("La orden de PayPal todavía no está lista.", 409);
  try {
    await paypalRequest(
      "/v2/checkout/orders/" + encodeURIComponent(payment.provider_order_id) + "/capture",
      "POST", {}, payment.id + "-capture",
    );
    const result = await inspectPayPal(payment);
    if (!result) {
      const { data: latest, error: statusError } = await admin.from("payments")
        .select("status,credits_granted").eq("id", payment.id).single();
      if (statusError || !latest) throw new Error("PAYMENT_STATUS_READ_FAILED");
      const pending = String(latest.status) === "PENDING";
      return json({
        paymentId,
        status: latest.status,
        creditsGranted: latest.credits_granted,
        message: pending ? "PayPal todavía no confirma el pago." : "La orden terminó sin completar el pago.",
      }, pending ? 202 : 200);
    }
    const { data, error: readError } = await admin.from("payments")
      .select("status,credits_granted").eq("id", payment.id).single();
    if (readError || !data) throw new Error("PAYMENT_STATUS_READ_FAILED");
    return json({
      paymentId, status: data.status, creditsGranted: data.credits_granted,
      alreadyCompleted: result.duplicate === true,
    });
  } catch {
    console.error("[PAYMENTS] PayPal capture could not be verified.");
    return error("No se pudo confirmar el pago todavía. Compruébalo de nuevo.", 502);
  }
}
async function createAirtmPurchase(userId: string, packageId: string): Promise<Response> {
  if (!airtmReady()) return error("Airtm aún no está configurado en el servidor.", 503);
  const created = await createPayment(userId, "airtm", packageId);
  if (!created) return error("Paquete no disponible.", 400);
  const { payment, plan } = created;
  const amount = Number(plan.priceUsd);
  const base = apiBase();
  const purchasePayload = {
    code: payment.id,
    description: ("Numination " + plan.title).slice(0, 120),
    amount,
    items: [{ description: plan.title.slice(0, 100), amount, quantity: 1 }],
    cancel_uri: returnUrl("airtm", "cancelled", payment.id),
    confirmation_uri: returnUrl("airtm", "returned", payment.id),
    callback_uri: base + "/payments/airtm/webhook",
    failure_uri: base + "/payments/airtm/webhook",
  };
  try {
    const { response, data } = await airtmRequest("/purchases", "POST", purchasePayload);
    const purchaseId = String(data.id ?? "").trim();
    const checkoutUrl = purchaseId ? airtmHost() + "/checkout/" + encodeURIComponent(purchaseId) : "";
    if (!response.ok || !purchaseId ||
        (data.code !== undefined && String(data.code) !== payment.id) ||
        (data.amount !== undefined && !centsEqual(data.amount, amount)) ||
        statusUpper(data.status) !== "CREATED") {
      await updatePayment(payment.id, { status: "FAILED" });
      console.error("[PAYMENTS] Airtm did not create a valid purchase.");
      return error("Airtm no pudo crear la compra. Inténtalo de nuevo.", 502);
    }
    await updatePayment(payment.id, {
      provider_order_id: purchaseId,
      provider_transaction_id: data.airtm_operation_id ? String(data.airtm_operation_id) : null,
    });
    return json({
      paymentId: payment.id, provider: "airtm", providerOrderId: purchaseId,
      approvalUrl: checkoutUrl, packageId: plan.id, credits: plan.credits,
      amount: amount.toFixed(2), currency: "USD", status: "PENDING",
    }, 201);
  } catch {
    try { await updatePayment(payment.id, { status: "FAILED" }); } catch { /* Preserve original failure. */ }
    console.error("[PAYMENTS] Airtm purchase creation failed.");
    return error("No se pudo iniciar la compra de Airtm. Inténtalo de nuevo.", 502);
  }
}

async function verifyPayPalWebhook(req: Request, event: Record<string, any>): Promise<boolean> {
  const webhookId = Deno.env.get("PAYPAL_WEBHOOK_ID")?.trim();
  if (!webhookId || !paypalReady()) throw new Error("PAYPAL_WEBHOOK_NOT_CONFIGURED");
  const names = [
    ["paypal-transmission-id", "transmission_id"],
    ["paypal-transmission-time", "transmission_time"],
    ["paypal-transmission-sig", "transmission_sig"],
    ["paypal-cert-url", "cert_url"],
    ["paypal-auth-algo", "auth_algo"],
  ] as const;
  const body: Record<string, unknown> = { webhook_id: webhookId, webhook_event: event };
  for (const [header, key] of names) {
    const value = req.headers.get(header);
    if (!value) return false;
    body[key] = value;
  }
  const { response, data } = await paypalRequest("/v1/notifications/verify-webhook-signature", "POST", body);
  return response.ok && statusUpper(data.verification_status) === "SUCCESS";
}
async function paypalWebhook(req: Request): Promise<Response> {
  if (!paypalReady() || !Deno.env.get("PAYPAL_WEBHOOK_ID")?.trim()) {
    return error("PayPal webhooks aún no están configurados.", 503);
  }
  let event: Record<string, any>;
  try {
    const raw = await req.text();
    if (raw.length > 1024 * 1024) return error("Webhook demasiado grande.", 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return error("Webhook inválido.", 400);
    event = parsed as Record<string, any>;
  } catch {
    return error("Webhook inválido.", 400);
  }
  try {
    if (!await verifyPayPalWebhook(req, event)) return error("Firma de webhook no válida.", 401);
    if (String(event.event_type ?? "") !== "PAYMENT.CAPTURE.COMPLETED") {
      return json({ received: true, ignored: true });
    }
    const eventId = String(event.id ?? "");
    const capture = event.resource ?? {};
    const orderId = String(capture.supplementary_data?.related_ids?.order_id ?? "");
    if (!eventId || !orderId) return json({ received: true, ignored: true });
    const { response, data: order } = await paypalRequest("/v2/checkout/orders/" + encodeURIComponent(orderId));
    if (!response.ok) return error("No se pudo verificar la orden de PayPal.", 502);
    const units = Array.isArray(order.purchase_units) ? order.purchase_units : [];
    const unit = units.find((u: any) => String(u?.custom_id ?? u?.invoice_id ?? "") !== "");
    if (!unit) return json({ received: true, ignored: true });
    const paymentId = String(unit.custom_id || unit.invoice_id || "");
    const payment = await getPaymentById(paymentId, "paypal");
    if (!payment) return json({ received: true, ignored: true });
    if (payment.provider_order_id && payment.provider_order_id !== orderId) {
      return json({ received: true, ignored: true });
    }
    if (!isVerifiedPayPalOrder(order, orderId, payment)) {
      return error("El importe o el estado del pago no coincide con la compra.", 409);
    }
    if (!payment.provider_order_id) {
      await updatePayment(payment.id, { provider_order_id: orderId, paypal_order_id: orderId });
    }
    const result = await fulfill("paypal", orderId, eventId);
    return json({ received: true, fulfilled: result.duplicate !== true });
  } catch (cause) {
    if (cause instanceof Error && cause.message === "PAYPAL_WEBHOOK_NOT_CONFIGURED") {
      return error("PayPal webhooks aún no están configurados.", 503);
    }
    console.error("[PAYMENTS] PayPal webhook processing failed.");
    return error("No se pudo procesar la notificación de PayPal.", 502);
  }
}
async function airtmWebhook(req: Request): Promise<Response> {
  if (!airtmReady()) return error("Airtm callbacks aún no están configurados.", 503);
  let payload: Record<string, any>;
  try {
    const raw = await req.text();
    if (raw.length > 1024 * 1024) return error("Callback demasiado grande.", 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return error("Callback inválido.", 400);
    payload = parsed as Record<string, any>;
  } catch {
    return error("Callback inválido.", 400);
  }
  const paymentId = String(payload.code ?? "").trim();
  const purchaseId = String(payload.id ?? "").trim();
  if (!paymentId || !purchaseId) return json({ received: true, ignored: true });
  try {
    const payment = await getPaymentById(paymentId, "airtm");
    if (!payment) return json({ received: true, ignored: true });
    if (payment.provider_order_id && payment.provider_order_id !== purchaseId) {
      return json({ received: true, ignored: true });
    }
    const status = String(payload.status ?? "").trim().toLowerCase();
    const eventId = [purchaseId, status || "status", String(payload.updated_at ?? "")].join(":");
    const result = await inspectAirtm(
      payment,
      String(payload.airtm_operation_id ?? ""),
      eventId,
    );
    return json({ received: true, fulfilled: result?.duplicate !== true && result != null });
  } catch {
    console.error("[PAYMENTS] Airtm callback could not be verified.");
    return error("No se pudo verificar la notificación de Airtm.", 502);
  }
}

export async function handlePaymentWebhook(req: Request, path: string): Promise<Response> {
  if (req.method !== "POST") return error("Método no permitido.", 405);
  if (path === "/payments/paypal/webhook") return await paypalWebhook(req);
  if (path === "/payments/airtm/webhook") return await airtmWebhook(req);
  return error("Ruta de pagos no encontrada.", 404);
}
export function paymentReturnPage(): Response {
  const html = "<!doctype html><html lang='es'><meta charset='utf-8'>" +
    "<meta name='viewport' content='width=device-width,initial-scale=1'>" +
    "<meta name='referrer' content='no-referrer'><title>Numination · Pago</title>" +
    "<body style='margin:0;background:#090d12;color:#ecf1f8;font:16px system-ui;display:grid;place-items:center;min-height:100vh'>" +
    "<main style='width:min(500px,calc(100% - 40px));padding:28px;border:1px solid #27313f;border-radius:22px;background:#101720'>" +
    "<p style='color:#8aa7ff;letter-spacing:.1em;font-size:12px'>NUMINATION · PAGOS</p>" +
    "<h1>Vuelve a Numination</h1>" +
    "<p style='color:#aab6c6;line-height:1.6'>La redirección por sí sola no confirma una compra. Numination debe comprobar el estado directamente con PayPal antes de acreditar créditos.</p>" +
    "<a href='https://www.numination.app/chat?view=plans' style='display:inline-block;margin-top:16px;color:#a9c2ff'>Volver a Numination</a>" +
    "</main></body></html>";
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}

export async function handlePayments(
  req: Request,
  userId: string,
  path: string,
  rateLimit: RateLimit,
  readJson: ReadJson,
): Promise<Response | null> {
  if (!path.startsWith("/payments")) return null;
  if (path === "/payments/paypal/webhook" || path === "/payments/airtm/webhook" || path === "/payments/return") {
    return null;
  }
  const limited = await rateLimit(req, userId);
  if (limited) return limited;

  if (path === "/payments/plans" && req.method === "GET") {
    return json({
      plans: getPublicBillingPlans(),
      currency: "USD",
      displayCurrency: "COP",
      conversionNote: "PayPal procesa USD; el precio COP mostrado es una referencia con equivalente USD fijo, no una conversión en tiempo real. Nequi no está habilitado en este checkout.",
      methods: { paypal: paypalReady(), nequi: false, airtm: false },
    });
  }
  if (path === "/payments/history" && req.method === "GET") {
    const rawLimit = Number(new URL(req.url).searchParams.get("limit") ?? "20");
    const limit = Number.isInteger(rawLimit) ? Math.min(50, Math.max(1, rawLimit)) : 20;
    const { data, error: historyError } = await admin.from("payments")
      .select("id,provider,package_id,amount,currency,status,credits_granted,created_at,completed_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (historyError) return error("No se pudo cargar el historial de pagos.", 502);
    return json({ payments: data ?? [] });
  }
  if (path === "/payments/paypal/create-order" && req.method === "POST") {
    const body = await readJson(req);
    if (typeof body.packageId !== "string" || !body.packageId.trim() || body.packageId.length > 50) {
      return error("Selecciona un paquete válido.", 400);
    }
    return await createPayPalOrder(userId, body.packageId.trim());
  }
  if (path === "/payments/paypal/capture-order" && req.method === "POST") {
    const body = await readJson(req);
    if (typeof body.paymentId !== "string" || body.paymentId.length > 50) {
      return error("Falta el identificador de la compra.", 400);
    }
    return await capturePayPalOrder(userId, body.paymentId.trim());
  }
  if (path === "/payments/airtm/create-purchase" && req.method === "POST") {
    return error("Airtm y Nequi no están habilitados en este checkout. Usa PayPal cuando el servidor lo tenga configurado.", 410);
  }
  if (path === "/payments/status" && req.method === "GET") {
    const paymentId = new URL(req.url).searchParams.get("paymentId")?.trim() ?? "";
    const payment = await getPayment(paymentId, userId);
    if (!payment) return error("No encontramos esa compra.", 404);
    if (payment.status === "PENDING" && payment.provider === "paypal") {
      try {
        await inspectPayPal(payment);
      } catch {
        // Never grant credits when provider verification fails.
      }
    }
    const { data, error: dbError } = await admin.from("payments")
      .select("id,provider,package_id,amount,currency,status,credits_granted,created_at,completed_at")
      .eq("id", payment.id).eq("user_id", userId).single();
    if (dbError || !data) return error("No pudimos consultar el estado de la compra.", 502);
    return json({ payment: data });
  }
  return error("Ruta de pagos no encontrada.", 404);
}
