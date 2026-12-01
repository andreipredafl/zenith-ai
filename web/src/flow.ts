import type { Offer, Subscription } from "./api";

export type RequestStatus = "idle" | "pending" | "failed";

export type State =
  | { step: "loading" }
  | { step: "failed" }
  | { step: "ready"; subscription: Subscription; request: RequestStatus }
  | { step: "choosing"; subscription: Subscription; cancellationId: string; offers: Offer[]; request: RequestStatus }
  | { step: "done"; subscription: Subscription; message: string };

export type Action =
  | { type: "loadStarted" }
  | { type: "loaded"; subscription: Subscription }
  | { type: "loadFailed" }
  | { type: "requestStarted" }
  | { type: "requestFailed" }
  | { type: "offersLoaded"; cancellationId: string; offers: Offer[] }
  | { type: "finished"; subscription: Subscription; message: string };

export const initialState: State = { step: "loading" };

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

    case "finished":
      if (state.step !== "choosing") return state;
      return { step: "done", subscription: action.subscription, message: action.message };
  }
}
