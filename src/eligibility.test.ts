import { describe, expect, it } from "vitest";
import { eligibleOffers, type Offer, type Subscription } from "./eligibility";

const subscription: Subscription = { status: "active", price_cents: 2900, discount_percent: null };

const pause: Offer = {
  id: "pause",
  type: "pause",
  pause_days: 30,
  plan_id: null,
  plan: null,
  plan_price_cents: null,
  discount_percent: null,
};

const downgrade: Offer = {
  id: "downgrade",
  type: "downgrade",
  pause_days: null,
  plan_id: "basic",
  plan: "Basic",
  plan_price_cents: 900,
  discount_percent: null,
};

const discount: Offer = {
  id: "discount",
  type: "discount",
  pause_days: null,
  plan_id: null,
  plan: null,
  plan_price_cents: null,
  discount_percent: 20,
};

describe("eligibleOffers", () => {
  it("offers a pause, a cheaper plan and a discount to an active subscription", () => {
    expect(eligibleOffers(subscription, [pause, downgrade, discount])).toEqual([pause, downgrade, discount]);
  });

  it("does not offer a pause to a subscription that is already paused", () => {
    expect(eligibleOffers({ ...subscription, status: "paused" }, [pause])).toEqual([]);
  });

  it("does not offer a downgrade to a plan at the same price", () => {
    expect(eligibleOffers({ ...subscription, price_cents: 900 }, [downgrade])).toEqual([]);
  });

  it("does not offer a downgrade to a more expensive plan", () => {
    expect(eligibleOffers({ ...subscription, price_cents: 500 }, [downgrade])).toEqual([]);
  });

  it("does not offer a downgrade that has no plan", () => {
    expect(eligibleOffers(subscription, [{ ...downgrade, plan_price_cents: null }])).toEqual([]);
  });

  it("does not offer a discount to a subscription that already has one", () => {
    expect(eligibleOffers({ ...subscription, discount_percent: 10 }, [discount])).toEqual([]);
  });

  it("offers nothing to a canceled subscription", () => {
    expect(eligibleOffers({ ...subscription, status: "canceled" }, [pause, downgrade, discount])).toEqual([]);
  });

  it("ignores an offer of an unknown type", () => {
    expect(eligibleOffers(subscription, [{ ...pause, type: "free-month" }])).toEqual([]);
  });

  it("keeps the offers that still apply when others do not", () => {
    const paused = { ...subscription, status: "paused", discount_percent: 10 };
    expect(eligibleOffers(paused, [pause, downgrade, discount])).toEqual([downgrade]);
  });
});
