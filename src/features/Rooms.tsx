"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { amenities, rooms } from "@/domain/catalog";
import {
  criteria,
  openUnits,
  stayQuery,
  validate,
  guestCount,
} from "@/domain/model";
import { useStay } from "@/domain/store";
import { Dates, Guests } from "@/components/Dates";
import { RoomCard } from "@/components/RoomCard";
import { Dialog, Field, Heading } from "@/components/UI";
const cats = [...new Set(rooms.map((r) => r.category))],
  beds = [...new Set(rooms.map((r) => r.bed))];
export function Rooms() {
  const q = useSearchParams(),
    r = useRouter(),
    { d, ready } = useStay(),
    [c, setC] = useState(() => criteria(new URLSearchParams(q))),
    [type, setType] = useState(q.get("type") || ""),
    [cat, setCat] = useState(q.get("cat") || ""),
    [min, setMin] = useState(q.get("min") || ""),
    [max, setMax] = useState(q.get("max") || ""),
    [bed, setBed] = useState(q.get("bed") || ""),
    [features, setFeatures] = useState(q.getAll("amenity")),
    [sort, setSort] = useState(q.get("sort") || ""),
    [open, drawer] = useState(false);
  const [only, setOnly] = useState(q.get("anydate") !== "1");
  const error =
    min && max && Number(min) > Number(max)
      ? "Minimum price cannot exceed maximum price."
      : only
        ? validate(c)
        : guestCount(c) > 6
          ? "No room supports more than 6 guests."
          : "";
  const rows = useMemo(() => {
    if (error) return [];
    const found = rooms.flatMap((room) => {
      const u = openUnits(d, room.id, only ? c : undefined),
        rate = u[0]?.rate ?? room.nightly;
      return u.length &&
        (!type || room.id === type) &&
        (!cat || room.category === cat) &&
        (!bed || room.bed === bed) &&
        (!min || rate >= Number(min)) &&
        (!max || rate <= Number(max)) &&
        room.capacity >= guestCount(c) &&
        features.every((a) => room.amenities.includes(a))
        ? [{ room, u, rate }]
        : [];
    });
    return found.sort((a, b) =>
      sort === "low"
        ? a.rate - b.rate
        : sort === "high"
          ? b.rate - a.rate
          : sort === "capacity"
            ? b.room.capacity - a.room.capacity
            : sort === "size"
              ? b.room.size - a.room.size
              : rooms.indexOf(a.room) - rooms.indexOf(b.room),
    );
  }, [d, only, c, type, cat, bed, min, max, features, sort, error]);
  function apply() {
    if (error) return;
    const p = stayQuery(c);
    for (const [k, v] of Object.entries({ type, cat, min, max, bed, sort }))
      if (v) p.set(k, v);
    features.forEach((a) => p.append("amenity", a));
    if (!only) p.set("anydate", "1");
    r.replace("/rooms/?" + p, { scroll: false });
    drawer(false);
  }
  function reset() {
    setType("");
    setCat("");
    setMin("");
    setMax("");
    setBed("");
    setFeatures([]);
    setSort("");
    setOnly(true);
    setC(criteria(new URLSearchParams()));
    r.replace("/rooms/", { scroll: false });
    drawer(false);
  }
  const controls = (
    <div className="filter-fields">
      <h2>Refine your stay</h2>
      <Field label="Room type">
        <select
          aria-label="Room type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All room types</option>
          {rooms.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Room category">
        <select
          aria-label="Room category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="">All categories</option>
          {cats.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </Field>
      <Field label="Bed type">
        <select
          aria-label="Bed type"
          value={bed}
          onChange={(e) => setBed(e.target.value)}
        >
          <option value="">Any bed</option>
          {beds.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </Field>
      <div className="date-pair">
        <Field label="Min price (₱)">
          <input
            aria-label="Min price"
            type="number"
            min={0}
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
        </Field>
        <Field label="Max price (₱)">
          <input
            aria-label="Max price"
            type="number"
            min={0}
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </Field>
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={only}
          onChange={(e) => setOnly(e.target.checked)}
        />{" "}
        Filter by available dates
      </label>
      {only && <Dates c={c} set={setC} />}
      <Guests c={c} set={setC} />
      <fieldset>
        <legend>Amenities</legend>
        {amenities.map((a) => (
          <label className="check" key={a}>
            <input
              type="checkbox"
              checked={features.includes(a)}
              onChange={(e) =>
                setFeatures(
                  e.target.checked
                    ? [...features, a]
                    : features.filter((x) => x !== a),
                )
              }
            />
            {a}
          </label>
        ))}
      </fieldset>
      <button className="button primary" onClick={apply} disabled={!!error}>
        Apply filters
      </button>
      <button className="text-button" onClick={reset}>
        Reset filters
      </button>
    </div>
  );
  return (
    <div className="wrap page">
      <Heading
        eyebrow="THE ROOM COLLECTION"
        title="Find room to unwind."
        body="From quiet king rooms to spacious suites, choose the stay that feels right for you."
      />
      <div className="discovery">
        <aside className="panel desktop-filters">{!open && controls}</aside>
        <section className="results">
          <div className="result-head">
            <div>
              <button
                className="button secondary mobile-filter"
                onClick={() => drawer(true)}
              >
                <SlidersHorizontal size={16} /> Filters
              </button>
              <p aria-live="polite">
                {ready
                  ? rows.length + " room types found"
                  : "Checking demo inventory…"}
              </p>
            </div>
            <Field label="Sort by">
              <select
                aria-label="Sort rooms"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Recommended</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="capacity">Guest capacity</option>
                <option value="size">Room size</option>
              </select>
            </Field>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {ready &&
            (rows.length ? (
              <div className="rooms-grid">
                {rows.map((x) => (
                  <RoomCard
                    key={x.room.id}
                    room={x.room}
                    criteria={c}
                    rate={x.rate}
                    units={only ? x.u.length : undefined}
                  />
                ))}
              </div>
            ) : (
              <div className="empty">
                <h2>No rooms match those filters.</h2>
                <p>Try different dates, guest counts, or room preferences.</p>
                <button className="button primary" onClick={reset}>
                  Reset filters
                </button>
              </div>
            ))}
        </section>
      </div>
      {open && (
        <Dialog title="Filter rooms" close={() => drawer(false)}>
          <div className="dialog-body">{controls}</div>
        </Dialog>
      )}
    </div>
  );
}
