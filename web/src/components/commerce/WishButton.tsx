"use client";
import { Icon } from "@/components/ui/Icon";
import { actions, useStore } from "@/stores/storefront";

export function WishButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const on = useStore((s) => s.wish).includes(slug);
  return (
    <button type="button" className={`wish ${on ? "on" : ""} ${className}`} aria-pressed={on} aria-label={`${on ? "Remove" : "Save"} ${name} ${on ? "from" : "to"} wishlist`} onClick={() => actions.wish(slug)}>
      <Icon n="heart" />
    </button>
  );
}
