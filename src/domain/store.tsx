"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dbSchema, seed, type Data } from "./model";

export const storageKey = "stayease.demo.v1";
export function readLocal(): { data: Data | null; problem: string } {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { data: null, problem: "" };
    const d = dbSchema.safeParse(JSON.parse(raw));
    return d.success
      ? { data: d.data, problem: "" }
      : {
          data: null,
          problem:
            "Stored demo data is invalid or a different version. Reset the demo to save again.",
        };
  } catch {
    return {
      data: null,
      problem:
        "Browser storage is unavailable or data is unreadable. Reset the demo or check browser settings.",
    };
  }
}
function persist(d: Data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(d));
  } catch {
    throw Error(
      "Could not save to this browser. Check site storage settings and try again.",
    );
  }
}
type State = {
  d: Data;
  ready: boolean;
  problem: string;
  toast: string;
  notify: (s: string) => void;
  reset: () => Promise<void>;
  mutate: <T>(
    fn: (d: Data) => { next: Data; result: T },
    message?: string,
  ) => Promise<T>;
  change: (fn: (d: Data) => Data, message?: string) => Promise<void>;
};
const C = createContext<State | null>(null);
async function lock<T>(fn: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(storageKey, () => fn());
  return fn();
}
export function Provider({ children }: { children: ReactNode }) {
  const [d, setD] = useState(seed),
    [ready, setReady] = useState(false),
    [problem, setProblem] = useState(""),
    [toast, notify] = useState("");
  useEffect(() => {
    const refresh = () => {
      const r = readLocal();
      setD(r.data || seed());
      setProblem(r.problem);
      setReady(true);
    };
    refresh();
    const listener = (e: StorageEvent) => {
      if (e.key === storageKey || e.key === null) refresh();
    };
    addEventListener("storage", listener);
    return () => removeEventListener("storage", listener);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => notify(""), 4300);
    return () => clearTimeout(id);
  }, [toast]);
  const mutate: State["mutate"] = async (fn, message) =>
    lock(() => {
      const saved = readLocal();
      if (saved.problem) throw Error(saved.problem);
      const updated = fn(saved.data || d);
      persist(updated.next);
      setD(updated.next);
      if (message) notify(message);
      return updated.result;
    });
  return (
    <C.Provider
      value={{
        d,
        ready,
        problem,
        toast,
        notify,
        mutate,
        change: (fn, msg) =>
          mutate((x) => ({ next: fn(x), result: undefined }), msg),
        reset: () =>
          lock(() => {
            const initial = seed();
            persist(initial);
            setD(initial);
            setProblem("");
            notify("Demo data reset.");
          }),
      }}
    >
      {children}
    </C.Provider>
  );
}
const listenForHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const empty: Data = {
  version: 1,
  units: [],
  bookings: [],
  users: [],
  session: null,
};
export function useStay() {
  const v = useContext(C);
  const hydrated = useSyncExternalStore(
    listenForHydration,
    clientSnapshot,
    serverSnapshot,
  );
  if (!v) throw Error("StayEase provider not loaded");
  // Each streamed route hydrates against a stable snapshot, even if the root provider
  // loaded localStorage while the route's suspense boundary was still pending.
  return hydrated
    ? v
    : { ...v, d: empty, ready: false, problem: "", toast: "" };
}
