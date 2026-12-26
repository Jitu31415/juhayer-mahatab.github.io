// Everything private is protected by GitHub, not by this page: without a valid token there is nothing to show.
const OWNER = "Jitu31415";
const SITE_REPO = "juhayer-mahatab.github.io";
const PRIVATE_REPO = "portfolio-private";
const API = "https://api.github.com";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

let token = sessionStorage.getItem("admin-token") || "";
let site = null;   // { data, sha } of content.json
let notes = null;  // { data, sha } of notes.json in the private repo
let nextId = 0;
const unsaved = { site: false, notes: false };

function say(text, bad = false) {
  $("status").textContent = text;
  $("status").className = bad ? "bad" : "";
}

async function github(path, options = {}) {
  let r;
  try {
    r = await fetch(API + path, {
      ...options,
      cache: "no-store",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    });
  } catch {
    throw new Error("Couldn't reach GitHub. Check your connection.");
  }
  if (r.ok) return r.json();
  const error = new Error({
    401: "GitHub didn't accept that token. It may be wrong or expired.",
    403: "The token isn't allowed to do that. It needs Contents: Read and write.",
    404: "GitHub couldn't find that, or the token has no access to it.",
    409: "This was changed somewhere else since you opened it. Copy your text, reload the page and try again.",
  }[r.status] || `GitHub returned an error (${r.status}).`);
  error.status = r.status;
  throw error;
}

const decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const encode = (text) => btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(""));

async function readJson(repo, path) {
  const file = await github(`/repos/${OWNER}/${repo}/contents/${path}`);
  return { data: JSON.parse(decode(file.content)), sha: file.sha };
}

async function writeJson(repo, path, file, message) {
  const body = { message, content: encode(JSON.stringify(file.data, null, 2) + "\n") };
  if (file.sha) body.sha = file.sha;
  const r = await github(`/repos/${OWNER}/${repo}/contents/${path}`, { method: "PUT", body: JSON.stringify(body) });
  file.sha = r.content.sha;
}

// Runs one action at a time, with its button disabled, and always reports the result.
async function run(button, busy, action) {
  if (button) button.disabled = true;
  say(busy);
  try { say((await action()) || ""); } catch (e) { say(e.message, true); }
  if (button) button.disabled = false;
}

function field(label, value, onInput, rows, type = "text") {
  const id = "field-" + nextId++;
  const input = rows ? el("textarea", { id, rows, value }) : el("input", { id, type, value });
  input.addEventListener("input", () => onInput(input.value));
  return [el("label", { htmlFor: id, textContent: label }), input];
}

function card(list, i, kind, redraw, ...fields) {
  const name = list[i].title || "untitled";
  const button = (text, disabled, act) => {
    const b = el("button", { type: "button", className: "plain", textContent: text, disabled, ariaLabel: `${text}: ${name}` });
    b.addEventListener("click", () => { if (act() !== false) { unsaved[kind] = true; redraw(); } });
    return b;
  };
  const swap = (a, b) => { [list[a], list[b]] = [list[b], list[a]]; };
  return el("fieldset", {}, ...fields.flat(), el("div", { className: "bar" },
    ...("date" in list[i] ? [] : [ // The site sorts blog posts by date.
      button("Move up", i === 0, () => swap(i, i - 1)),
      button("Move down", i === list.length - 1, () => swap(i, i + 1))]),
    button("Delete", false, () => confirm(`Delete "${name}"?`) && void list.splice(i, 1))));
}

function drawNotes() {
  const list = notes.data.notes;
  const set = (n, key) => (v) => { n[key] = v; unsaved.notes = true; };
  $("notes").replaceChildren(...list.map((n, i) => card(list, i, "notes", drawNotes,
    field("Title", n.title, set(n, "title")), field("Note", n.text, set(n, "text"), 6))));
  if (!list.length) $("notes").append(el("p", { textContent: "No notes yet." }));
}

function drawProjects() {
  const list = site.data.projects;
  const set = (p, key) => (v) => { p[key] = v; unsaved.site = true; };
  $("projects").replaceChildren(...list.map((p, i) => card(list, i, "site", drawProjects,
    field("Title", p.title, set(p, "title")), field("Description", p.text, set(p, "text"), 3),
    field("GitHub link", p.code, set(p, "code")), field("Website link", p.site, set(p, "site")))));
}

function drawPosts() {
  const list = site.data.posts;
  const set = (p, key) => (v) => { p[key] = v; unsaved.site = true; };
  $("posts").replaceChildren(...list.map((p, i) => card(list, i, "site", drawPosts,
    field("Title", p.title, set(p, "title")), field("Date", p.date, set(p, "date"), 0, "date"),
    field("Post", p.text, set(p, "text"), 12))));
  if (!list.length) $("posts").append(el("p", { textContent: "No posts yet." }));
}

async function loadSite() {
  site = await readJson(SITE_REPO, "content.json");
  for (const key of ["intro", "about", "email"]) $("f-" + key).value = site.data[key];
  site.data.posts ||= [];
  drawProjects();
  drawPosts();
}

async function loadNotes() {
  $("notes-setup").hidden = $("notes-body").hidden = true;
  let problem = "";
  try {
    const repo = await github(`/repos/${OWNER}/${PRIVATE_REPO}`);
    if (repo.private !== true) problem = "The repo portfolio-private is public, so notes are switched off. Make it private first.";
  } catch (e) {
    if (e.status !== 404) throw e;
    problem = "Private notes aren't set up yet.";
  }
  if (problem) {
    $("notes-problem").textContent = problem;
    $("notes-setup").hidden = false;
    return;
  }
  try {
    notes = await readJson(PRIVATE_REPO, "notes.json");
  } catch (e) {
    if (e.status !== 404) throw e;
    notes = { data: { notes: [] }, sha: "" };
  }
  drawNotes();
  $("notes-body").hidden = false;
}

async function open() {
  const user = await github("/user");
  if (user.login !== OWNER) throw new Error("That token belongs to a different GitHub account.");
  await loadSite();
  sessionStorage.setItem("admin-token", token);
  $("sign-in").hidden = true;
  $("panel").hidden = $("sign-out").hidden = false;
  await loadNotes();
}

function forget() {
  token = "";
  sessionStorage.removeItem("admin-token");
}

$("sign-in").addEventListener("submit", (e) => {
  e.preventDefault();
  token = $("token").value.trim();
  $("token").value = "";
  run(e.submitter, "Signing in…", () => open().catch((error) => {
    if ($("panel").hidden) forget();
    throw error;
  }));
});

$("sign-out").addEventListener("click", () => {
  if ((unsaved.site || unsaved.notes) && !confirm("You have unsaved changes. Sign out anyway?")) return;
  unsaved.site = unsaved.notes = false;
  forget();
  location.reload(); // Clears everything private from the page.
});

for (const tab of document.querySelectorAll("[data-tab]")) {
  tab.addEventListener("click", () => {
    for (const t of document.querySelectorAll("[data-tab]")) {
      t.setAttribute("aria-pressed", t === tab);
      $("tab-" + t.dataset.tab).hidden = t !== tab;
    }
    say("");
  });
}

for (const key of ["intro", "about", "email"]) {
  $("f-" + key).addEventListener("input", (e) => { site.data[key] = e.target.value; unsaved.site = true; });
}

$("notes-retry").addEventListener("click", (e) => run(e.target, "Checking…", loadNotes));
$("add-note").addEventListener("click", () => {
  notes.data.notes.unshift({ title: "", text: "" });
  unsaved.notes = true;
  drawNotes();
  $("notes").querySelector("input").focus();
});
$("save-notes").addEventListener("click", (e) => run(e.target, "Saving…", async () => {
  // Checked again right before saving, in case the repo was made public meanwhile.
  if ((await github(`/repos/${OWNER}/${PRIVATE_REPO}`)).private !== true) throw new Error("Not saved: portfolio-private is public. Make it private first.");
  await writeJson(PRIVATE_REPO, "notes.json", notes, "Update notes");
  unsaved.notes = false;
  return "Notes saved.";
}));

$("add-project").addEventListener("click", () => {
  site.data.projects.unshift({ title: "", text: "", code: "", site: "" });
  unsaved.site = true;
  drawProjects();
  $("projects").querySelector("input").focus();
});
$("add-post").addEventListener("click", () => {
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  site.data.posts.unshift({ title: "", date: today, text: "" });
  unsaved.site = true;
  drawPosts();
  $("posts").querySelector("input").focus();
});
$("find-repos").addEventListener("click", (e) => run(e.target, "Looking for repos…", async () => {
  const repos = await github(`/users/${OWNER}/repos?per_page=100&sort=created`);
  const have = new Set(site.data.projects.map((p) => p.code.toLowerCase().replace(/\/$/, "")));
  const missing = repos.filter((r) => !r.private && !r.fork && !have.has(r.html_url.toLowerCase()));
  if (!missing.length) return "All your public repos are already listed.";
  site.data.projects.push(...missing.map((r) => ({ title: r.name, text: r.description || "", code: r.html_url, site: r.homepage || "" })));
  unsaved.site = true;
  drawProjects();
  return `Added ${missing.length} at the end of the list. Check the text, then publish.`;
}));
const publish = (e) => run(e.target, "Publishing…", async () => {
  if (site.data.posts.some((p) => !p.title.trim() || !p.text.trim() || !p.date)) throw new Error("Give every blog post a title, a date and some text first.");
  if (site.data.projects.some((p) => !p.title.trim())) throw new Error("Give every project a title first.");
  if (site.data.projects.some((p) => [p.code, p.site].some((u) => u && !/^https?:\/\//i.test(u)))) throw new Error("Links must start with https://");
  await writeJson(SITE_REPO, "content.json", site, "Update site content from the admin page");
  unsaved.site = false;
  return "Published. The site updates in about a minute.";
});
for (const button of document.querySelectorAll(".publish")) button.addEventListener("click", publish);

addEventListener("beforeunload", (e) => { if (unsaved.site || unsaved.notes) e.preventDefault(); });

if (token) run(null, "Signing in…", () => open().catch((e) => { if (e.status === 401) forget(); throw e; }));
