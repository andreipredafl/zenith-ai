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

  it("confirms the cancellation of an open attempt", () => {
    expect(decide({ outcome: null, offer_id: null }, null)).toBe("apply");
  });

  it("replays the result when a cancellation is confirmed again", () => {
    expect(decide({ outcome: "canceled", offer_id: null }, null)).toBe("replay");
  });

  it("rejects a confirmation once an offer has been accepted", () => {
    expect(decide({ outcome: "discounted", offer_id: "discount" }, null)).toBe("conflict");
  });
});
