"use client";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  ConciergeBell,
  Flower2,
  MapPin,
  Star,
  Utensils,
  Waves,
  Wifi,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { rooms, reviews } from "@/domain/catalog";
import { useStay } from "@/domain/store";
import { defaults, stayQuery, validate } from "@/domain/model";
import { Dates, Guests } from "@/components/Dates";
import { RoomCard } from "@/components/RoomCard";
import { Field } from "@/components/UI";
const perks = [
  ["Seamless connection", "High-speed Wi-Fi in rooms and shared spaces.", Wifi],
  ["Infinity pool", "Slow afternoons beside the pool.", Waves],
  ["Island dining", "Seasonal flavors inspired by Palawan.", Utensils],
  ["Spa & wellness", "Take a quiet moment to reset.", Flower2],
  ["Airport transfer", "Plan a comfortable island arrival.", CarFront],
  ["24-hour reception", "A friendly welcome, at any hour.", ConciergeBell],
] as const;
function Search() {
  const { ready } = useStay(),
    r = useRouter(),
    [c, set] = useState(defaults),
    [room, pick] = useState(""),
    [error, err] = useState("");
  useEffect(() => set(defaults()), []);
  if (!ready)
    return (
      <div className="booking-search loading" aria-live="polite">
        Preparing availability search…
      </div>
    );
  return (
    <form
      className="booking-search"
      onSubmit={(e) => {
        e.preventDefault();
        const error = validate(
          c,
          rooms.find((x) => x.id === room)?.capacity || 6,
        );
        err(error);
        if (error) return;
        const p = stayQuery(c);
        if (room) p.set("type", room);
        r.push("/rooms/?" + p);
      }}
    >
      <div className="search-heading">
        <span className="eyebrow">THE PERFECT STAY</span>
        <b>Find your room</b>
      </div>
      <Dates c={c} set={set} />
      <Guests c={c} set={set} />
      <Field label="Room preference">
        <select
          aria-label="Room preference"
          value={room}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">Any room</option>
          {rooms.map((x) => (
            <option value={x.id} key={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </Field>
      <Button>
        Explore availability <ArrowRight size={16} />
      </Button>
      {error && (
        <p className="error search-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
export function Home() {
  const reduced = useReducedMotion(),
    [review, setReview] = useState(0),
    [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <>
      <section className="hero">
        <Image
          src="/images/hero.webp"
          alt="Fictional Palawan coastal resort with an infinity pool at dusk"
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <motion.div
            initial={false}
            animate={mounted && !reduced ? { y: [7, 0] } : {}}
            transition={{ duration: 0.65 }}
          >
            <div className="hero-location">
              <MapPin size={13} /> EL NIDO, PALAWAN
            </div>
            <span className="eyebrow">WELCOME TO STAYEASE</span>
            <h1>
              Where every stay
              <br />
              becomes a <em>story.</em>
            </h1>
            <p>
              Thoughtfully designed spaces, exceptional comfort, and the quiet
              rhythm of island life.
            </p>
            <div className="actions">
              <Button variant="pale" asChild>
                <Link href="/rooms/">
                  Explore rooms <ArrowUpRight size={16} />
                </Link>
              </Button>
              <Button variant="transparent" asChild>
                <Link href="/about/">Discover our hotel</Link>
              </Button>
            </div>
          </motion.div>
          <a className="hero-scroll" href="#find">
            <ArrowDown size={15} /> EXPLORE
          </a>
        </div>
      </section>
      <div className="wrap search-wrap" id="find">
        <Search />
      </div>
      <section className="wrap section">
        <div className="section-top">
          <div>
            <span className="eyebrow">CURATED COMFORT</span>
            <h2>Stay somewhere extraordinary.</h2>
          </div>
          <Link className="text-button" href="/rooms/">
            View all rooms <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="room-grid">
          {[rooms[2], rooms[4], rooms[6]].map((x) => (
            <RoomCard room={x} key={x.id} />
          ))}
        </div>
      </section>
      <section className="perk-strip">
        <div className="wrap section">
          <div className="section-top">
            <div>
              <span className="eyebrow">THE STAYEASE EXPERIENCE</span>
              <h2>Everything you need to unwind.</h2>
            </div>
          </div>
          <div className="perk-grid">
            {perks.map(([title, desc, Icon]) => (
              <div key={title}>
                <span className="perk-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section editorial">
        <div className="editorial-photo">
          <Image
            src="/images/room-3.webp"
            fill
            sizes="(max-width:700px) 90vw, 565px"
            alt="Suite overlooking the sea and limestone islands"
          />
        </div>
        <div>
          <span className="eyebrow">A DIFFERENT PACE</span>
          <h2>A place to arrive, and truly settle in.</h2>
          <p>
            StayEase is a fictional boutique retreat inspired by the timber,
            woven textures, and coastline of Palawan. Our concept is simple: a
            beautiful place to slow down, with every detail designed to feel
            natural.
          </p>
          <Link href="/about/" className="button secondary">
            Read our story <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <section className="quote-section">
        <div className="wrap section review">
          <span className="eyebrow">FICTIONAL GUEST NOTES</span>
          <div className="stars" aria-label="5 stars">
            {[0, 1, 2, 3, 4].map((n) => (
              <Star key={n} size={15} fill="currentColor" />
            ))}
          </div>
          <blockquote>“{reviews[review][1]}”</blockquote>
          <p>{reviews[review][0]} · Demo testimonial</p>
          <div className="review-actions">
            <button
              className="button secondary"
              onClick={() =>
                setReview((review + reviews.length - 1) % reviews.length)
              }
            >
              Previous review
            </button>
            <button
              className="button secondary"
              onClick={() => setReview((review + 1) % reviews.length)}
            >
              Next review
            </button>
          </div>
        </div>
      </section>
      <section className="wrap section final-cta">
        <div>
          <span className="eyebrow">DEMO OFFER · STAY 3+ NIGHTS</span>
          <h2>Your next unforgettable stay begins here.</h2>
          <p>
            Get 5% off the nightly subtotal on a demo stay of three nights or
            more.
          </p>
        </div>
        <Link href="/rooms/" className="button primary">
          Find your room <ArrowUpRight size={17} />
        </Link>
      </section>
    </>
  );
}
