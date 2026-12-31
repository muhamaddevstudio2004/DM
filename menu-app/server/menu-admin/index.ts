// Server side of the panels: what a browser must never be able to do by itself.
//   claim   open an invite link and choose a password (no sign-in; the link is the proof)
//   the rest needs a signed-in developer with the second factor, except "site", which the owner may ask for his own folder
import { FOLDER, github } from "./site.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const pick = (many: string, one: string) => { try { return JSON.parse(Deno.env.get(many)!)["default"] as string; } catch { return Deno.env.get(one)!; } };
const SECRET = pick("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const PUBLIC = pick("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const REPO = "muhamaddevstudio2004/DM";
const MAIL = "@menu.devmuhamad.com";
const ORIGINS = new Set(["https://devmuhamad.com", "https://www.devmuhamad.com"]);
const cors = (req: Request) => ({
  "access-control-allow-origin": ORIGINS.has(req.headers.get("origin") ?? "") ? req.headers.get("origin")! : "https://devmuhamad.com",
  "access-control-allow-headers": "authorization, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS", vary: "origin",
});
class Refusal extends Error { constructor(m: string, public status = 400) { super(m); } }

async function http(path: string, init: RequestInit & { json?: unknown } = {}, key = SECRET, bearer?: string) {
  const headers: Record<string, string> = { apikey: key, "content-type": "application/json", ...(init.headers as Record<string, string>) };
  if (bearer) headers.authorization = `Bearer ${bearer}`; else if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`;
  const r = await fetch(URL_ + path, { ...init, headers, body: init.json === undefined ? init.body : JSON.stringify(init.json) });
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { /* not json */ }
  if (!r.ok) throw new Refusal(d?.message ?? d?.msg ?? d?.error ?? "server", r.status);
  return d;
}
const rpc = (f: string, args: unknown) => http(`/rest/v1/rpc/${f}`, { method: "POST", json: args });
const row = async (id: string) => { const [r] = await http(`/rest/v1/restaurants?id=eq.${encodeURIComponent(id)}&select=id,slug,folder,data,name`); if (!r) throw new Refusal("not_found", 404); return r; };
const uuid = (x: unknown) => { if (typeof x !== "string" || !/^[0-9a-f-]{36}$/.test(x)) throw new Refusal("bad_request"); return x; };
const repo = () => { const t = Deno.env.get("GITHUB_TOKEN"); if (!t) throw new Refusal("github_missing"); return github(t, REPO); };

async function images(prefix: string): Promise<string[]> {
  const out: string[] = [], look = async (p: string) => {
    for (let offset = 0; ; offset += 1000) {
      const l = await http("/storage/v1/object/list/menu", { method: "POST", json: { prefix: p, limit: 1000, offset } });
      for (const f of l) f.id ? out.push(p + "/" + f.name) : await look(p + "/" + f.name);
      if (l.length < 1000) return;
    }
  };
  await look(prefix); return out;
}
async function inTurn<T>(list: T[], lanes: number, job: (x: T) => Promise<unknown>) { const q = [...list]; await Promise.all(Array.from({ length: lanes }, async () => { while (q.length) await job(q.shift()!); })); }

function goodPassword(p: unknown, avoid: string): string {
  if (typeof p !== "string" || p.length < 10 || p.length > 72) throw new Refusal("weak_password");
  const low = p.toLowerCase();
  if (new Set(low).size < 5 || low.includes(avoid) || "01234567890123456789".includes(low) || "abcdefghijklmnopqrstuvwxyz".includes(low)) throw new Refusal("weak_password");
  return p;
}

const actions: Record<string, (b: any, who: { dev: boolean; restaurant: string | null }) => Promise<unknown>> = {
  async create(b, who) {
    if (!who.dev) throw new Refusal("not_allowed", 403);
    const folder = String(b.folder ?? ""), slug = folder.toLowerCase(), id = crypto.randomUUID();
    if (!FOLDER.test(folder)) throw new Refusal("bad_folder");
    const git = repo(); if (!(await git.free(folder))) throw new Refusal("folder_taken");
    let data = b.data;
    if (b.copy) {
      const from = await row(uuid(b.copy)), src = structuredClone(from.data);
      // a second branch starts as a full copy, with its own images, then lives its own life
      await inTurn(await images(from.id), 8, (p) => http("/storage/v1/object/copy", { method: "POST", json: { bucketId: "menu", sourceKey: p, destinationKey: id + p.slice(36) } }));
      data = { ...JSON.parse(JSON.stringify(src).replaceAll(from.id + "/", id + "/")), name: b.data?.name ?? src.name };
      if (b.data?.contact) data.contact = b.data.contact;
    } else data = JSON.parse(JSON.stringify(data ?? {}).replaceAll("{{id}}/", id + "/"));
    await rpc("svc_check", { d: data, r: id });
    if (!b.copy && b.files) {
      for (const [name, f] of Object.entries(b.files as Record<string, { type: string; body: string }>)) {
        if (!/^[a-z0-9]{6,20}\.(webp|png|jpg)$/.test(name) || !/^image\/(webp|png|jpeg)$/.test(f.type)) throw new Refusal("bad_image");
        await http(`/storage/v1/object/menu/${id}/${name}`, { method: "POST", headers: { "content-type": f.type, "cache-control": "max-age=31536000" }, body: Uint8Array.from(atob(f.body), (c) => c.charCodeAt(0)) });
      }
    }
    await http("/rest/v1/restaurants", { method: "POST", json: { id, slug, folder, name: data.name[0], data, paid_until: b.paid_until || null, price: b.price || null } });
    try {
      await http("/rest/v1/versions", { method: "POST", json: { restaurant_id: id, rev: 1, by_dev: true, data } });
      await git.write({ id, slug, folder, data });
    } catch (e) { await http(`/rest/v1/restaurants?id=eq.${id}`, { method: "DELETE" }); await wipe(id); throw e; }
    return { id, slug, folder };
  },
  async remove(b, who) {
    if (!who.dev) throw new Refusal("not_allowed", 403);
    const r = await row(uuid(b.restaurant)); if (b.typed !== r.folder) throw new Refusal("name_differs");
    await repo().remove(r);
    const m = await http(`/rest/v1/members?restaurant_id=eq.${r.id}&select=user_id`);
    await http(`/rest/v1/restaurants?id=eq.${r.id}`, { method: "DELETE" });
    for (const x of m) await http(`/auth/v1/admin/users/${x.user_id}`, { method: "DELETE" });
    await wipe(r.id);
    return { ok: true };
  },
  /** refreshes the folder after the name, logo or colours changed (link preview, app icon) */
  async site(b, who) {
    const r = await row(uuid(b.restaurant)); if (!who.dev && who.restaurant !== r.id) throw new Refusal("not_allowed", 403);
    await repo().write(r); return { ok: true };
  },
  async github(_b, who) {
    if (!who.dev) throw new Refusal("not_allowed", 403);
    if (!Deno.env.get("GITHUB_TOKEN")) return { state: "missing" };
    try { return { state: (await repo().ok()) ? "ok" : "refused" }; } catch { return { state: "refused" }; }
  },
};
async function wipe(id: string) { const all = await images(id); for (let i = 0; i < all.length; i += 500) await http("/storage/v1/object/menu", { method: "DELETE", json: { prefixes: all.slice(i, i + 500) } }); }

async function claim(b: any) {
  const token = String(b.token ?? ""); if (!/^[0-9a-f]{48}$/.test(token)) throw new Refusal("bad_link");
  const dev = b.email !== undefined, mail = String(b.email ?? "").trim().toLowerCase();
  if (dev && (!/^[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/.test(mail) || mail.endsWith(MAIL))) throw new Refusal("bad_email");
  const password = goodPassword(b.password, "pizza");
  const i = await rpc("svc_claim", { token }); if (!i) throw new Refusal("bad_link");
  try {
    if ((i.kind === "dev") !== dev) throw new Refusal(i.kind === "dev" ? "bad_email" : "bad_link");
    const email = dev ? mail : i.slug + MAIL;
    if (i.user) {      // a new password for the same owner; every phone that was signed in is signed out
      await http(`/auth/v1/admin/users/${i.user}`, { method: "PUT", json: { password } }); await rpc("svc_signout", { who: i.user });
    } else {
      await rpc("svc_expect", { mail: email });
      const u = await http("/auth/v1/admin/users", { method: "POST", json: { email, password, email_confirm: true } });
      await rpc("svc_role", { kind: i.kind, who: u.id, r: i.restaurant });
    }
    return { kind: i.kind, email, slug: i.slug };
  } catch (e) { await rpc("svc_unclaim", { token }); throw e; }
}

Deno.serve(async (req: Request) => {
  const h = cors(req), answer = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  if (req.method !== "POST") return answer({ error: "bad_request" }, 405);
  try {
    if (+(req.headers.get("content-length") ?? 0) > 4e6) throw new Refusal("too_big", 413);
    const b = await req.json();
    if (b.do === "claim") return answer(await claim(b));
    const act = Object.hasOwn(actions, b.do) ? actions[b.do] : null; if (!act) throw new Refusal("bad_request");
    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer /, ""); if (jwt.split(".").length !== 3) throw new Refusal("not_allowed", 401);
    const who = await http("/rest/v1/rpc/me", { method: "POST", json: {} }, PUBLIC, jwt);      // the database decides who this is
    return answer(await act(b, who));
  } catch (e) {
    const known = e instanceof Refusal || /^Error: (github_|folder_|bad_|no_templates)/.test(String(e));
    if (!known) console.error(e);
    return answer({ error: known ? (e as Error).message : "server" }, e instanceof Refusal ? e.status : 400);
  }
});
