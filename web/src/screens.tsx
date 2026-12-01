import type { Ref } from "react";
import type { Offer, Subscription } from "./api";
import type { RequestStatus } from "./flow";
import { offerLabel, price, statusLabel } from "./format";

const failure = "Something went wrong. Please try again.";

function Summary({ subscription }: { subscription: Subscription }) {
  return (
    <dl>
      <dt>Plan</dt>
      <dd>{subscription.plan}</dd>
      <dt>Price</dt>
      <dd>{price(subscription.price_cents)}</dd>
      <dt>Status</dt>
      <dd>{statusLabel(subscription)}</dd>
      {subscription.discount_percent !== null && (
        <>
          <dt>Discount</dt>
          <dd>{subscription.discount_percent}% off</dd>
        </>
      )}
    </dl>
  );
}

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <section>
      <p role="alert">{failure}</p>
      <button onClick={onRetry}>Try again</button>
    </section>
  );
}

export function CurrentPlan({
  subscription,
  request,
  heading,
  onCancel,
}: {
  subscription: Subscription;
  request: RequestStatus;
  heading: Ref<HTMLHeadingElement>;
  onCancel: () => void;
}) {
  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>
        Current plan
      </h2>
      <Summary subscription={subscription} />
      {request === "pending" && <p role="status">Please wait…</p>}
      {request === "failed" && <p role="alert">{failure}</p>}
      {subscription.status !== "canceled" && (
        <button className="secondary" disabled={request === "pending"} onClick={onCancel}>
          Cancel subscription
        </button>
      )}
    </section>
  );
}

export function Offers({
  offers,
  request,
  heading,
  onAccept,
  onConfirm,
  onBack,
}: {
  offers: Offer[];
  request: RequestStatus;
  heading: Ref<HTMLHeadingElement>;
  onAccept: (offer: Offer) => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>
        Before you go
      </h2>
      {offers.length > 0 && (
        <>
          <p>Would one of these work better than canceling?</p>
          <ul>
            {offers.map((offer) => (
              <li key={offer.id}>
                <button disabled={request === "pending"} onClick={() => onAccept(offer)}>
                  {offerLabel(offer)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {request === "pending" && <p role="status">Please wait…</p>}
      {request === "failed" && <p role="alert">{failure}</p>}
      <button className="secondary" disabled={request === "pending"} onClick={onConfirm}>
        Cancel anyway
      </button>
      <button className="secondary" disabled={request === "pending"} onClick={onBack}>
        Keep my subscription
      </button>
    </section>
  );
}

export function Result({
  subscription,
  message,
  pending,
  heading,
  onBack,
}: {
  subscription: Subscription;
  message: string;
  pending: boolean;
  heading: Ref<HTMLHeadingElement>;
  onBack: () => void;
}) {
  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>
        {message}
      </h2>
      <Summary subscription={subscription} />
      <button disabled={pending} onClick={onBack}>
        Back to subscription
      </button>
    </section>
  );
}
