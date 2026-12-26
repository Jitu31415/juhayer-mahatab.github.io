// Text and projects come from content.json, which the admin page edits.
const $ = (id) => document.getElementById(id);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// Only web links are allowed, so a bad value can never run as code.
const webLink = (url) => (/^https?:\/\//i.test(url || "") ? url : "");

function link(url, text, title) {
  return el("a", { href: url, textContent: text, ariaLabel: `${text}: ${title}` });
}

function project(p) {
  const code = webLink(p.code), site = webLink(p.site);
  const links = el("p", { className: "links" });
  if (code) links.append(link(code, "View on GitHub", p.title));
  if (site) links.append(link(site, "Open website", p.title));
  if (!code && !site) links.append(el("span", { className: "small", textContent: "Code not online yet" }));
  return el("li", {}, el("h3", { textContent: p.title }), el("p", { textContent: p.text }), links);
}

// Blog text is plain: an empty line starts a new paragraph, and web addresses become links.
function paragraph(text) {
  const parts = text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/);
  return el("p", {}, ...parts.map((part, i) => (i % 2 ? el("a", { href: part, textContent: part }) : part)));
}

function post(p) {
  const id = "post-" + `${p.date}-${p.title}`.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/-$/, "");
  const [first, ...rest] = p.text.trim().split(/\n\s*\n/).map(paragraph);
  const date = new Date(p.date + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const node = el("article", { id }, el("h3", {}, el("a", { href: "#" + id, textContent: p.title })),
    el("time", { className: "small", dateTime: p.date, textContent: date }), first);
  if (rest.length) node.append(el("details", {}, el("summary", { textContent: "Read the rest" }), ...rest));
  return node;
}

// Opens and scrolls to the section or blog post named in the address.
function goToHash() {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  if (target.matches("article")) target.querySelector("details")?.setAttribute("open", "");
  target.scrollIntoView();
}
addEventListener("hashchange", goToHash);

const figures = [
  ["1d-distribution", 560, 417, "One dimension", "10,000 particles step left or right 2,000 times. Where they finish forms a bell curve."],
  ["2d-numpy", 1189, 490, "Two dimensions", "The particles spread out evenly. Their mean squared distance grows in a straight line, which is how diffusion behaves."],
  ["3d-numpy", 1089, 547, "Three dimensions", "The same straight line appears in 3D."],
  ["2d-drift", 563, 413, "Adding a current and gravity", "Steps to the left and down are made more likely, so the whole cloud drifts."],
  ["porosity", 1300, 600, "Adding solid grains", "Grains block part of the lattice while gravity pulls the water down. With half the space open, water sinks about 60 points in 2,000 steps, against 500 with no grains."],
  ["stream-network", 1189, 989, "Paths that merge", "Water starts evenly along the top. Paths that meet join, and thicker lines carry more water."],
];
const moreFigures = [
  ["valley-flow", 790, 812, "Flow down a valley", "Water moves to the lowest neighbouring point of a made-up valley, and splits when there is enough of it."],
  ["1d-sorted-positions", 563, 413, "Final positions in order", "The one-dimensional walk, sorted from left to right."],
  ["1d-numpy", 571, 435, "One dimension with NumPy", "The same result, computed much faster."],
  ["2d-walk", 570, 413, "Two dimensions with plain loops", "Paths on the left, mean squared distance on the right."],
  ["3d-walk", 1182, 1198, "Three dimensions with plain loops", "Paths on the left, mean squared distance on the right."],
];

function figure([file, width, height, title, text]) {
  const src = `assets/groundwater/${file}.png`;
  const img = el("img", { width, height, alt: title, loading: "lazy" });
  img.src = src;
  return el("figure", {}, el("a", { href: src, ariaLabel: `Open full size: ${title}` }, img),
    el("figcaption", {}, el("b", { textContent: title + ". " }), text));
}

$("figures").append(...figures.map(figure));
$("more-figures").append(...moreFigures.map(figure));
$("year").textContent = new Date().getFullYear();

const split = $("split");
const setSplit = () => $("compare").style.setProperty("--x", split.value + "%");
split.addEventListener("input", setSplit);
setSplit();

fetch("content.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((c) => {
    $("intro").textContent = c.intro;
    $("about-text").replaceChildren(...c.about.split(/\n\s*\n/).map((t) => el("p", { textContent: t })));
    $("email").textContent = c.email;
    $("email").href = "mailto:" + c.email;
    $("project-list").replaceChildren(...c.projects.map(project));
    const posts = [...(c.posts || [])].sort((a, b) => b.date.localeCompare(a.date));
    if (posts.length) $("posts").replaceChildren(...posts.map(post));
    goToHash(); // The page grew after loading.
  })
  .catch(() => {
    $("project-list").replaceChildren(el("li", {}, el("p", { textContent: "The project list didn't load." }),
      el("p", { className: "links" }, link("https://github.com/Jitu31415", "See my GitHub", "all projects"))));
  });
