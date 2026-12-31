// The small folder every restaurant has in the repository. Templates live in menu-app/folder.
export const PHOTOS = "https://ofhecgnugfphvripfapj.supabase.co/storage/v1/object/public/menu/";
export const SITE = "https://devmuhamad.com/";
export const FOLDER = /^[A-Za-z0-9][A-Za-z0-9-]{1,30}$/;
type Menu = Record<string, any>;
type Files = Record<string, string>;

const html = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const json = (s: unknown) => JSON.stringify(String(s ?? "")).slice(1, -1);
const night = (h: string) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.5).toString(16).padStart(2, "0")).join("");

export function fill(t: { index: string; manifest: string; sw: string }, r: { id: string; slug: string; folder: string; data: Menu }): Files {
  const d = r.data, url = SITE + r.folder + "/", en = d.name[2] || d.name[0];
  const pic = (ref: string, own: string) => ref ? PHOTOS + ref : own;      // only Hi Pizza has its own files in img/brand
  const v: Record<string, string> = {
    slug: r.slug, name: d.name[0], slogan: d.slogan[0], theme: d.theme.join(","), video: d.options?.video === false ? "0" : "1",
    main: d.theme[1], dark: night(d.theme[2]), english: en, title: "MENU " + en.toUpperCase(), url,
    logo: pic(d.logo, "img/brand/logo.svg?v=2"), icon: pic(d.icon, "img/brand/icon-512.png?v=2"), touch: pic(d.icon, "img/brand/icon-180.png?v=2"),
    mask: pic(d.icon, "img/brand/icon-maskable.png?v=2"), og: pic(d.og, url + "img/brand/og.jpg?v=2"),
  };
  const put = (s: string, safe: (x: unknown) => string) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => safe(v[k]));
  return {
    "index.html": put(t.index, html), "manifest.webmanifest": put(t.manifest, json), "sw.js": put(t.sw, json),
    "menu.json": JSON.stringify(d, null, 1) + "\n", ".menu": r.id + "\n",
  };
}

/** Writes or removes exactly one restaurant folder, in one commit. Never touches anything else in the repository. */
export function github(token: string, repo: string, send: typeof fetch = fetch) {
  const call = async (path: string, method = "GET", body?: unknown) => {
    const r = await send(`https://api.github.com/repos/${repo}${path}`, {
      method, body: body ? JSON.stringify(body) : undefined,
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "devmuhamad-menus" },
    });
    if (r.status === 404 && method === "GET") return null;
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? "github_refused" : `github_${r.status}`);
    return r.status === 204 ? null : await r.json();
  };
  const head = async () => {
    const ref = await call("/git/ref/heads/main"); if (!ref) throw new Error("github_refused");
    const commit = await call(`/git/commits/${ref.object.sha}`);
    const root = await call(`/git/trees/${commit.tree.sha}`);
    return { sha: ref.object.sha as string, tree: commit.tree.sha as string, root: root.tree as { path: string; type: string; sha: string }[] };
  };
  const text = async (sha: string) => new TextDecoder().decode(Uint8Array.from(atob((await call(`/git/blobs/${sha}`)).content.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const inside = async (sha: string) => (await call(`/git/trees/${sha}?recursive=1`)).tree.filter((x: any) => x.type === "blob") as { path: string; sha: string }[];
  const commit = async (h: { sha: string; tree: string }, tree: unknown[], message: string) => {
    const t = await call("/git/trees", "POST", { base_tree: h.tree, tree });
    const c = await call("/git/commits", "POST", { message, tree: t.sha, parents: [h.sha] });
    await call("/git/refs/heads/main", "PATCH", { sha: c.sha, force: false });
  };
  /** the folder belongs to this restaurant only if its .menu file holds this restaurant's id */
  const mine = async (h: Awaited<ReturnType<typeof head>>, folder: string, id: string) => {
    const e = h.root.find((x) => x.path.toLowerCase() === folder.toLowerCase());
    if (!e) return null;
    if (e.type !== "tree" || e.path !== folder) throw new Error("folder_taken");
    const files = await inside(e.sha), mark = files.find((f) => f.path === ".menu");
    if (!mark || (await text(mark.sha)).trim() !== id) throw new Error("folder_taken");
    return files;
  };
  const again = async <T>(job: () => Promise<T>) => { for (let n = 0; ; n++) try { return await job(); } catch (e) { if (n > 2 || !/github_(409|422)/.test(String(e))) throw e; await new Promise((r) => setTimeout(r, 700 * (n + 1))); } };
  return {
    write: (r: { id: string; slug: string; folder: string; data: Menu }) => again(async () => {
      if (!FOLDER.test(r.folder) || r.folder === "menu-app") throw new Error("bad_folder");
      const h = await head(), had = await mine(h, r.folder, r.id);
      const app = h.root.find((x) => x.path === "menu-app" && x.type === "tree"); if (!app) throw new Error("no_templates");
      const all = await inside(app.sha), get = (n: string) => { const f = all.find((x) => x.path === "folder/" + n); if (!f) throw new Error("no_templates"); return text(f.sha); };
      const [index, manifest, sw] = await Promise.all([get("index.html"), get("manifest.webmanifest"), get("sw.js")]);
      const files = fill({ index, manifest, sw }, r);
      await commit(h, Object.entries(files).map(([p, content]) => ({ path: `${r.folder}/${p}`, mode: "100644", type: "blob", content })), `Menu: ${had ? "update" : "create"} ${r.folder}`);
    }),
    remove: (r: { id: string; folder: string }) => again(async () => {
      if (!FOLDER.test(r.folder) || r.folder === "menu-app") throw new Error("bad_folder");
      const h = await head(), files = await mine(h, r.folder, r.id); if (!files) return;
      await commit(h, files.map((f) => ({ path: `${r.folder}/${f.path}`, mode: "100644", type: "blob", sha: null })), `Menu: remove ${r.folder}`);
    }),
    free: async (folder: string) => !(await head()).root.some((x) => x.path.toLowerCase() === folder.toLowerCase()),
    ok: async () => { const r = await call(""); return !!r?.permissions?.push; },
  };
}
