import type { Offer, Subscription } from "./api";

export type RequestStatus = "idle" | "pending" | "failed";

type Choosing = {
  step: "choosing";
  subscription: Subscription;
  cancellationId: string;
  offers: Offer[];
  request: RequestStatus;
};

export type State =
  | { step: "loading" }
  | { step: "failed" }
  | { step: "ready"; subscription: Subscription; request: RequestStatus }
  | Choosing
  | { step: "accepting"; previous: Choosing; subscription: Subscription; message: string }
  | { step: "done"; subscription: Subscription; message: string };

export type Action =
  | { type: "loadStarted" }
  | { type: "loaded"; subscription: Subscription }
  | { type: "loadFailed" }
  | { type: "requestStarted" }
  | { type: "requestFailed" }
  | { type: "offersLoaded"; cancellationId: string; offers: Offer[] }
  | { type: "acceptStarted"; offer: Offer; message: string }
  | { type: "accepted" }
  | { type: "acceptFailed" }
  | { type: "finished"; subscription: Subscription; message: string };

export const initialState: State = { step: "loading" };

export function applyOffer(subscription: Subscription, offer: Offer): Subscription {
  if (offer.type === "pause") return { ...subscription, status: "paused" };
  if (offer.type === "downgrade") {
    return {
      ...subscription,
      plan: offer.plan ?? subscription.plan,
      price_cents: offer.plan_price_cents ?? subscription.price_cents,
    };
  }
  return { ...subscription, discount_percent: offer.discount_percent };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loadStarted":
      return { step: "loading" };

    case "loaded":
      if (state.step !== "loading") return state;
      return { step: "ready", subscription: action.subscription, request: "idle" };

    case "loadFailed":
      if (state.step !== "loading") return state;
      return { step: "failed" };

    case "requestStarted":
      if (state.step !== "ready" && state.step !== "choosing") return state;
      return { ...state, request: "pending" };

    case "requestFailed":
      if (state.step !== "ready" && state.step !== "choosing") return state;
      return { ...state, request: "failed" };

    case "offersLoaded":
      if (state.step !== "ready") return state;
      return {
        step: "choosing",
        subscription: state.subscription,
        cancellationId: action.cancellationId,
        offers: action.offers,
        request: "idle",
      };

    case "acceptStarted":
      if (state.step !== "choosing") return state;
      return {
        step: "accepting",
        previous: state,
        subscription: applyOffer(state.subscription, action.offer),
        message: action.message,
      };

    case "accepted":
      if (state.step !== "accepting") return state;
      return { step: "done", subscription: state.subscription, message: state.message };

    case "acceptFailed":
      if (state.step !== "accepting") return state;
      return { ...state.previous, request: "failed" };

    case "finished":
      if (state.step !== "choosing") return state;
      return { step: "done", subscription: action.subscription, message: action.message };
  }
}
