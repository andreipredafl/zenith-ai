import type { Offer, Subscription } from "./api";

export function price(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function offerLabel(offer: Offer) {
  if (offer.type === "pause") return `Pause for ${offer.pause_days} days`;
  if (offer.type === "downgrade") return `Switch to ${offer.plan} for ${price(offer.plan_price_cents ?? 0)}`;
  return `Get ${offer.discount_percent}% off`;
}

export function acceptedMessage(offer: Offer) {
  if (offer.type === "pause") return `Your subscription is paused for ${offer.pause_days} days`;
  if (offer.type === "downgrade") return `You are now on the ${offer.plan} plan`;
  return `You now have ${offer.discount_percent}% off`;
}

export function statusLabel(subscription: Subscription) {
  if (subscription.status === "canceled") return "Canceled";
  if (subscription.status === "active") return "Active";
  if (!subscription.paused_until) return "Paused";
  const until = new Date(subscription.paused_until).toLocaleDateString("en-US", { dateStyle: "medium" });
  return `Paused until ${until}`;
}
