"use client";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Printer } from "lucide-react";
import { findRoom, hotel } from "@/domain/catalog";
import {
  bookingGroup,
  cancel,
  criteria,
  date,
  guestCount,
  guestSchema,
  money,
  nights,
  openUnits,
  quote,
  reserve,
  shown,
  validate,
  type Booking,
  type Guest,
} from "@/domain/model";
import { useStay } from "@/domain/store";
import { photo } from "@/components/RoomCard";
import { Badge, Dialog, Empty, Field, Heading } from "@/components/UI";
import { Price } from "./RoomDetail";
const phases = ["Stay details", "Guest information", "Review & confirm"];
const demoGuest: Guest = {
  first: "Alex",
  last: "Reyes",
  email: "alex@stayease.example",
  phone: "09170000000",
  requests: "",
};
export function Checkout() {
  const p = useSearchParams(),
    r = useRouter(),
    { d, ready, mutate } = useStay(),
    [step, move] = useState(0),
    [accepted, accept] = useState(false),
    [busy, working] = useState(false),
    [error, setError] = useState("");
  const c = criteria(new URLSearchParams(p)),
    room = findRoom(p.get("room") || ""),
    token = p.get("request") || "";
  const form = useForm<Guest>({
    resolver: zodResolver(guestSchema),
    defaultValues: { first: "", last: "", email: "", phone: "", requests: "" },
  });
  const prior = d.bookings.find(
    (x) => x.request === token && x.owner === (d.session?.id || "local-guest"),
  );
  const issue = room ? validate(c, room.capacity) : "";
  const unit = room && !issue ? openUnits(d, room.id, c)[0] : undefined;
  if (!ready) return <div className="wrap loading">Checking your stay…</div>;
  if (prior)
    return (
      <div className="wrap page">
        <Empty
          title="Reservation already saved"
          message="This checkout already produced a demo reservation."
          href={"/booking/success/?ref=" + prior.id}
          action="View confirmation"
        />
      </div>
    );
  if (!room || !/^[-a-z0-9]{12,80}$/i.test(token) || !unit || issue)
    return (
      <div className="wrap page">
        <Empty
          title="Choose a stay first"
          message={
            issue ||
            "This stay is missing or no longer available. Choose a room and dates again."
          }
          href="/rooms/"
          action="Explore rooms"
        />
      </div>
    );
  const pricing = quote(unit.rate, nights(c.checkIn, c.checkOut));
  const b = (value: number) => {
    setError("");
    move(value);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const customer = form.getValues();
  async function submit() {
    if (!accepted) {
      setError("Accept the booking terms before confirming.");
      return;
    }
    if (busy || !room) return;
    working(true);
    setError("");
    try {
      const ref = await mutate((b) => {
        const result = reserve(b, room.id, c, form.getValues(), token);
        if (result.booking.quote.total !== pricing.total)
          throw Error(
            "Availability or rates changed. Review the updated total before confirming.",
          );
        return { next: result.d, result: result.booking.id };
      }, "Demo reservation saved.");
      r.replace("/booking/success/?ref=" + ref);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save reservation.");
    } finally {
      working(false);
    }
  }
  return (
    <div className="wrap page">
      <Heading
        eyebrow="YOUR ISLAND ESCAPE"
        title="Complete your stay."
        body="Review your reservation before confirming the demo booking."
      />
      <p className="notice">
        <strong>Demo booking only.</strong> No real reservation or payment will
        be processed. Use fictional guest details.
      </p>
      <ol className="steps">
        {phases.map((t, i) => (
          <li key={t} aria-current={i === step ? "step" : undefined}>
            <i>{i < step ? <Check size={15} /> : i + 1}</i>
            {t}
          </li>
        ))}
      </ol>
      <div className="checkout-grid">
        <section className="panel checkout-step">
          <h2>{phases[step]}</h2>
          {step === 0 ? (
            <>
              <dl className="facts">
                <div>
                  <dt>Room</dt>
                  <dd>{room.name}</dd>
                </div>
                <div>
                  <dt>Guests</dt>
                  <dd>{guestCount(c)}</dd>
                </div>
                <div>
                  <dt>Check-in</dt>
                  <dd>{shown(c.checkIn)}</dd>
                </div>
                <div>
                  <dt>Check-out</dt>
                  <dd>{shown(c.checkOut)}</dd>
                </div>
              </dl>
              <p className="muted">
                An available physical room will be assigned when you confirm.
              </p>
              <div className="step-actions">
                <Link className="text-button" href="/rooms/">
                  <ArrowLeft size={16} /> Change stay
                </Link>
                <button className="button primary" onClick={() => b(1)}>
                  Continue to guest information <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : step === 1 ? (
            <form onSubmit={form.handleSubmit(() => b(2))} noValidate>
              <button
                type="button"
                className="text-button"
                onClick={() => form.reset(demoGuest)}
              >
                Use fictional guest details
              </button>
              <div className="form-grid">
                {(
                  [
                    ["first", "First name", "text"],
                    ["last", "Last name", "text"],
                    ["email", "Email", "email"],
                    ["phone", "Phone number", "tel"],
                  ] as const
                ).map(([name, label, type]) => (
                  <Field label={label} key={name}>
                    <input
                      type={type}
                      {...form.register(name)}
                      aria-invalid={!!form.formState.errors[name]}
                    />
                    {form.formState.errors[name] && (
                      <span className="form-inline-error" role="alert">
                        {form.formState.errors[name]?.message}
                      </span>
                    )}
                  </Field>
                ))}
                <div className="wide">
                  <Field label="Special requests (optional)">
                    <textarea
                      {...form.register("requests")}
                      maxLength={500}
                      rows={3}
                    />
                  </Field>
                </div>
              </div>
              <div className="step-actions">
                <button
                  className="text-button"
                  type="button"
                  onClick={() => b(0)}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button className="button primary">
                  Review reservation <ArrowRight size={16} />
                </button>
              </div>
            </form>
          ) : (
            <>
              <dl className="facts">
                <div>
                  <dt>Guest</dt>
                  <dd>
                    {customer.first} {customer.last}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{customer.email}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{customer.phone}</dd>
                </div>
                <div>
                  <dt>Dates</dt>
                  <dd>
                    {shown(c.checkIn)} → {shown(c.checkOut)}
                  </dd>
                </div>
              </dl>
              {customer.requests && (
                <p className="muted">Requests: {customer.requests}</p>
              )}
              <p className="muted">
                You can cancel before the check-in date. No card details or
                payment are required.
              </p>
              <label className="check terms">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => accept(e.target.checked)}
                />{" "}
                I accept the demo booking and cancellation terms.
              </label>
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              <div className="step-actions">
                <button className="text-button" onClick={() => b(1)}>
                  <ArrowLeft size={16} /> Edit guest information
                </button>
                <Button onClick={submit} disabled={busy}>
                  {busy ? "Saving…" : "Confirm Demo Reservation"}
                </Button>
              </div>
            </>
          )}
        </section>
        <aside className="panel checkout-summary">
          <div className="summary-img">
            <Image src={photo(room.photos[0])} alt="" fill sizes="370px" />
          </div>
          <h2>{room.name}</h2>
          <p className="muted">
            {shown(c.checkIn)} → {shown(c.checkOut)} · {guestCount(c)} guests
          </p>
          <Price q={pricing} />
        </aside>
      </div>
    </div>
  );
}
function BookingFacts({ b }: { b: Booking }) {
  return (
    <dl className="facts">
      <div>
        <dt>Reservation reference</dt>
        <dd>{b.id}</dd>
      </div>
      <div>
        <dt>Guest</dt>
        <dd>
          {b.guest.first} {b.guest.last}
        </dd>
      </div>
      <div>
        <dt>Room</dt>
        <dd>
          {findRoom(b.type)?.name} · {b.unit}
        </dd>
      </div>
      <div>
        <dt>Guests</dt>
        <dd>{guestCount(b.stay)}</dd>
      </div>
      <div>
        <dt>Check-in</dt>
        <dd>{shown(b.stay.checkIn)}</dd>
      </div>
      <div>
        <dt>Check-out</dt>
        <dd>{shown(b.stay.checkOut)}</dd>
      </div>
      <div>
        <dt>Demo total</dt>
        <dd>{money(b.quote.total)}</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>
          <Badge value={b.status} />
        </dd>
      </div>
    </dl>
  );
}
export function Confirmation() {
  const p = useSearchParams(),
    { d, ready } = useStay();
  const b = d.bookings.find(
    (x) =>
      x.id === p.get("ref") &&
      (x.owner === (d.session?.id || "local-guest") ||
        d.session?.role === "admin"),
  );
  if (!ready)
    return <div className="wrap loading">Opening the demo reservation…</div>;
  if (!b)
    return (
      <div className="wrap page">
        <Empty
          title="Demo reservation not found"
          message="Open the same browser and demo profile used to make this reservation."
          href="/my-bookings/"
          action="View My Bookings"
        />
      </div>
    );
  return (
    <div className="wrap page receipt">
      <section className="panel receipt-panel">
        <span className="success-mark">
          <Check size={28} />
        </span>
        <Heading
          eyebrow="DEMO RESERVATION"
          title={
            b.status === "Cancelled"
              ? "Reservation cancelled."
              : "Your demo stay is confirmed."
          }
          body="This record is saved in your browser. Nothing was sent to a hotel or charged."
        />
        <BookingFacts b={b} />
        <div className="arrival">
          <strong>Arrival</strong>
          <p>{hotel.address}</p>
          <p>{hotel.arrival}</p>
        </div>
        <div className="actions no-print">
          <Link className="button primary" href="/my-bookings/">
            View My Bookings
          </Link>
          <button className="button secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Booking Summary
          </button>
          <Link className="text-button" href="/rooms/">
            Explore more rooms <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
const groups = ["Upcoming", "Completed", "Cancelled"] as const;
export function Bookings() {
  const { d, ready, change, notify } = useStay(),
    [tab, set] = useState<(typeof groups)[number]>("Upcoming"),
    [confirmation, confirm] = useState<Booking>(),
    [busy, working] = useState(false);
  const rows = d.bookings.filter(
    (b) =>
      b.owner === (d.session?.id || "local-guest") && bookingGroup(b) === tab,
  );
  return (
    <div className="wrap page">
      <Heading
        eyebrow="YOUR STAYEASE ACCOUNT"
        title="My bookings."
        body={
          d.session
            ? "Viewing demo reservations for " + d.session.name + "."
            : "You are viewing this browser’s reservations made without a demo profile."
        }
      />
      <div className="tabs" aria-label="Reservation categories">
        {groups.map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {ready ? (
        rows.length ? (
          <div className="booking-list">
            {rows.map((b) => {
              const room = findRoom(b.type);
              return (
                <article className="panel booking-row" key={b.id}>
                  <div className="booking-img">
                    <Image
                      src={photo(room?.photos[0] || 1)}
                      alt=""
                      fill
                      sizes="200px"
                    />
                  </div>
                  <div>
                    <span className="eyebrow">{b.id}</span>
                    <h2>{room?.name || b.type}</h2>
                    <p>
                      {b.guest.first} {b.guest.last} · {shown(b.stay.checkIn)} →{" "}
                      {shown(b.stay.checkOut)}
                    </p>
                    <b>{money(b.quote.total)}</b>
                  </div>
                  <div>
                    <Badge
                      value={
                        bookingGroup(b) === "Completed" ? "Completed" : b.status
                      }
                    />
                    <div className="actions">
                      <Link
                        className="button secondary"
                        href={"/booking/success/?ref=" + b.id}
                      >
                        View details
                      </Link>
                      {b.status === "Confirmed" && b.stay.checkIn > date() && (
                        <button
                          className="text-button danger"
                          onClick={() => confirm(b)}
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            title={"No " + tab.toLowerCase() + " bookings yet."}
            message="Reservations saved in this browser will appear here."
            href="/rooms/"
            action="Explore rooms"
          />
        )
      ) : (
        <div className="loading">Reading reservations…</div>
      )}
      {confirmation && (
        <Dialog
          title="Cancel this demo reservation?"
          close={() => confirm(undefined)}
        >
          <div className="dialog-body">
            <p>
              Room availability will be restored for {confirmation.id}. There is
              no real payment to refund.
            </p>
            <div className="actions">
              <button
                className="button secondary"
                onClick={() => confirm(undefined)}
              >
                Keep reservation
              </button>
              <button
                className="button primary"
                disabled={busy}
                onClick={async () => {
                  working(true);
                  try {
                    await change(
                      (d) => cancel(d, confirmation.id),
                      "Demo booking cancelled.",
                    );
                    confirm(undefined);
                    set("Cancelled");
                  } catch (e) {
                    notify(e instanceof Error ? e.message : "Could not cancel");
                  } finally {
                    working(false);
                  }
                }}
              >
                Confirm cancellation
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
