import { describe, expect, it } from "vitest";
import {
  advance,
  cancel,
  date,
  dbSchema,
  defaults,
  guestCount,
  nights,
  openUnits,
  overlap,
  quote,
  reserve,
  saveUnit,
  seed,
  validate,
  type Criteria,
} from "../src/domain/model";
const sample = {
  first: "Alex",
  last: "Reyes",
  email: "alex@stayease.example",
  phone: "09170000000",
  requests: "",
};
const stay = (n = 1, m = 3): Criteria => ({
  checkIn: date(n),
  checkOut: date(m),
  adults: 2,
  children: 0,
});
describe("StayEase reservations", () => {
  it("seeds 16 physical rooms, 8 types, and 15 local reservations", () => {
    const d = seed();
    expect(dbSchema.safeParse(d).success).toBe(true);
    expect(d.units).toHaveLength(16);
    expect(new Set(d.units.map((u) => u.type)).size).toBe(8);
    expect(d.bookings).toHaveLength(15);
  });
  it("counts nights across month boundaries and daylight changing dates", () => {
    expect(nights("2026-12-30", "2027-01-02")).toBe(3);
    expect(nights("2026-03-07", "2026-03-10")).toBe(3);
    expect(nights("2026-02-30", "2026-03-03")).toBeNaN();
  });
  it("rejects invalid, old, reversed and too-long dates", () => {
    expect(validate(stay(-1, 2))).toMatch(/past/);
    expect(validate(stay(2, 2))).toMatch(/after/);
    expect(validate(stay(1, 40))).toMatch(/30 nights/);
    expect(validate({ ...defaults(), checkOut: "2026-02-30" })).toMatch(
      /valid/,
    );
  });
  it("counts children against occupancy and requires at least one adult", () => {
    const c = { ...stay(), children: 1 };
    expect(guestCount(c)).toBe(3);
    expect(validate(c, 2)).toMatch(/2 guests/);
    expect(validate({ ...c, adults: 0 })).toMatch(/adult/);
  });
  it("uses check-in inclusive and check-out exclusive overlap", () => {
    expect(overlap(stay(1, 3), stay(3, 6))).toBe(false);
    expect(overlap(stay(1, 4), stay(2, 6))).toBe(true);
  });
  it("computes disclosed fee and long stay discount deterministically", () => {
    expect(quote(4200, 2)).toMatchObject({
      subtotal: 8400,
      fee: 350,
      discount: 0,
      total: 8750,
    });
    expect(quote(4200, 3)).toMatchObject({
      nights: 3,
      subtotal: 12600,
      discount: 630,
      total: 12320,
    });
  });
  it("assigns two distinct physical rooms and refuses a third overlapping booking", () => {
    let d = { ...seed(), bookings: [] as ReturnType<typeof seed>["bookings"] };
    const a = reserve(d, "deluxe-king", stay(), sample, "request-0001");
    const b = reserve(a.d, "deluxe-king", stay(), sample, "request-0002");
    expect(a.booking.unit).not.toEqual(b.booking.unit);
    expect(() =>
      reserve(b.d, "deluxe-king", stay(), sample, "request-0003"),
    ).toThrow(/No physical room/);
    d = cancel(b.d, a.booking.id);
    expect(openUnits(d, "deluxe-king", stay())).toHaveLength(1);
  });
  it("deduplicates a repeated checkout and never overwrites held price", () => {
    const a = reserve(seed(), "deluxe-king", stay(), sample, "request-0501");
    const unit = a.d.units.find((x) => x.id === a.booking.unit)!;
    const d = saveUnit(a.d, { ...unit, rate: 6500 }, unit.id);
    const b = reserve(d, "deluxe-king", stay(), sample, "request-0501");
    expect(b.booking.id).toEqual(a.booking.id);
    expect(b.booking.quote.rate).toBe(4200);
    expect(b.d.bookings).toHaveLength(16);
  });
  it("keeps other profiles from cancelling, and declines morning-of check-in cancellation", () => {
    const a = reserve(seed(), "deluxe-king", stay(), sample, "request-0601");
    expect(() => cancel(a.d, a.booking.id, false, date(1))).toThrow();
    expect(() =>
      cancel(
        {
          ...a.d,
          session: {
            id: "different",
            name: "Other",
            email: "other@stayease.example",
            role: "guest",
          },
        },
        a.booking.id,
      ),
    ).toThrow();
  });
  it("does not close a room with an active upcoming booking", () => {
    const a = reserve(seed(), "deluxe-king", stay(), sample, "request-0602");
    const u = a.d.units.find((x) => x.id === a.booking.unit)!;
    expect(() => saveUnit(a.d, { ...u, status: "Maintenance" }, u.id)).toThrow(
      /upcoming/,
    );
  });
  it("enforces check-in and completion dates", () => {
    const a = reserve(seed(), "deluxe-king", stay(), sample, "request-0603");
    expect(() => advance(a.d, a.booking.id)).toThrow();
    const b = advance(a.d, a.booking.id, date(1));
    expect(b.bookings[0].status).toBe("Checked in");
    const c = advance(b, a.booking.id, date(3));
    expect(c.bookings[0].status).toBe("Completed");
  });
});
