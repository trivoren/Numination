import { admin } from "./auth.ts";

export const PAYPAL_ME_URL = "https://paypal.me/KraqPro";

export type BillingPlan = {
  id: string;
  title: string;
  credits: number;
  priceUsd: string;
  priceLabel: string;
  priceCop: number;
  period: "monthly";
  bestValue?: boolean;
  tier: "PRO" | "ULTIMATE";
  tierDurationDays: number;
};

const BILLING_PLANS: readonly BillingPlan[] = [
  {
    id: "pro_monthly",
    title: "Numination Pro",
    credits: 30000,
    priceUsd: "9.43",
    priceLabel: "COP $30.000/mes · equivalente aproximado USD 9.43",
    priceCop: 30000,
    period: "monthly",
    tier: "PRO",
    tierDurationDays: 30,
  },
  {
    id: "ultimate_monthly",
    title: "Numination Ultimate",
    credits: 45000,
    priceUsd: "14.15",
    priceLabel: "COP $45.000/mes · equivalente aproximado USD 14.15",
    priceCop: 45000,
    period: "monthly",
    bestValue: true,
    tier: "ULTIMATE",
    tierDurationDays: 30,
  },
];

export function getBillingPlan(id?: string): BillingPlan | null {
  return BILLING_PLANS.find((plan) => plan.id === id) ?? null;
}

export function getPublicBillingPlans(): BillingPlan[] {
  return BILLING_PLANS.map((plan) => ({ ...plan }));
}

export function paypalCheckoutUrl(plan: BillingPlan): string {
  return `${PAYPAL_ME_URL}/${plan.priceUsd}`;
}

export async function createPendingRecharge(userId: string, packageId: string) {
  const plan = getBillingPlan(packageId);
  if (!plan) return null;

  const { data: user, error: userError } = await admin
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();
  if (userError || !user) throw new Error("Usuario no encontrado");

  let referenceCode: string;
  let attempts = 0;
  do {
    referenceCode = `NUM-${crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()}`;
    const { data: existing } = await admin
      .from("PendingRecharge")
      .select("id")
      .eq("referenceCode", referenceCode)
      .maybeSingle();
    if (!existing) break;
    attempts++;
  } while (attempts < 5);

  if (attempts >= 5) throw new Error("No se pudo generar un código de referencia único");

  const { data: recharge, error } = await admin
    .from("PendingRecharge")
    .insert({
      userId,
      packageId: plan.id,
      creditAmount: plan.credits,
      priceLabel: plan.priceLabel,
      planTier: plan.tier,
      tierDurationDays: plan.tierDurationDays,
      referenceCode,
      status: "PENDING",
    })
    .select()
    .single();
  if (error) throw error;
  return { plan, recharge };
}
