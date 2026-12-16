export type BagItem = {
  id: string; slug: string; size: string; qty: number; colour: string;
  kit?: { title: string; summary: string[] };
};
export type Profile = { name: string; email: string; phone: string; team: string };
export type SentRequest = { ref: string; date: string; kind: string; items: number; delivery: "sandbox" | "email" | "delivered" };

export type Enquiry = { kind: string; name: string; email: string; phone: string; team: string; message: string; summary: string };
