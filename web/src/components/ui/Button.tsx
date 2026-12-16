import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** Button whose fill rises in lanes while its arrow runs through. */
export function Btn({ href, kind = "solid", children, className = "", ...rest }: { href?: string; kind?: "solid" | "line" | "light"; children: ReactNode } & ComponentProps<"button">) {
  const cls = `btn btn-${kind} ${className}`;
  const inner = <><span className="btn-t">{children}</span><span className="btn-a" aria-hidden="true"><Icon n="arrow" /><Icon n="arrow" /></span></>;
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button type="button" className={cls} {...rest}>{inner}</button>;
}
