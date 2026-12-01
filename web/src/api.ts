export type Subscription = {
  id: string;
  plan: string;
  price_cents: number;
  status: "active" | "paused" | "canceled";
  paused_until: string | null;
  discount_percent: number | null;
};

export type Offer = {
  id: string;
  type: "pause" | "downgrade" | "discount";
  pause_days: number | null;
  plan: string | null;
  plan_price_cents: number | null;
  discount_percent: number | null;
};

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/v1${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function getSubscription(): Promise<Subscription> {
  const { subscriptions } = await request<{ subscriptions: Subscription[] }>("/subscriptions");
  const subscription = subscriptions[0];
  if (!subscription) {
    throw new Error("No subscription found");
  }
  return subscription;
}

export async function startCancellation(subscriptionId: string): Promise<string> {
  const { cancellation } = await request<{ cancellation: { id: string } }>("/cancellations", "POST", {
    subscription_id: subscriptionId,
  });
  return cancellation.id;
}

export async function getOffers(cancellationId: string): Promise<Offer[]> {
  const { offers } = await request<{ offers: Offer[] }>(`/cancellations/${cancellationId}/offers`);
  return offers;
}

export async function acceptOffer(cancellationId: string, offerId: string): Promise<void> {
  await request(`/cancellations/${cancellationId}/accept`, "POST", { offer_id: offerId });
}

export async function confirmCancellation(cancellationId: string): Promise<void> {
  await request(`/cancellations/${cancellationId}/confirm`, "POST");
}
