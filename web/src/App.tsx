import { useEffect, useReducer, useRef } from "react";
import { acceptOffer, confirmCancellation, getOffers, getSubscription, startCancellation, type Offer } from "./api";
import { initialState, reducer } from "./flow";
import { acceptedMessage } from "./format";
import { CurrentPlan, LoadFailed, Offers, Result } from "./screens";

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  async function load() {
    dispatch({ type: "loadStarted" });
    try {
      dispatch({ type: "loaded", subscription: await getSubscription() });
    } catch (error) {
      console.error(error);
      dispatch({ type: "loadFailed" });
    }
  }

  async function start() {
    if (state.step !== "ready") return;
    moved.current = true;
    dispatch({ type: "requestStarted" });
    try {
      const cancellationId = await startCancellation(state.subscription.id);
      const offers = await getOffers(cancellationId);
      dispatch({ type: "offersLoaded", cancellationId, offers });
    } catch (error) {
      console.error(error);
      dispatch({ type: "requestFailed" });
    }
  }

  async function accept(offer: Offer) {
    if (state.step !== "choosing") return;
    dispatch({ type: "acceptStarted", offer, message: acceptedMessage(offer) });
    try {
      await acceptOffer(state.cancellationId, offer.id);
      dispatch({ type: "accepted" });
    } catch (error) {
      console.error(error);
      dispatch({ type: "acceptFailed" });
    }
  }

  async function confirm() {
    if (state.step !== "choosing") return;
    dispatch({ type: "requestStarted" });
    try {
      await confirmCancellation(state.cancellationId);
      dispatch({
        type: "finished",
        subscription: await getSubscription(),
        message: "Your subscription is canceled",
      });
    } catch (error) {
      console.error(error);
      dispatch({ type: "requestFailed" });
    }
  }

  function back() {
    moved.current = true;
    load();
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [state.step]);

  return (
    <main>
      <h1>Your subscription</h1>

      {state.step === "loading" && <p role="status">Loading…</p>}

      {state.step === "failed" && <LoadFailed onRetry={back} />}

      {state.step === "ready" && (
        <CurrentPlan
          subscription={state.subscription}
          request={state.request}
          heading={heading}
          onCancel={start}
        />
      )}

      {state.step === "choosing" && (
        <Offers
          offers={state.offers}
          request={state.request}
          heading={heading}
          onAccept={accept}
          onConfirm={confirm}
          onBack={back}
        />
      )}

      {(state.step === "accepting" || state.step === "done") && (
        <Result
          subscription={state.subscription}
          message={state.message}
          pending={state.step === "accepting"}
          heading={heading}
          onBack={back}
        />
      )}
    </main>
  );
}
