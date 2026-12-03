"use client";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import Link from "next/link";
export function Heading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <header className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {body && <p>{body}</p>}
    </header>
  );
}
export function Empty({
  title,
  message,
  action,
  href,
}: {
  title: string;
  message: string;
  action?: string;
  href?: string;
}) {
  return (
    <div className="empty">
      <span className="eyebrow">STAYEASE</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {action && href && (
        <Button asChild>
          <Link href={href}>{action}</Link>
        </Button>
      )}
    </div>
  );
}
export function Dialog({
  title,
  children,
  close,
  className = "",
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={className}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button className="icon" aria-label="Close dialog" onClick={close}>
          <X size={19} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export const Badge = ({ value }: { value: string }) => (
  <span className={"badge " + value.toLowerCase().replaceAll(" ", "-")}>
    {value}
  </span>
);
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}
