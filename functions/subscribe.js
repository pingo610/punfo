import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
export default async (req) => {
  if (req.method === "GET") return Response.json({ key: process.env.VAPID_PUBLIC });
  const { sub, games } = await req.json();
  if (!sub?.endpoint) return new Response("bad", { status: 400 });
  const id = createHash("sha256").update(sub.endpoint).digest("hex").slice(0, 40);
  await getStore("subs").setJSON(id, { sub, games: games || [] });
  return Response.json({ ok: true });
};
export const config = { path: "/api/subscribe" };
