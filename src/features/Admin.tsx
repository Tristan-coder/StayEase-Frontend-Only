"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  BarChart3,
  BedDouble,
  CalendarDays,
  LayoutDashboard,
  Plus,
  Settings,
} from "lucide-react";
import {
  active,
  advance,
  cancel,
  date,
  money,
  saveUnit,
  shown,
  type Booking,
  type Data,
  type Unit,
} from "@/domain/model";
import { findRoom, rooms } from "@/domain/catalog";
import { useStay } from "@/domain/store";
import { Badge, Dialog, Empty, Field, Heading } from "@/components/UI";
import { Logo } from "@/components/Layout";
const menu = [
  ["Overview", "/admin/", LayoutDashboard],
  ["Rooms", "/admin/rooms/", BedDouble],
  ["Reservations", "/admin/bookings/", CalendarDays],
  ["Analytics", "/admin/analytics/", BarChart3],
  ["Settings", "/admin/settings/", Settings],
] as const;
export function AdminFrame({ children }: { children: ReactNode }) {
  const p = usePathname(),
    r = useRouter(),
    { d, ready, change, notify, reset, problem } = useStay(),
    [confirm, ask] = useState(false);
  if (!ready)
    return <div className="wrap loading">Loading demo administration…</div>;
  if (d.session?.role !== "admin")
    return (
      <div className="wrap page">
        <Empty
          title="Administrator demo only."
          message="Use the demo administrator role to view hotel inventory and reservations."
          href="/login/"
          action="Choose a demo role"
        />
        {problem && (
          <div className="actions centered">
            <button className="button secondary" onClick={() => ask(true)}>
              Reset corrupted demo data
            </button>
          </div>
        )}
        {confirm && <ResetDialog close={() => ask(false)} go={reset} />}
      </div>
    );
  return (
    <div className="admin-frame">
      <aside className="admin-sidebar">
        <Logo light />
        <span className="eyebrow">HOTEL ADMINISTRATION</span>
        <nav aria-label="Admin navigation">
          {menu.map(([text, url, Icon]) => (
            <Link
              href={url}
              key={url}
              aria-current={p === url ? "page" : undefined}
            >
              <Icon size={17} />
              {text}
            </Link>
          ))}
        </nav>
        <div className="admin-bottom">
          <Link href="/">
            Back to website <ArrowUpRight size={14} />
          </Link>
          <button
            onClick={() =>
              void change((x) => ({ ...x, session: null }), "Signed out.")
                .then(() => r.push("/"))
                .catch((e) => notify(e.message))
            }
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <div className="admin-banner">
          <span>DEMONSTRATION WORKSPACE</span>
          <b>{d.session.name} · Administrator</b>
        </div>
        {children}
      </div>
    </div>
  );
}
function metrics(d: Data) {
  const today = date(),
    activeUnits = d.units.filter((u) => u.status === "Active"),
    occupied = new Set(
      d.bookings
        .filter(
          (b) =>
            active(b) && b.stay.checkIn <= today && b.stay.checkOut > today,
        )
        .map((b) => b.unit),
    );
  return {
    total: d.bookings.length,
    active: d.bookings.filter((b) => active(b) && b.stay.checkOut > today)
      .length,
    available: activeUnits.filter((u) => !occupied.has(u.id)).length,
    occupancy: activeUnits.length
      ? Math.round(
          (activeUnits.filter((u) => occupied.has(u.id)).length /
            activeUnits.length) *
            100,
        )
      : 0,
    revenue: d.bookings
      .filter((b) => b.status !== "Cancelled")
      .reduce((sum, b) => sum + b.quote.total, 0),
  };
}
function Metrics() {
  const { d } = useStay(),
    m = metrics(d);
  return (
    <div className="admin-kpis">
      {[
        ["Total reservations", m.total],
        ["Active bookings", m.active],
        ["Available today", m.available],
        ["Occupancy today", m.occupancy + "%"],
        ["Estimated demo revenue", money(m.revenue)],
      ].map(([label, val]) => (
        <article className="panel admin-kpi" key={label}>
          <small>{label}</small>
          <strong>{val}</strong>
        </article>
      ))}
    </div>
  );
}
function ChartPanel({
  title,
  rows,
  field,
  bar = false,
}: {
  title: string;
  rows: Record<string, string | number>[];
  field: string;
  bar?: boolean;
}) {
  return (
    <section className="panel admin-panel">
      <h2>{title}</h2>
      <div className="chart-space" role="region" aria-label={title}>
        <ResponsiveContainer width="100%" height={225} minWidth={0}>
          {bar ? (
            <BarChart
              data={rows}
              margin={{ top: 12, right: 12, left: 1, bottom: 4 }}
            >
              <CartesianGrid vertical={false} stroke="#e5e5dc" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} width={33} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar
                dataKey={field}
                fill="#886b3e"
                radius={[5, 5, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          ) : (
            <AreaChart
              data={rows}
              margin={{ top: 12, right: 12, left: 1, bottom: 4 }}
            >
              <CartesianGrid vertical={false} stroke="#e5e5dc" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} width={49} tick={{ fontSize: 10 }} />
              <Tooltip
                formatter={(v) =>
                  field === "Revenue" ? money(Number(v)) : String(v)
                }
              />
              <Area
                dataKey={field}
                fill="#e4ede8"
                stroke="#2b6653"
                strokeWidth={2.5}
                isAnimationActive={false}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
function ChartRows({ full = false }: { full?: boolean }) {
  const { d } = useStay();
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const first = date(-27 + i * 7),
      last = date(-21 + i * 7),
      matches = d.bookings.filter(
        (b) =>
          b.created.slice(0, 10) >= first && b.created.slice(0, 10) <= last,
      );
    return {
      label: shown(first).split(",")[0],
      Bookings: matches.length,
      Revenue: matches
        .filter((b) => b.status !== "Cancelled")
        .reduce((n, b) => n + b.quote.total, 0),
    };
  });
  const cats = [...new Set(rooms.map((r) => r.category))].map((label) => ({
    label,
    Bookings: d.bookings.filter(
      (b) => findRoom(b.type)?.category === label && b.status !== "Cancelled",
    ).length,
  }));
  const occupied = Array.from({ length: 7 }, (_, i) => {
    const today = date(i),
      units = d.units.filter((x) => x.status === "Active");
    return {
      label: shown(today).split(",")[0],
      Occupied: units.filter((u) =>
        d.bookings.some(
          (b) =>
            b.unit === u.id &&
            active(b) &&
            b.stay.checkIn <= today &&
            b.stay.checkOut > today,
        ),
      ).length,
    };
  });
  return (
    <div className="admin-grid">
      <ChartPanel
        title="Booking volume by week"
        rows={weeks}
        field="Bookings"
      />
      <ChartPanel
        title="Estimated demo revenue by week"
        rows={weeks}
        field="Revenue"
      />
      {full && (
        <>
          <ChartPanel
            title="Room category distribution"
            rows={cats}
            field="Bookings"
            bar
          />
          <ChartPanel
            title="Occupied rooms · next 7 days"
            rows={occupied}
            field="Occupied"
            bar
          />
        </>
      )}
    </div>
  );
}
export function Overview({ analytics = false }: { analytics?: boolean }) {
  const { d } = useStay();
  return (
    <>
      <Heading
        eyebrow="HOTEL OPERATIONS"
        title={analytics ? "Booking analytics" : "Hotel overview"}
        body="All occupancy, reservation, and revenue figures use browser-local demo data."
      />
      <Metrics />
      <ChartRows full={analytics} />
      {!analytics && (
        <section className="panel admin-panel">
          <div className="section-top">
            <h2>Recent reservations</h2>
            <Link className="text-button" href="/admin/bookings/">
              All reservations <ArrowUpRight size={15} />
            </Link>
          </div>
          <BookingTable
            rows={d.bookings
              .slice()
              .sort((a, b) => b.created.localeCompare(a.created))
              .slice(0, 5)}
          />
        </section>
      )}
    </>
  );
}
function UnitEditor({ item, close }: { item?: Unit; close: () => void }) {
  const { d, change } = useStay(),
    [error, set] = useState(""),
    [busy, working] = useState(false);
  return (
    <Dialog
      title={item ? "Edit room " + item.id : "Add a physical room"}
      close={close}
    >
      <form
        className="dialog-body form-grid"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          working(true);
          set("");
          try {
            if (!d.session || d.session.role !== "admin")
              throw Error("Admin demo role required.");
            await change((x) => {
              if (x.session?.role !== "admin")
                throw Error("Demo admin role is required.");
              return saveUnit(
                x,
                {
                  id: item?.id || String(f.get("id")).trim(),
                  type: String(f.get("type")),
                  rate: Number(f.get("rate")),
                  status: String(f.get("status")) as Unit["status"],
                },
                item?.id,
              );
            }, "Demo room saved.");
            close();
          } catch (e) {
            set(e instanceof Error ? e.message : "Unable to save room.");
          } finally {
            working(false);
          }
        }}
      >
        {!item && (
          <Field label="Physical room number">
            <input name="id" required maxLength={24} />
          </Field>
        )}
        <Field label="Room type">
          <select name="type" defaultValue={item?.type || rooms[0].id}>
            {rooms.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Nightly rate (₱)">
          <input
            type="number"
            name="rate"
            min={500}
            max={500000}
            step={1}
            required
            defaultValue={item?.rate || 4200}
          />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={item?.status || "Active"}>
            {["Active", "Inactive", "Maintenance"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        {error && (
          <p className="error wide" role="alert">
            {error}
          </p>
        )}
        <div className="actions wide">
          <button type="button" className="button secondary" onClick={close}>
            Cancel
          </button>
          <button className="button primary" disabled={busy}>
            Save room
          </button>
        </div>
      </form>
    </Dialog>
  );
}
export function Inventory() {
  const { d } = useStay(),
    [q, set] = useState(""),
    [status, s] = useState(""),
    [item, edit] = useState<Unit | "new">();
  const rows = d.units.filter(
    (u) =>
      (!status || u.status === status) &&
      [u.id, findRoom(u.type)?.name].some((x) =>
        x?.toLowerCase().includes(q.toLowerCase().trim()),
      ),
  );
  return (
    <>
      <Heading
        eyebrow="HOTEL OPERATIONS"
        title="Physical rooms"
        body="Manage rates and availability without changing historic reservation totals."
      />
      <section className="panel admin-panel">
        <div className="admin-filters">
          <Field label="Search rooms">
            <input
              type="search"
              value={q}
              onChange={(e) => set(e.target.value)}
              placeholder="Room number or type"
            />
          </Field>
          <Field label="Room status">
            <select value={status} onChange={(e) => s(e.target.value)}>
              <option value="">All statuses</option>
              {["Active", "Inactive", "Maintenance"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <button className="button primary" onClick={() => edit("new")}>
            <Plus size={16} /> Add room
          </button>
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Category</th>
                  <th>Nightly rate</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.id}</b>
                      <small>{findRoom(u.type)?.name}</small>
                    </td>
                    <td>{findRoom(u.type)?.category}</td>
                    <td>{money(u.rate)}</td>
                    <td>{findRoom(u.type)?.capacity}</td>
                    <td>
                      <Badge value={u.status} />
                    </td>
                    <td>
                      <button
                        aria-label={"Edit room " + u.id}
                        className="text-button"
                        onClick={() => edit(u)}
                      >
                        Edit room
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No matching rooms"
            message="Try a different search or status."
          />
        )}
      </section>
      {item && (
        <UnitEditor
          item={item === "new" ? undefined : item}
          close={() => edit(undefined)}
        />
      )}
    </>
  );
}
function BookingTable({
  rows,
  manage,
}: {
  rows: Booking[];
  manage?: (b: Booking) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Guest</th>
            <th>Room</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Total</th>
            <th>Status</th>
            {manage && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td>
                <Link
                  className="text-button"
                  href={"/booking/success/?ref=" + b.id}
                >
                  {b.id}
                </Link>
              </td>
              <td>
                {b.guest.first} {b.guest.last}
              </td>
              <td>
                {b.unit} · {findRoom(b.type)?.name}
              </td>
              <td>{shown(b.stay.checkIn)}</td>
              <td>{shown(b.stay.checkOut)}</td>
              <td>{money(b.quote.total)}</td>
              <td>
                <Badge value={b.status} />
              </td>
              {manage && (
                <td>
                  <button className="text-button" onClick={() => manage(b)}>
                    Manage
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function ManageBookings() {
  const { d, change } = useStay(),
    [q, search] = useState(""),
    [st, status] = useState(""),
    [id, choose] = useState(""),
    [error, set] = useState(""),
    [busy, working] = useState(false);
  const today = date(),
    b = d.bookings.find((x) => x.id === id),
    rows = d.bookings.filter(
      (b) =>
        (!st || b.status === st) &&
        [
          b.id,
          b.guest.first + " " + b.guest.last,
          b.unit,
          findRoom(b.type)?.name || "",
        ].some((x) => x.toLowerCase().includes(q.toLowerCase().trim())),
    );
  const move =
    b?.status === "Confirmed" &&
    b.stay.checkIn <= today &&
    b.stay.checkOut > today
      ? "Check in guest"
      : b && active(b) && b.stay.checkOut <= today
        ? "Complete reservation"
        : "";
  async function update(kind: "advance" | "cancel") {
    if (!b) return;
    working(true);
    set("");
    try {
      await change((x) => {
        if (x.session?.role !== "admin")
          throw Error("Admin demo role required.");
        return kind === "cancel" ? cancel(x, b.id, true) : advance(x, b.id);
      }, "Demo reservation updated.");
      choose("");
    } catch (e) {
      set(e instanceof Error ? e.message : "Could not update.");
    } finally {
      working(false);
    }
  }
  return (
    <>
      <Heading
        eyebrow="HOTEL OPERATIONS"
        title="Manage reservations"
        body="Search and update browser-local demo reservations."
      />
      <section className="panel admin-panel">
        <div className="admin-filters">
          <Field label="Find a reservation">
            <input
              type="search"
              value={q}
              onChange={(e) => search(e.target.value)}
              placeholder="Reference, guest or room"
            />
          </Field>
          <Field label="Booking status">
            <select value={st} onChange={(e) => status(e.target.value)}>
              <option value="">Any status</option>
              {["Confirmed", "Checked in", "Completed", "Cancelled"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </Field>
        </div>
        {rows.length ? (
          <BookingTable
            rows={rows}
            manage={(b) => {
              set("");
              choose(b.id);
            }}
          />
        ) : (
          <Empty
            title="No matching reservations"
            message="Adjust the search or status filter."
          />
        )}
      </section>
      {b && (
        <Dialog title={"Manage " + b.id} close={() => choose("")}>
          <div className="dialog-body">
            <Badge value={b.status} />
            <p>
              {b.guest.first} {b.guest.last} · {shown(b.stay.checkIn)} →{" "}
              {shown(b.stay.checkOut)}
            </p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="actions">
              {move && (
                <button
                  className="button primary"
                  disabled={busy}
                  onClick={() => void update("advance")}
                >
                  {move}
                </button>
              )}
              {b.status === "Confirmed" && (
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => void update("cancel")}
                >
                  Cancel demo reservation
                </button>
              )}
              {!move && b.status !== "Confirmed" && (
                <p className="muted">
                  No status action is available for these dates.
                </p>
              )}
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
function ResetDialog({
  close,
  go,
}: {
  close: () => void;
  go: () => Promise<void>;
}) {
  const [word, set] = useState(""),
    [error, err] = useState("");
  return (
    <Dialog title="Reset this browser’s demo?" close={close}>
      <form
        className="dialog-body"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await go();
            close();
          } catch (e) {
            err(e instanceof Error ? e.message : "Unable to reset.");
          }
        }}
      >
        <p>
          This replaces all custom rooms, profiles, and reservations in this
          browser with the original sample data. It cannot be undone.
        </p>
        <Field label="Type RESET to confirm">
          <input value={word} onChange={(e) => set(e.target.value)} />
        </Field>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={word !== "RESET"}>
          Reset browser data
        </button>
      </form>
    </Dialog>
  );
}
export function AdminSettings() {
  const { reset } = useStay(),
    [open, set] = useState(false);
  return (
    <>
      <Heading
        eyebrow="HOTEL OPERATIONS"
        title="Demo settings"
        body="Manage the sample data for this browser only."
      />
      <section className="panel admin-panel">
        <h2>Reset demo data</h2>
        <p className="muted">
          Restore 16 physical rooms and 15 example reservations. This also signs
          out the current demo profile.
        </p>
        <button className="button secondary" onClick={() => set(true)}>
          Reset demo data
        </button>
      </section>
      {open && <ResetDialog close={() => set(false)} go={reset} />}
    </>
  );
}
