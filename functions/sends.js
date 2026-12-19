import { getStore } from "@netlify/blobs";
import webpush from "web-push";
export default async (req) => {
  if (req.headers.get("x-secret") !== process.env.SEND_SECRET) return new Response("no", { status: 401 });
  const { game, title, body } = await req.json();
  webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const store = getStore("subs");
  const { blobs } = await store.list();
  let sent = 0;
  for (const b of blobs) {
    const rec = await store.get(b.key, { type: "json" });
    if (!rec || !rec.games.includes(game)) continue;
    try { await webpush.sendNotification(rec.sub, JSON.stringify({ title, body })); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await store.delete(b.key); }
  }
  return Response.json({ sent });
};
export const config = { path: "/api/send" };
