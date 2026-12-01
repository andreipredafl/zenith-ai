export type Attempt = {
  outcome: string | null;
  offer_id: string | null;
};

export function decide(attempt: Attempt, offerId: string | null): "apply" | "replay" | "conflict" {
  if (attempt.outcome === null) return "apply";
  return attempt.offer_id === offerId ? "replay" : "conflict";
}
