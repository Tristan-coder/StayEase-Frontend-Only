"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Instagram, Menu, UserRound, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useStay } from "@/domain/store";
import { hotel } from "@/domain/catalog";
const nav = [
  ["Home", "/"],
  ["Rooms", "/rooms/"],
  ["About", "/about/"],
  ["Contact", "/contact/"],
] as const;
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={"brand " + (light ? "light" : "")}
      aria-label="StayEase home"
    >
      <img src="/mark.svg" alt="" width="34" height="34" />
      <span>
        StayEase<i>.</i>
      </span>
    </Link>
  );
}
export function Site({ children }: { children: ReactNode }) {
  const p = usePathname(),
    r = useRouter(),
    { d, ready, problem, toast, notify, change } = useStay(),
    [open, menu] = useState(false),
    [acc, account] = useState(false),
    [scrolled, setScroll] = useState(false);
  const admin = p.startsWith("/admin");
  useEffect(() => {
    menu(false);
    account(false);
  }, [p]);
  useEffect(() => {
    const fn = () => setScroll(window.scrollY > 8);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        account(false);
        menu(false);
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  async function signOut() {
    try {
      await change((x) => ({ ...x, session: null }), "Signed out of the demo.");
      account(false);
      r.push("/");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not sign out.");
    }
  }
  return (
    <>
      <a href="#content" className="skip">
        Skip to content
      </a>
      {!admin && (
        <header className={"site-header" + (scrolled ? " scrolled" : "")}>
          <div className="wrap nav-row">
            <Logo />
            <button
              className="icon mobile-nav"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              onClick={() => menu(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
            <nav
              aria-label="Main navigation"
              className={open ? "nav open" : "nav"}
            >
              {nav.map(([n, url]) => (
                <Link
                  onClick={() => menu(false)}
                  key={url}
                  href={url}
                  aria-current={p === url ? "page" : undefined}
                >
                  {n}
                </Link>
              ))}
              <Link onClick={() => menu(false)} href="/my-bookings/">
                My Bookings
              </Link>
            </nav>
            <div className="nav-actions">
              <div className="account">
                <button
                  className="icon"
                  aria-label="Account menu"
                  aria-expanded={acc}
                  onClick={() => account(!acc)}
                >
                  <UserRound size={19} />
                </button>
                {acc && (
                  <div className="dropdown">
                    {ready && d.session ? (
                      <>
                        <b>{d.session.name}</b>
                        {d.session.role === "admin" && (
                          <Link href="/admin/">Open administration</Link>
                        )}
                        <button onClick={signOut}>Sign out</button>
                      </>
                    ) : (
                      <>
                        <Link href="/login/">Demo sign in</Link>
                        <Link href="/register/">Create demo profile</Link>
                      </>
                    )}
                  </div>
                )}
              </div>
              <Link className="button primary header-book" href="/rooms/">
                Book your stay <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </header>
      )}
      <main id="content">
        {problem && (
          <div className="wrap">
            <p className="notice">
              {problem} <Link href="/admin/settings/">Open reset controls</Link>
            </p>
          </div>
        )}
        {children}
      </main>
      {!admin && (
        <footer className="footer">
          <div className="wrap footer-grid">
            <div>
              <Logo light />
              <p>Thoughtful stays on the edge of Palawan.</p>
              <span className="eyebrow">FICTIONAL BOUTIQUE HOTEL</span>
            </div>
            <div>
              <b>Explore</b>
              <Link href="/rooms/">Rooms & suites</Link>
              <Link href="/about/">Our story</Link>
              <Link href="/my-bookings/">My Bookings</Link>
            </div>
            <div>
              <b>Get in touch</b>
              <Link href="/contact/">{hotel.place}</Link>
              <span>{hotel.email}</span>
              <Link href="/contact/#social">
                <Instagram size={15} /> Social information
              </Link>
            </div>
            <div>
              <b>Demo workspace</b>
              <Link href="/login/">Choose a demo role</Link>
              <Link href="/admin/">Administration</Link>
              <span>No real reservations or charges.</span>
            </div>
          </div>
          <div className="wrap footer-note">
            StayEase · Portfolio demonstration{" "}
            <span>Hotel details and testimonials are fictional.</span>
          </div>
        </footer>
      )}
      {toast && (
        <aside className="toast" role="status">
          {toast}
          <button
            className="icon"
            aria-label="Dismiss message"
            onClick={() => notify("")}
          >
            <X size={16} />
          </button>
        </aside>
      )}
    </>
  );
}
