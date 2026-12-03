"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Shield, UserRound } from "lucide-react";
import { profileSchema, profiles, type Profile } from "@/domain/model";
import { useStay } from "@/domain/store";
import { Field, Heading } from "@/components/UI";
export function Account({ register = false }: { register?: boolean }) {
  const { d, ready, change } = useStay(),
    r = useRouter(),
    [error, set] = useState(""),
    [busy, working] = useState(false);
  async function select(p: Profile) {
    working(true);
    set("");
    try {
      await change((x) => ({ ...x, session: p }), "Demo profile selected.");
      r.push(p.role === "admin" ? "/admin/" : "/my-bookings/");
    } catch (e) {
      set(e instanceof Error ? e.message : "Unable to select a profile.");
    } finally {
      working(false);
    }
  }
  return (
    <div className="wrap page">
      <div className="account-layout">
        <section className="panel account-form">
          <Heading
            eyebrow="BROWSER-LOCAL DEMO"
            title={register ? "Create a demo profile." : "Welcome back."}
            body={
              register
                ? "Use fictional information. No account is created with a real service."
                : "Choose a sample account or open a profile you previously created in this browser."
            }
          />
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              set("");
              const f = new FormData(e.currentTarget);
              const email = String(f.get("email")).trim().toLowerCase(),
                name = String(f.get("name") || "").trim();
              if (!register) {
                const p = [...profiles, ...d.users].find(
                  (x) => x.email === email,
                );
                if (!p) {
                  set("No local demo profile uses that email.");
                  return;
                }
                void select(p);
                return;
              }
              const p = profileSchema.safeParse({
                id: crypto.randomUUID(),
                name,
                email,
                role: "guest",
              });
              if (!p.success) {
                set("Enter a demo name and a valid fictional email.");
                return;
              }
              working(true);
              try {
                await change((x) => {
                  if ([...profiles, ...x.users].some((u) => u.email === email))
                    throw Error(
                      "That demo email already exists. Sign in instead.",
                    );
                  return { ...x, users: [...x.users, p.data], session: p.data };
                }, "Demo profile created.");
                r.push("/my-bookings/");
              } catch (e) {
                set(
                  e instanceof Error
                    ? e.message
                    : "Could not save the profile.",
                );
              } finally {
                working(false);
              }
            }}
          >
            {register && (
              <Field label="Demo name">
                <input name="name" maxLength={100} required />
              </Field>
            )}
            <Field label="Demo email">
              <input
                name="email"
                type="email"
                placeholder="alex@stayease.example"
                maxLength={120}
                required
              />
            </Field>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="button primary" disabled={busy || !ready}>
              {register ? "Create demo profile" : "Open demo profile"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
          {!register && (
            <div className="demo-roles">
              <span className="eyebrow">QUICK DEMO ACCESS</span>
              <button
                className="button secondary"
                disabled={busy || !ready}
                onClick={() => void select(profiles[0])}
              >
                <UserRound size={16} /> Continue as demo guest
              </button>
              <button
                className="button secondary"
                disabled={busy || !ready}
                onClick={() => void select(profiles[1])}
              >
                <Shield size={16} /> Continue as demo admin
              </button>
            </div>
          )}
          <p className="muted">
            {register
              ? "Already have a demo profile?"
              : "Need a fictional profile?"}{" "}
            <Link
              className="text-button"
              href={register ? "/login/" : "/register/"}
            >
              {register ? "Demo sign in" : "Register"}
            </Link>
          </p>
          <p className="notice">
            No passwords or external authentication. Roles are for demonstration
            only.
          </p>
        </section>
        <div className="account-photo">
          <Image
            src="/images/room-3.webp"
            alt="Coastal suite overlooking the bay"
            fill
            sizes="(max-width:700px) 90vw, 520px"
          />
          <span>EL NIDO · PALAWAN</span>
        </div>
      </div>
    </div>
  );
}
