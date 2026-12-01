export type Subscription = {
  status: string;
  price_cents: number;
  discount_percent: number | null;
};

export type Offer = {
  id: string;
  type: string;
  pause_days: number | null;
  plan_id: string | null;
  plan: string | null;
  plan_price_cents: number | null;
  discount_percent: number | null;
};

export function eligibleOffers(subscription: Subscription, offers: Offer[]): Offer[] {
  if (subscription.status === "canceled") return [];

  return offers.filter((offer) => {
    if (offer.type === "pause") return subscription.status === "active";
    if (offer.type === "downgrade") return offer.plan_price_cents !== null && offer.plan_price_cents < subscription.price_cents;
    if (offer.type === "discount") return subscription.discount_percent === null;
    return false;
  });
}
