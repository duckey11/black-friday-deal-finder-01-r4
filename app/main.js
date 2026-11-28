// Deal Radar: state, filtering, routing. Views live in views.js, data in data.js.

import { DEALS, META } from "./data.js";
import { renderList, renderDetail, renderCompare, renderAbout, renderNotFound, pctOff, saved } from "./views.js";

// Products sold at two or more stores in this guide, by deal id.
const COMPARE_GROUPS = [
  { name: "Apple AirPods Pro 3", ids: ["a01", "a67"] },
  { name: "Beats 360 over-ear headphones", ids: ["a03", "a65"] },
  { name: "Sony WH-1000XM6 over-ear headphones", ids: ["h07", "h30"] },
  { name: "Beats Studio Buds+ earbuds", ids: ["h03", "h31"] },
  { name: "Beats Powerbeats Pro 2 earbuds", ids: ["h06", "h32"] },
  { name: "Bose QuietComfort Ultra Earbuds (2nd Gen)", ids: ["h10", "h33"] },
  { name: "Beats Solo 4 wireless headphones", ids: ["h05", "h34"] },
  { name: "Sonos Beam soundbar (2nd Gen)", ids: ["s01", "s16"] },
  { name: "Shark TurboBlade Cool + Heat fan", ids: ["m03", "m04"] },
  { name: "Samsung The Frame TV 65-inch (2025)", ids: ["t02", "t34"] },
  { name: "Nintendo Switch 2 + Mario Kart World Bundle", ids: ["g01", "g18", "g19"] },
  { name: "Apple AirTag 2 (1-pack)", ids: ["a04", "a63"] },
  { name: "11-inch M4 iPad Air, 128GB Wi-Fi", ids: ["a49", "a66"] },
  { name: "Dyson V8 Cyclone cordless vacuum", ids: ["m02", "m05"] },
];

const byId = new Map(DEALS.map((d) => [d.id, d]));

function totals() {
  let sum = 0;
  let deepest = 0;
  let newLow = 0;
  for (const d of DEALS) {
    sum += saved(d);
    deepest = Math.max(deepest, pctOff(d));
    if (d.verdict === "new-low") newLow += 1;
  }
  return {
    count: DEALS.length,
    saved: sum,
    deepest,
    newLow,
    stores: new Set(DEALS.map((d) => d.store)).size,
  };
}

const VERDICT_LABELS = {
  "NEW LOW": "new-low",
  "Strong price": "strong",
  "Routine sale": "routine",
  "Inflated list price": "inflated",
};

const state = {
  q: "",
  category: "All categories",
  store: "All stores",
  minOff: 0,
  verdict: "All verdicts",
  sort: "biggest-saving",
  categories: [...new Set(DEALS.map((d) => d.category))].sort(),
  stores: [...new Set(DEALS.map((d) => d.store))].sort(),
};

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (q && !(d.name + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== "All categories" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (pctOff(d) < state.minOff) return false;
    if (state.verdict !== "All verdicts" && d.verdict !== VERDICT_LABELS[state.verdict]) return false;
    return true;
  });
  const by = {
    "biggest-saving": (a, b) => saved(b) - saved(a),
    "deepest-discount": (a, b) => pctOff(b) - pctOff(a),
    "lowest-price": (a, b) => a.sale - b.sale,
    "highest-price": (a, b) => b.sale - a.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  }[state.sort];
  return list.sort(by);
}

function sameProduct(d) {
  for (const g of COMPARE_GROUPS) {
    if (g.ids.includes(d.id)) return g.ids.map((id) => byId.get(id)).filter(Boolean);
  }
  return [d];
}

function compareGroups() {
  return COMPARE_GROUPS.filter((g) => g.ids.length > 1).map((g) => ({
    name: g.name,
    deals: g.ids.map((id) => byId.get(id)).filter(Boolean),
  }));
}

const app = document.getElementById("app");

function setNav(route) {
  for (const a of document.querySelectorAll("[data-nav]")) {
    a.setAttribute("aria-current", a.dataset.nav === route ? "page" : "false");
    if (a.dataset.nav !== route) a.removeAttribute("aria-current");
  }
}

function render() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/");
  window.scrollTo(0, 0);
  if (parts[0] === "" || parts[0] === undefined) {
    setNav("deals");
    app.innerHTML = renderList(state, applyFilters(), totals());
    bindFilters();
  } else if (parts[0] === "deal" && parts[1]) {
    const d = byId.get(parts[1]);
    setNav("deals");
    app.innerHTML = d ? renderDetail(d, sameProduct(d), DEALS) : renderNotFound();
  } else if (parts[0] === "compare") {
    setNav("compare");
    app.innerHTML = renderCompare(compareGroups());
  } else if (parts[0] === "about") {
    setNav("about");
    app.innerHTML = renderAbout(META, totals());
  } else {
    setNav("deals");
    app.innerHTML = renderNotFound();
  }
}

function bindFilters() {
  const q = document.getElementById("q");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minOff = document.getElementById("minOff");
  const verdict = document.getElementById("verdict");
  const sort = document.getElementById("sort");
  if (!q) return;
  q.addEventListener("input", () => {
    state.q = q.value;
    refreshList();
  });
  category.addEventListener("change", () => {
    state.category = category.value;
    refreshList();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    refreshList();
  });
  minOff.addEventListener("change", () => {
    state.minOff = Number(minOff.value);
    refreshList();
  });
  verdict.addEventListener("change", () => {
    state.verdict = verdict.value;
    refreshList();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    refreshList();
  });
}

function refreshList() {
  // Re-render the list view, keeping the toolbar values intact.
  render();
  const q = document.getElementById("q");
  if (q) {
    q.focus();
    q.setSelectionRange(q.value.length, q.value.length);
  }
}

const toggle = document.getElementById("themeToggle");
function setTheme(mode) {
  document.documentElement.setAttribute("data-theme", mode);
  toggle.textContent = mode === "dark" ? "Light mode" : "Dark mode";
}
toggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(next);
});
if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");

window.addEventListener("hashchange", render);
render();
