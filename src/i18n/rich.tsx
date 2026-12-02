import { Fragment, type ReactNode } from "react";

// "a **b** c" -> a <strong class>b</strong> c. Keeps bold inside dictionary strings.
export function rich(s: string, className?: string): ReactNode[] {
  return s.split("**").map((p, i) =>
    i % 2 ? <strong key={i} className={className}>{p}</strong> : <Fragment key={i}>{p}</Fragment>,
  );
}
