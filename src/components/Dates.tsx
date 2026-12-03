"use client";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { DayPicker, type DateRange } from "react-day-picker";
import { parseISO } from "date-fns";
import { date, dayNumber, validate, type Criteria } from "@/domain/model";
import { Dialog, Field } from "./UI";
export function Dates({
  c,
  set,
  calendar = false,
}: {
  c: Criteria;
  set: (c: Criteria) => void;
  calendar?: boolean;
}) {
  const [open, show] = useState(false),
    [draft, setDraft] = useState<DateRange>(),
    [error, err] = useState("");
  const selected = {
    from: Number.isFinite(dayNumber(c.checkIn))
      ? parseISO(c.checkIn)
      : undefined,
    to: Number.isFinite(dayNumber(c.checkOut))
      ? parseISO(c.checkOut)
      : undefined,
  };
  return (
    <>
      <div className="date-pair">
        <Field label="Check-in">
          <input
            aria-label="Check-in"
            type="date"
            min={date()}
            value={c.checkIn}
            onChange={(e) => set({ ...c, checkIn: e.target.value })}
            required
          />
        </Field>
        <Field label="Check-out">
          <input
            aria-label="Check-out"
            type="date"
            min={c.checkIn || date(1)}
            value={c.checkOut}
            onChange={(e) => set({ ...c, checkOut: e.target.value })}
            required
          />
        </Field>
      </div>
      {calendar && (
        <button
          className="text-button"
          type="button"
          onClick={() => {
            setDraft(selected);
            err("");
            show(true);
          }}
        >
          <CalendarDays size={16} /> Open calendar
        </button>
      )}
      {open && (
        <Dialog title="Choose your stay dates" close={() => show(false)}>
          <div className="dialog-body">
            <DayPicker
              mode="range"
              selected={draft}
              onSelect={setDraft}
              defaultMonth={selected.from}
              disabled={{ before: parseISO(date()) }}
              min={1}
              max={30}
            />
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <button
              className="button primary"
              type="button"
              onClick={() => {
                if (!draft?.from || !draft?.to) {
                  err("Select both check-in and check-out.");
                  return;
                }
                const v = {
                    ...c,
                    checkIn: date(0, draft.from),
                    checkOut: date(0, draft.to),
                  },
                  e = validate(v);
                if (e) {
                  err(e);
                  return;
                }
                set(v);
                show(false);
              }}
            >
              Apply dates
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
export function Guests({
  c,
  set,
}: {
  c: Criteria;
  set: (c: Criteria) => void;
}) {
  return (
    <div className="date-pair guests">
      <Field label="Adults">
        <select
          aria-label="Adults"
          value={c.adults}
          onChange={(e) => set({ ...c, adults: Number(e.target.value) })}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </Field>
      <Field label="Children">
        <select
          aria-label="Children"
          value={c.children}
          onChange={(e) => set({ ...c, children: Number(e.target.value) })}
        >
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </Field>
    </div>
  );
}
