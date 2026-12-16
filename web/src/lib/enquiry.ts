import type { Enquiry } from "@/types/commerce";

/** Shared limits and checks, used by the form and by the server. */
export const LIMITS = { files: 4, bytes: 5 * 1024 * 1024, text: 4000 };
export const FILE_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

export function validate(e: Enquiry) {
  const err: Partial<Record<keyof Enquiry, string>> = {};
  if (e.name.trim().length < 2) err.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.email.trim())) err.email = "Enter an email address like name@club.com.";
  if (e.phone.trim() && e.phone.replace(/\D/g, "").length < 7) err.phone = "Enter a full phone number, or leave this empty.";
  if (!e.message.trim() && !e.summary.trim()) err.message = "Tell us what you need.";
  return err;
}
