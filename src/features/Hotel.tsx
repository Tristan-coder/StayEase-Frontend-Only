"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Clock, Check } from "lucide-react";
import { hotel } from "@/domain/catalog";
import { Field, Heading } from "@/components/UI";
export function About() {
  return (
    <div className="wrap page">
      <Heading
        eyebrow="THE STAYEASE STORY"
        title="The luxury of slowing down."
        body="An imagined island retreat shaped by the colors and textures of Palawan."
      />
      <div className="about-photo">
        <Image
          src="/images/hero.webp"
          alt="An imagined boutique resort overlooking the Palawan coast"
          fill
          sizes="(max-width:700px) 94vw, 1220px"
        />
      </div>
      <section className="section editorial">
        <div className="editorial-photo">
          <Image
            src="/images/room-4.webp"
            alt="Warm timber details in a fictional suite"
            fill
            sizes="(max-width:700px) 90vw, 520px"
          />
        </div>
        <div>
          <span className="eyebrow">THOUGHTFUL HOSPITALITY</span>
          <h2>Room for the moments that matter.</h2>
          <p>
            Our fictional hotel concept focuses on simple comforts: a generous
            bed, warm wood, and a little space to take in the view. StayEase
            demonstrates how guests could browse rooms and book a stay online.
          </p>
          <Link className="button primary" href="/rooms/">
            Explore the collection <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
export function Contact() {
  const [saved, set] = useState("");
  return (
    <div className="wrap page">
      <Heading
        eyebrow="STAY IN TOUCH"
        title="We’re here to help."
        body="Explore the fictional hotel’s contact experience. No message is sent to a property."
      />
      <div className="detail-layout">
        <section className="panel contact">
          <h2>Preview an inquiry</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                name = String(f.get("name")).trim(),
                msg = String(f.get("message")).trim();
              if (name && msg) set(name);
            }}
          >
            <Field label="Demo name">
              <input name="name" maxLength={80} required />
            </Field>
            <Field label="Demo email">
              <input name="email" type="email" maxLength={120} required />
            </Field>
            <Field label="Message">
              <textarea name="message" rows={4} maxLength={500} required />
            </Field>
            <button className="button primary">Preview demo inquiry</button>
            {saved && (
              <p role="status" className="notice">
                <Check size={16} /> Preview ready for {saved}. Nothing was sent
                or stored.
              </p>
            )}
          </form>
        </section>
        <section className="panel contact">
          <h2>Hotel information</h2>
          <p>
            <MapPin size={17} /> {hotel.address}
          </p>
          <p>
            <Mail size={17} /> {hotel.email}
          </p>
          <p>
            <Clock size={17} /> {hotel.arrival}
          </p>
          <p id="social" className="notice">
            StayEase is fictional and has no official social accounts.
          </p>
        </section>
      </div>
    </div>
  );
}
