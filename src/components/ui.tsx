import { ButtonHTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-card p-8 shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-accent before:via-gold before:to-accent ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const base =
    "rounded-lg px-4 py-3 text-sm font-bold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none cursor-pointer";
  const styles = {
    primary:
      "bg-gradient-to-br from-accent to-pine text-white shadow-[0_4px_14px_-4px_rgba(22,56,38,0.55)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(22,56,38,0.6)] hover:from-[#357a50] hover:to-pine active:translate-y-0",
    secondary:
      "bg-card border border-border text-ink hover:border-gold hover:bg-gold-light hover:-translate-y-0.5",
    ghost: "bg-transparent text-accent hover:underline",
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-border bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-border bg-white px-3.5 py-3 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-accent ${props.className ?? ""}`}
    />
  );
}

export function Label({ children, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label {...props} className="text-[13px] font-semibold text-ink">
      {children}
    </label>
  );
}

export function FieldError({ children }: { children?: string | null }) {
  if (!children) return null;
  return <p className="text-sm text-red-600">{children}</p>;
}

function SnowflakeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 2v20M4.2 6.5l15.6 11M4.2 17.5l15.6-11" />
        <path d="M12 2l-2 2.3M12 2l2 2.3M12 22l-2-2.3M12 22l2-2.3" />
        <path d="M4.2 6.5l3 .4M4.2 6.5l.6-2.9M19.8 17.5l-3-.4M19.8 17.5l-.6 2.9" />
        <path d="M19.8 6.5l-3 .4M19.8 6.5l-.6-2.9M4.2 17.5l3-.4M4.2 17.5l.6 2.9" />
      </g>
    </svg>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light px-3 py-1 text-xs font-bold uppercase tracking-wide text-gold">
      <SnowflakeIcon />
      {children}
    </span>
  );
}
