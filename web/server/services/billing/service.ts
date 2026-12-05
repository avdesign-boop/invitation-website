import { call } from "@/server/lib/call";
import { db } from "@/server/lib/db";
import { billingEnabled } from "@/server/lib/config";

export async function canCreateWedding(input: {
  businessId: string;
}): Promise<{ allowed: boolean; reason?: string }> {
  if (!billingEnabled()) {
    return { allowed: true };
  }
  const subscription = await db.subscription.findUnique({
    where: { businessId: input.businessId },
    include: { plan: true },
  });
  if (!subscription || subscription.status !== "ACTIVE" || !subscription.plan) {
    return { allowed: false, reason: "no active subscription" };
  }
  const { count } = await call("wedding.countByBusiness", { businessId: input.businessId });
  if (count >= subscription.plan.weddingLimit) {
    return { allowed: false, reason: "wedding limit reached" };
  }
  return { allowed: true };
}
