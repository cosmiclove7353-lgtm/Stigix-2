export type EnquiryResult = { ok: true; ref: string; mode: "sandbox" | "stored" | "delivered" } | { ok: false; error: string; fields?: Record<string, string> };

/** Sends a request to the STIGIX API through this site's own /api path. */
export async function sendEnquiry(data: FormData): Promise<EnquiryResult> {
  const res = await fetch("/api/enquiries/", { method: "POST", body: data });
  return res.json();
}
