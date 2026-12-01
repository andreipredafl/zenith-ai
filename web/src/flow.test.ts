import { describe, expect, it } from "vitest";
import type { Offer, Subscription } from "./api";
import { applyOffer, initialState, reducer, type Action, type State } from "./flow";

const subscription: Subscription = {
  id: "subscription",
  plan: "Premium",
  price_cents: 2900,
  status: "active",
  paused_until: null,
  discount_percent: null,
};

const offer: Offer = {
  id: "offer",
  type: "discount",
  pause_days: null,
  plan: null,
  plan_price_cents: null,
  discount_percent: 20,
};

const ready: State = { step: "ready", subscription, request: "idle" };

const choosing: State = {
  step: "choosing",
  subscription,
  cancellationId: "cancellation",
  offers: [offer],
  request: "idle",
};

const accepting: State = {
  step: "accepting",
  previous: choosing,
  subscription: { ...subscription, discount_percent: 20 },
  message: "You now have 20% off",
};

const offersLoaded: Action = { type: "offersLoaded", cancellationId: "cancellation", offers: [offer] };

describe("reducer", () => {
  it("starts by loading", () => {
    expect(initialState).toEqual({ step: "loading" });
  });

  it("shows the subscription once it has loaded", () => {
    expect(reducer(initialState, { type: "loaded", subscription })).toEqual(ready);
  });

  it("shows a failure when the subscription cannot be loaded", () => {
    expect(reducer(initialState, { type: "loadFailed" })).toEqual({ step: "failed" });
  });

  it("ignores a subscription that arrives outside the loading step", () => {
    expect(reducer(choosing, { type: "loaded", subscription })).toEqual(choosing);
  });

  it("ignores a load failure that arrives outside the loading step", () => {
    expect(reducer(ready, { type: "loadFailed" })).toEqual(ready);
  });

  it("goes back to loading when the page is reloaded", () => {
    expect(reducer({ step: "failed" }, { type: "loadStarted" })).toEqual({ step: "loading" });
  });

  it("marks the request as pending, replacing an earlier failure", () => {
    const failed: State = { ...ready, request: "failed" };
    expect(reducer(failed, { type: "requestStarted" })).toEqual({ ...ready, request: "pending" });
  });

  it("stays on the same step when a request fails", () => {
    const pending: State = { ...choosing, request: "pending" };
    expect(reducer(pending, { type: "requestFailed" })).toEqual({ ...choosing, request: "failed" });
  });

  it("shows the offers after a cancellation has started", () => {
    const pending: State = { ...ready, request: "pending" };
    expect(reducer(pending, offersLoaded)).toEqual(choosing);
  });

  it("ignores offers that arrive when no cancellation was started", () => {
    expect(reducer(initialState, offersLoaded)).toEqual(initialState);
  });

  it("shows the result as soon as an offer is accepted", () => {
    const action: Action = { type: "acceptStarted", offer, message: "You now have 20% off" };
    expect(reducer(choosing, action)).toEqual(accepting);
  });

  it("keeps the result once the offer has been accepted", () => {
    expect(reducer(accepting, { type: "accepted" })).toEqual({
      step: "done",
      subscription: { ...subscription, discount_percent: 20 },
      message: "You now have 20% off",
    });
  });

  it("goes back to the offers when the offer cannot be accepted", () => {
    expect(reducer(accepting, { type: "acceptFailed" })).toEqual({ ...choosing, request: "failed" });
  });

  it("shows the result after the cancellation is confirmed", () => {
    const canceled: Subscription = { ...subscription, status: "canceled" };
    const action: Action = { type: "finished", subscription: canceled, message: "Your subscription is canceled" };
    expect(reducer(choosing, action)).toEqual({
      step: "done",
      subscription: canceled,
      message: "Your subscription is canceled",
    });
  });

  it("ignores a result that arrives outside the offers step", () => {
    const action: Action = { type: "finished", subscription, message: "Done" };
    expect(reducer(ready, action)).toEqual(ready);
  });
});

describe("applyOffer", () => {
  it("pauses the subscription", () => {
    const pause: Offer = { ...offer, type: "pause", pause_days: 30, discount_percent: null };
    expect(applyOffer(subscription, pause)).toEqual({ ...subscription, status: "paused" });
  });

  it("moves the subscription to the smaller plan", () => {
    const downgrade: Offer = { ...offer, type: "downgrade", plan: "Basic", plan_price_cents: 900, discount_percent: null };
    expect(applyOffer(subscription, downgrade)).toEqual({ ...subscription, plan: "Basic", price_cents: 900 });
  });

  it("adds the discount", () => {
    expect(applyOffer(subscription, offer)).toEqual({ ...subscription, discount_percent: 20 });
  });
});
