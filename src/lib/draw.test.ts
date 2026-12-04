import { describe, expect, it } from "vitest";
import { computeDraw } from "./draw";

function ids(n: number) {
  return Array.from({ length: n }, (_, i) => `p${i}`);
}

function assertValidDerangement(participantIds: string[], assignment: Map<string, string>) {
  expect(assignment.size).toBe(participantIds.length);

  // Every giver maps to someone else in the group.
  const recipients: string[] = [];
  for (const giver of participantIds) {
    const recipient = assignment.get(giver);
    expect(recipient).toBeDefined();
    expect(recipient).not.toBe(giver); // no one gifts themselves
    expect(participantIds).toContain(recipient);
    recipients.push(recipient!);
  }

  // Every participant receives from exactly one person (bijection).
  const uniqueRecipients = new Set(recipients);
  expect(uniqueRecipients.size).toBe(participantIds.length);
}

describe("computeDraw", () => {
  it("gives everyone exactly one valid pair with no exclusions, across many sizes and trials", () => {
    for (const size of [3, 4, 5, 8, 12, 20]) {
      const participantIds = ids(size);
      for (let trial = 0; trial < 50; trial++) {
        const assignment = computeDraw(participantIds, []);
        expect(assignment).not.toBeNull();
        assertValidDerangement(participantIds, assignment!);
      }
    }
  });

  it("never assigns anyone to give to themselves", () => {
    const participantIds = ids(6);
    for (let trial = 0; trial < 200; trial++) {
      const assignment = computeDraw(participantIds, []);
      for (const giver of participantIds) {
        expect(assignment!.get(giver)).not.toBe(giver);
      }
    }
  });

  it("produces varied assignments across runs (uses randomness, not a fixed order)", () => {
    const participantIds = ids(6);
    const seen = new Set<string>();
    for (let trial = 0; trial < 30; trial++) {
      const assignment = computeDraw(participantIds, []);
      seen.add(JSON.stringify(Array.from(assignment!.entries())));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("never matches an excluded pair, in either direction", () => {
    const [a, b, c, d, e] = ids(5);
    const exclusions: [string, string][] = [
      [a, b], // a and b can never be paired, in either direction
      [c, d],
    ];

    for (let trial = 0; trial < 100; trial++) {
      const assignment = computeDraw([a, b, c, d, e], exclusions);
      expect(assignment).not.toBeNull();
      assertValidDerangement([a, b, c, d, e], assignment!);

      expect(assignment!.get(a)).not.toBe(b);
      expect(assignment!.get(b)).not.toBe(a);
      expect(assignment!.get(c)).not.toBe(d);
      expect(assignment!.get(d)).not.toBe(c);
    }
  });

  it("respects a dense web of exclusions via the backtracking fallback", () => {
    // Only the 5-cycle edges (a-b, b-c, c-d, d-e, e-a) are allowed; every other
    // pair is excluded. That leaves exactly two valid derangements — the cycle
    // walked clockwise or counter-clockwise — forcing the backtracking solver
    // to find one instead of succeeding via random shuffles.
    const [a, b, c, d, e] = ids(5);
    const exclusions: [string, string][] = [
      [a, c], [a, d], [b, d], [b, e], [c, e],
    ];

    for (let trial = 0; trial < 50; trial++) {
      const assignment = computeDraw([a, b, c, d, e], exclusions);
      expect(assignment).not.toBeNull();
      assertValidDerangement([a, b, c, d, e], assignment!);
      for (const [x, y] of exclusions) {
        expect(assignment!.get(x)).not.toBe(y);
        expect(assignment!.get(y)).not.toBe(x);
      }
    }
  });

  it("returns null when a participant is excluded from everyone else", () => {
    const [a, b, c] = ids(3);
    // a can't give to b or c, and can't give to themselves either — impossible.
    const exclusions: [string, string][] = [
      [a, b],
      [a, c],
    ];

    const assignment = computeDraw([a, b, c], exclusions);
    expect(assignment).toBeNull();
  });

  it("returns null for two mutually-excluded participants", () => {
    const [a, b] = ids(2);
    const assignment = computeDraw([a, b], [[a, b]]);
    expect(assignment).toBeNull();
  });

  it("is unsolvable when every pair in the group is excluded", () => {
    const [a, b, c, d] = ids(4);
    const exclusions: [string, string][] = [
      [a, b], [a, c], [a, d],
      [b, c], [b, d],
      [c, d],
    ];
    const assignment = computeDraw([a, b, c, d], exclusions);
    expect(assignment).toBeNull();
  });
});
