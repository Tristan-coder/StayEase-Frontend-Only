"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize,
  UsersRound,
} from "lucide-react";
import { type RoomType } from "@/domain/catalog";
import {
  criteria,
  money,
  nights,
  openUnits,
  quote,
  stayQuery,
  validate,
  type Booking,
} from "@/domain/model";
import { useStay } from "@/domain/store";
import { Dates, Guests } from "@/components/Dates";
import { photo } from "@/components/RoomCard";
import { Badge, Dialog } from "@/components/UI";
export function Price({ q }: { q: Booking["quote"] }) {
  return (
    <dl className="price">
      <div>
        <dt>
          {money(q.rate)} × {q.nights} {q.nights === 1 ? "night" : "nights"}
        </dt>
        <dd>{money(q.subtotal)}</dd>
      </div>
      <div>
        <dt>Demo service fee</dt>
        <dd>{money(q.fee)}</dd>
      </div>
      {q.discount > 0 && (
        <div>
          <dt>Long-stay discount (5%)</dt>
          <dd>−{money(q.discount)}</dd>
        </div>
      )}
      <div className="price-total">
        <dt>Estimated total</dt>
        <dd>{money(q.total)}</dd>
      </div>
    </dl>
  );
}
export function Gallery({ room }: { room: RoomType }) {
  const [i, index] = useState(0),
    [light, viewer] = useState(false),
    n = room.photos.length;
  const step = (d: number) => index((v) => (v + d + n) % n);
  useEffect(() => {
    if (!light) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") index((v) => (v - 1 + n) % n);
      if (e.key === "ArrowRight") index((v) => (v + 1) % n);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [light, n]);
  return (
    <>
      <div className="gallery">
        <button
          className="gallery-main"
          aria-label="Open fullscreen gallery"
          onClick={() => viewer(true)}
        >
          <Image
            key={i}
            src={photo(room.photos[i])}
            alt={room.name + " gallery image " + (i + 1)}
            fill
            priority
            sizes="(max-width:700px) 94vw, 750px"
          />
          <span>
            <Maximize size={15} /> View gallery
          </span>
        </button>
        <div className="thumbs">
          {room.photos.map((p, k) => (
            <button
              key={p}
              aria-label={"Show photo " + (k + 1)}
              aria-pressed={i === k}
              onClick={() => index(k)}
            >
              <Image src={photo(p)} alt="" width={130} height={80} />
            </button>
          ))}
        </div>
      </div>
      {light && (
        <Dialog
          title={room.name + " gallery"}
          close={() => viewer(false)}
          className="viewer"
        >
          <div className="lightbox">
            <Image
              src={photo(room.photos[i])}
              alt={room.name + " gallery photo " + (i + 1)}
              fill
              sizes="95vw"
            />
          </div>
          <div className="light-controls">
            <button className="button secondary" onClick={() => step(-1)}>
              <ChevronLeft size={16} /> Previous
            </button>
            <span aria-live="polite">
              Photo {i + 1} of {n}
            </span>
            <button className="button secondary" onClick={() => step(1)}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
export function RoomDetail({ room }: { room: RoomType }) {
  const q = useSearchParams(),
    router = useRouter(),
    { d, ready } = useStay(),
    [c, set] = useState(() => criteria(new URLSearchParams(q)));
  const error = validate(c, room.capacity),
    unit = ready && !error ? openUnits(d, room.id, c)[0] : undefined,
    total = unit ? quote(unit.rate, nights(c.checkIn, c.checkOut)) : null;
  return (
    <div className="wrap page">
      <Link href={"/rooms/?" + stayQuery(c)} className="text-button back">
        <ArrowLeft size={15} /> Back to rooms
      </Link>
      <div className="detail-head">
        <div>
          <span className="eyebrow">{room.category}</span>
          <h1>{room.name}</h1>
          <p>{room.description}</p>
        </div>
        <Badge value="Demo room" />
      </div>
      <div className="detail-layout">
        <div className="detail-main">
          <Gallery room={room} />
          <div className="icons-line detail-icons">
            <span>
              <UsersRound size={19} /> Up to {room.capacity} guests
            </span>
            <span>
              <BedDouble size={19} /> {room.bed}
            </span>
            <span>
              <Maximize size={18} /> {room.size} m²
            </span>
          </div>
          <section className="info-section">
            <h2>Make yourself at home.</h2>
            <p>
              {room.description} Enjoy a room designed with the slower rhythm of
              the coast in mind.
            </p>
          </section>
          <section className="info-section">
            <h2>In your room</h2>
            <ul className="amenity-list">
              {room.amenities.map((a) => (
                <li key={a}>
                  <Check size={17} /> {a}
                </li>
              ))}
            </ul>
          </section>
          <section className="info-section">
            <h2>Good to know</h2>
            <dl className="policy">
              <div>
                <dt>Arrival and departure</dt>
                <dd>Check-in from 3:00 PM. Check-out by 11:00 AM.</dd>
              </div>
              <div>
                <dt>Demo cancellation</dt>
                <dd>
                  You can cancel a confirmed reservation before its check-in
                  date from My Bookings. No real charge is made.
                </dd>
              </div>
            </dl>
          </section>
        </div>
        <aside className="panel reservation">
          <span className="eyebrow">RESERVE YOUR STAY</span>
          <p className="nightly">
            <b>{money(unit?.rate ?? room.nightly)}</b>
            <small> / night</small>
          </p>
          {ready && (
            <>
              <Dates c={c} set={set} calendar />
              <Guests c={c} set={set} />
            </>
          )}
          {total ? (
            <>
              <Badge value="Available" />
              <Price q={total} />
            </>
          ) : (
            <p className={error ? "error" : "muted"} aria-live="polite">
              {error ||
                (!ready
                  ? "Checking availability…"
                  : "No rooms available for those dates.")}
            </p>
          )}
          <button
            disabled={!unit}
            className="button primary"
            onClick={() => {
              const p = stayQuery(c);
              p.set("room", room.id);
              p.set("request", crypto.randomUUID());
              router.push("/checkout/?" + p);
            }}
          >
            Reserve now <ArrowRight size={16} />
          </button>
          <small>No real charge or reservation.</small>
        </aside>
      </div>
    </div>
  );
}
