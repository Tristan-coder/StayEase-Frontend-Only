import { format, addDays, isValid, parseISO } from "date-fns";
import { z } from "zod";
import { findRoom, rooms } from "./catalog";
export const date = (n = 0, from = new Date()) =>
  format(addDays(from, n), "yyyy-MM-dd");
export const dayNumber = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  isValid(parseISO(s)) &&
  format(parseISO(s), "yyyy-MM-dd") === s
    ? Date.parse(s) / 86400000
    : NaN;
export const nights = (a: string, b: string) => dayNumber(b) - dayNumber(a);
export const shown = (s: string) =>
  Number.isFinite(dayNumber(s)) ? format(parseISO(s), "MMM d, yyyy") : "—";
export const money = (v: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(v);
export const criteriaSchema = z.object({
  checkIn: z.string(),
  checkOut: z.string(),
  adults: z.number().int().min(1).max(6),
  children: z.number().int().min(0).max(5),
});
export type Criteria = z.infer<typeof criteriaSchema>;
export const defaults = (): Criteria => ({
  checkIn: date(1),
  checkOut: date(3),
  adults: 2,
  children: 0,
});
export const guestSchema = z.object({
  first: z.string().trim().min(1, "Enter a first name.").max(60),
  last: z.string().trim().min(1, "Enter a last name.").max(60),
  email: z.string().trim().email("Enter a valid demo email.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,24}$/, "Enter a valid demo phone number.")
    .refine(
      (p) =>
        p.replace(/\D/g, "").length >= 7 && p.replace(/\D/g, "").length <= 15,
      "Enter 7–15 digits.",
    ),
  requests: z.string().trim().max(500),
});
export type Guest = z.infer<typeof guestSchema>;
const unitSchema = z.object({
  id: z.string().min(1).max(24),
  type: z.string().refine((id) => Boolean(findRoom(id))),
  status: z.enum(["Active", "Inactive", "Maintenance"]),
  rate: z.number().int().min(500).max(500000),
});
export type Unit = z.infer<typeof unitSchema>;
const quoteSchema = z.object({
  rate: z.number().int(),
  nights: z.number().int(),
  subtotal: z.number().int(),
  fee: z.number().int(),
  discount: z.number().int(),
  total: z.number().int(),
});
const bookingSchema = z.object({
  id: z.string(),
  request: z.string(),
  owner: z.string(),
  unit: z.string(),
  type: z.string(),
  stay: criteriaSchema,
  guest: guestSchema,
  quote: quoteSchema,
  created: z.string(),
  status: z.enum(["Confirmed", "Checked in", "Completed", "Cancelled"]),
});
export type Booking = z.infer<typeof bookingSchema>;
export type BookingStatus = Booking["status"];
export const profileSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  role: z.enum(["guest", "admin"]),
});
export type Profile = z.infer<typeof profileSchema>;
export const dbSchema = z.object({
  version: z.literal(1),
  units: z.array(unitSchema),
  bookings: z.array(bookingSchema),
  users: z.array(profileSchema),
  session: profileSchema.nullable(),
});
export type Data = z.infer<typeof dbSchema>;
export const profiles: Profile[] = [
  {
    id: "guest-demo",
    name: "Alex Reyes",
    email: "alex@stayease.example",
    role: "guest",
  },
  {
    id: "admin-demo",
    name: "Maya Santos",
    email: "admin@stayease.example",
    role: "admin",
  },
];
export const overlap = (a: Criteria, b: Criteria) =>
  a.checkIn < b.checkOut && b.checkIn < a.checkOut;
export const active = (r: Booking) =>
  r.status === "Confirmed" || r.status === "Checked in";
export const guestCount = (c: Criteria) => c.adults + c.children;
export function validate(c: Criteria, capacity = 6, today = date()) {
  const p = criteriaSchema.safeParse(c);
  if (!p.success)
    return "Choose at least one adult and a valid number of guests.";
  if (!Number.isFinite(nights(c.checkIn, c.checkOut)))
    return "Select valid check-in and check-out dates.";
  if (c.checkIn < today) return "Check-in cannot be in the past.";
  if (nights(c.checkIn, c.checkOut) < 1)
    return "Check-out must be after check-in.";
  if (nights(c.checkIn, c.checkOut) > 30)
    return "Choose a stay of 30 nights or less.";
  if (guestCount(c) > capacity)
    return "This room allows up to " + capacity + " guests.";
  return "";
}
export function quote(rate: number, n: number) {
  const subtotal = rate * n,
    fee = 350,
    discount = n >= 3 ? Math.round(subtotal * 0.05) : 0;
  return {
    rate,
    nights: n,
    subtotal,
    fee,
    discount,
    total: subtotal + fee - discount,
  };
}
export function openUnits(d: Data, type: string, c?: Criteria) {
  return d.units
    .filter(
      (u) =>
        u.type === type &&
        u.status === "Active" &&
        (!c ||
          !d.bookings.some(
            (b) => b.unit === u.id && active(b) && overlap(b.stay, c),
          )),
    )
    .sort((a, b) => a.rate - b.rate || a.id.localeCompare(b.id));
}
export function saveUnit(d: Data, raw: Unit, old?: string): Data {
  const x = unitSchema.parse(raw);
  if (!/^[A-Za-z0-9-]{1,24}$/.test(x.id))
    throw Error("Use a room number such as 204 or PH-01.");
  if (old && !d.units.some((u) => u.id === old))
    throw Error("Physical room no longer exists.");
  if (
    d.units.some(
      (u) => u.id.toLowerCase() === x.id.toLowerCase() && u.id !== old,
    )
  )
    throw Error("That room number already exists.");
  if (
    old &&
    d.bookings.some(
      (b) => b.unit === old && active(b) && b.stay.checkOut > date(),
    ) &&
    (x.status !== "Active" ||
      d.units.find((u) => u.id === old)?.type !== x.type)
  )
    throw Error(
      "Resolve current or upcoming reservations before closing or reclassifying this room.",
    );
  return {
    ...d,
    units: old ? d.units.map((u) => (u.id === old ? x : u)) : [...d.units, x],
  };
}
export function reserve(
  d: Data,
  type: string,
  c: Criteria,
  raw: Guest,
  request: string,
) {
  const owner = d.session?.id || "local-guest",
    prior = d.bookings.find((x) => x.request === request && x.owner === owner);
  if (prior) return { d, booking: prior };
  const room = findRoom(type),
    guest = guestSchema.parse(raw);
  if (!room) throw Error("This room is no longer listed.");
  const error = validate(c, room.capacity);
  if (error) throw Error(error);
  const u = openUnits(d, type, c)[0];
  if (!u)
    throw Error(
      "No physical room is available for these dates. Please choose a different stay.",
    );
  const suffix = crypto
    .randomUUID()
    .replaceAll("-", "")
    .slice(0, 12)
    .toUpperCase();
  const booking: Booking = {
    id: "SE-" + suffix,
    request,
    guest,
    stay: c,
    owner,
    unit: u.id,
    type,
    quote: quote(u.rate, nights(c.checkIn, c.checkOut)),
    created: new Date().toISOString(),
    status: "Confirmed",
  };
  return { d: { ...d, bookings: [booking, ...d.bookings] }, booking };
}
export function cancel(
  d: Data,
  id: string,
  admin = false,
  today = date(),
): Data {
  const b = d.bookings.find((x) => x.id === id);
  if (
    !b ||
    b.status !== "Confirmed" ||
    (!admin &&
      (b.owner !== (d.session?.id || "local-guest") || b.stay.checkIn <= today))
  )
    throw Error("This reservation cannot be cancelled here.");
  return {
    ...d,
    bookings: d.bookings.map((r) =>
      r.id === id ? { ...r, status: "Cancelled" } : r,
    ),
  };
}
export function advance(d: Data, id: string, now = date()): Data {
  const b = d.bookings.find((x) => x.id === id);
  if (!b) throw Error("Reservation not found.");
  const status =
    b.status === "Confirmed" && b.stay.checkIn <= now && b.stay.checkOut > now
      ? "Checked in"
      : b.status === "Checked in" && b.stay.checkOut <= now
        ? "Completed"
        : b.status === "Confirmed" && b.stay.checkOut <= now
          ? "Completed"
          : null;
  if (!status) throw Error("That transition is not available for these dates.");
  return {
    ...d,
    bookings: d.bookings.map((x) => (x.id === id ? { ...x, status } : x)),
  };
}
export function bookingGroup(b: Booking, today = date()) {
  return b.status === "Cancelled"
    ? "Cancelled"
    : b.status === "Completed" || b.stay.checkOut <= today
      ? "Completed"
      : "Upcoming";
}
export function seed(): Data {
  const units: Unit[] = rooms.flatMap((r, i) =>
    [0, 1].map((j) => ({
      id: String((i + 1) * 100 + j + 1),
      type: r.id,
      rate: r.nightly,
      status: i === 7 && j === 1 ? "Maintenance" : "Active",
    })),
  );
  const bookings: Booking[] = Array.from({ length: 15 }, (_, i) => {
    const u = units[i],
      arr = i < 7 ? -14 + i : i < 10 ? -1 : i < 13 ? 5 + i - 10 : 15 + i;
    const c = {
      checkIn: date(arr),
      checkOut: date(arr + 2 + (i % 2)),
      adults: 2,
      children: 0,
    };
    return {
      id: "SE-DEMO-" + String(i + 1).padStart(3, "0"),
      request: "seed-" + i,
      owner: "guest-demo",
      unit: u.id,
      type: u.type,
      stay: c,
      guest: {
        first: "Alex",
        last: "Reyes",
        email: profiles[0].email,
        phone: "09170000000",
        requests: "",
      },
      quote: quote(u.rate, nights(c.checkIn, c.checkOut)),
      created: date(-21 + i) + "T08:00:00.000Z",
      status:
        i < 7
          ? "Completed"
          : i < 10
            ? "Checked in"
            : i === 14
              ? "Cancelled"
              : "Confirmed",
    };
  });
  return { version: 1, units, bookings, users: [], session: null };
}
export function criteria(p: URLSearchParams): Criteria {
  const d = defaults(),
    a = p.get("adults"),
    c = p.get("children");
  return {
    checkIn: p.get("in") || d.checkIn,
    checkOut: p.get("out") || d.checkOut,
    adults: a === null ? d.adults : Number(a),
    children: c === null ? d.children : Number(c),
  };
}
export function stayQuery(c: Criteria) {
  return new URLSearchParams({
    in: c.checkIn,
    out: c.checkOut,
    adults: String(c.adults),
    children: String(c.children),
  });
}
