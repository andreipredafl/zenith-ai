import { describe, expect, it } from "vitest";
import { decide } from "./idempotency";

describe("decide", () => {
  it("applies an offer to an open attempt", () => {
    expect(decide({ outcome: null, offer_id: null }, "discount")).toBe("apply");
  });

  it("replays the result when the same offer is accepted again", () => {
    expect(decide({ outcome: "discounted", offer_id: "discount" }, "discount")).toBe("replay");
  });

  it("rejects a different offer once the attempt has an outcome", () => {
    expect(decide({ outcome: "discounted", offer_id: "discount" }, "pause")).toBe("conflict");
  });

  it("rejects an offer on an attempt that ended in a cancellation", () => {
    expect(decide({ outcome: "canceled", offer_id: null }, "discount")).toBe("conflict");
  });
});
