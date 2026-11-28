// Deal Radar views: pure render functions. main.js owns state and routing.

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pctOff(d) {
  return Math.round((1 - d.sale / d.was) * 100);
}

export function saved(d) {
  return d.was - d.sale;
}

const VERDICT_LABEL = {
  "new-low": "NEW LOW",
  strong: "Strong price",
  routine: "Routine sale",
  inflated: "Inflated list price",
};

export function verdictBadge(d) {
  return `<span class="verdict ${d.verdict}">${VERDICT_LABEL[d.verdict]}</span>`;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(d) {
  return `<article class="card">
    <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
    <div class="meta-row">
      <span class="chip">${esc(d.store)}</span>
      <span class="chip">${esc(d.category)}</span>
      ${verdictBadge(d)}
    </div>
    <div class="price-row">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">${pctOff(d)}% off</span>
    </div>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="evidence">${esc(d.evidence)}</p>
    <p class="source">Price read 28 Nov 2026 &middot; ${esc(d.source)}</p>
    <div class="actions">
      <a class="btn primary" href="${esc(d.url)}" target="_blank" rel="noopener" aria-label="Buy at ${esc(d.store)} (opens in new tab)">Buy at ${esc(d.store)}</a>
      <a class="btn" href="#/deal/${d.id}">Details</a>
    </div>
  </article>`;
}

export function renderList(state, deals, totals) {
  const opts = (values, current) =>
    values.map((v) => `<option value="${esc(v)}"${v === current ? " selected" : ""}>${esc(v)}</option>`).join("");
  const cats = ["All categories", ...state.categories];
  const stores = ["All stores", ...state.stores];
  const verdicts = ["All verdicts", "NEW LOW", "Strong price", "Routine sale", "Inflated list price"];
  const sorts = [
    ["biggest-saving", "Biggest saving first"],
    ["deepest-discount", "Deepest discount first"],
    ["lowest-price", "Lowest price first"],
    ["highest-price", "Highest price first"],
    ["name", "Name A to Z"],
  ];
  const discounts = ["0", "20", "30", "40", "50"];
  return `<section class="hero">
    <h1>Deal Radar: ${totals.count} Black Friday deals checked on 28 Nov 2026, with an honest verdict on every price</h1>
    <p class="lede">Every deal below was read from the store or a deals source that names the store, on the evening of 28 Nov 2026. Each one carries its sale price, its usual price, its discount, when it was checked, and a verdict on whether it is really a deal.</p>
    <div class="stats">
      <div class="stat"><b>${totals.count}</b><span>deals checked</span></div>
      <div class="stat"><b>${money(totals.saved)}</b><span>combined saving</span></div>
      <div class="stat"><b>${totals.deepest}%</b><span>deepest discount</span></div>
      <div class="stat"><b>${totals.newLow}</b><span>new all-time lows</span></div>
      <div class="stat"><b>${totals.stores}</b><span>stores covered</span></div>
    </div>
    <p class="checked-line">Prices read 28 Nov 2026 (WIB). A deal appears here only when a source showed that store and that price. See <a href="#/about">About &amp; method</a> for the full list of sources.</p>
  </section>
  <form class="toolbar" id="filters" onsubmit="return false">
    <label class="search">Search
      <input type="search" id="q" value="${esc(state.q)}" placeholder="Try AirPods, OLED, Dyson, vacuum..." autocomplete="off">
    </label>
    <label class="grow">Category
      <select id="category">${opts(cats, state.category)}</select>
    </label>
    <label class="grow">Store
      <select id="store">${opts(stores, state.store)}</select>
    </label>
    <label class="grow">Min. discount
      <select id="minOff">${discounts.map((v) => `<option value="${v}"${v === String(state.minOff) ? " selected" : ""}>${v === "0" ? "Any discount" : v + "% or more"}</option>`).join("")}</select>
    </label>
    <label class="grow">Verdict
      <select id="verdict">${opts(verdicts, state.verdict)}</select>
    </label>
    <label class="grow">Sort
      <select id="sort">${sorts.map(([v, label]) => `<option value="${v}"${v === state.sort ? " selected" : ""}>${label}</option>`).join("")}</select>
    </label>
  </form>
  <p class="result-count">${deals.length} of ${totals.count} deals shown</p>
  ${deals.length ? `<div class="deal-grid">${deals.map(dealCard).join("")}</div>` : `<div class="empty"><p>No deals match those filters. Try clearing the search or lowering the minimum discount.</p></div>`}`;
}

export function renderDetail(d, sameProduct, allDeals) {
  const others = sameProduct.filter((x) => x.id !== d.id);
  const history = (d.history || [])
    .map(([date, price]) => `<li><span>${esc(date)}</span><b>${money(price)}</b></li>`)
    .join("");
  return `<a class="back-link" href="#/">&larr; Back to all deals</a>
  <article class="detail">
    <h1>${esc(d.name)}</h1>
    <div class="meta-row">
      <span class="chip">${esc(d.store)}</span>
      <span class="chip">${esc(d.category)}</span>
      ${verdictBadge(d)}
    </div>
    <div class="price-row">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">${pctOff(d)}% off</span>
      <span class="save">You save ${money(saved(d))}</span>
    </div>
    <p class="evidence">${esc(d.evidence)}</p>
    <table class="fact-table">
      <tr><th>Store</th><td>${esc(d.store)}</td></tr>
      <tr><th>Category</th><td>${esc(d.category)}</td></tr>
      <tr><th>Sale price</th><td>${money(d.sale)}</td></tr>
      <tr><th>Usual price</th><td>${money(d.was)}</td></tr>
      <tr><th>Discount</th><td>${pctOff(d)}% (${money(saved(d))} off)</td></tr>
      <tr><th>Price checked</th><td>28 Nov 2026, evening (WIB)</td></tr>
      <tr><th>Source</th><td>${esc(d.source)}</td></tr>
      <tr><th>Store link</th><td><a href="${esc(d.url)}" target="_blank" rel="noopener">Open at ${esc(d.store)}</a></td></tr>
    </table>
    ${d.history ? `<h2>Price history</h2><ul class="history">${history}</ul><p class="source">Earlier prices are the ones the same sources reported on those dates. No price here is guessed.</p>` : ""}
    ${others.length ? `<h2>Same product at other stores</h2>
    <table class="compare-table">
      <tr><th>Store</th><th>Price</th><th>Usual</th><th>Discount</th><th></th></tr>
      ${[d, ...others].sort((a, b) => a.sale - b.sale).map((x, i) => `<tr><td>${esc(x.store)}</td><td class="${i === 0 ? "best" : ""}">${money(x.sale)}</td><td>${money(x.was)}</td><td>${pctOff(x)}% off</td><td><a href="#/deal/${x.id}">Details</a></td></tr>`).join("")}
    </table>
    <p class="source">The cheapest listing is marked in bold. Compare the full list on the <a href="#/compare">Compare prices</a> page.</p>` : `<p class="source">No other store in this guide lists the same product at a checked price. See the <a href="#/compare">Compare prices</a> page for every product sold at two or more stores.</p>`}
    <div class="actions"><a class="btn primary" href="${esc(d.url)}" target="_blank" rel="noopener">Buy at ${esc(d.store)}</a></div>
  </article>`;
}

export function renderCompare(groups) {
  const rows = groups
    .map((g) => {
      const sorted = [...g.deals].sort((a, b) => a.sale - b.sale);
      const best = sorted[0];
      return `<h2>${esc(g.name)}</h2>
      <table class="compare-table">
        <tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>Verdict</th><th></th></tr>
        ${sorted.map((d, i) => `<tr>
          <td>${esc(d.store)}</td>
          <td class="${i === 0 ? "best" : ""}">${money(d.sale)}${i === 0 ? " (cheapest)" : ""}</td>
          <td>${money(d.was)}</td>
          <td>${pctOff(d)}% off</td>
          <td>${VERDICT_LABEL[d.verdict]}</td>
          <td><a href="#/deal/${d.id}">Details</a> &middot; <a href="${esc(d.url)}" target="_blank" rel="noopener">Store</a></td>
        </tr>`).join("")}
      </table>
      <p class="source">Cheapest: ${esc(best.store)} at ${money(best.sale)}. All prices read 28 Nov 2026.</p>`;
    })
    .join("");
  return `<section class="panel">
    <h1>Compare prices across stores</h1>
    <p>These products are listed at two or more stores in this guide, each with a price read on 28 Nov 2026. The same product can cost a different amount at each store, and the cheapest listing is marked on every table.</p>
    ${rows}
  </section>`;
}

export function renderAbout(meta, totals) {
  return `<section class="panel">
    <h1>About &amp; method</h1>
    <p>Deal Radar is a Black Friday deal finder. It lists ${totals.count} deals across ${totals.stores} stores, each with its product, its store, a link to the product at that store, its sale price, its usual price, its discount, and when its price was checked.</p>
    <h2>How a deal gets in</h2>
    <ol>
      <li>An agent reads the price at the store, or in a deals source that names the store.</li>
      <li>The product, store, sale price and usual price must all appear in that source. Anything unverified is left out.</li>
      <li>The discount is computed from the two prices, never typed in by hand.</li>
      <li>Every deal carries its source and the evening of 28 Nov 2026 as its check time.</li>
    </ol>
    <h2>What the verdict means</h2>
    <div class="legend">
      <div><span class="verdict new-low">NEW LOW</span><span>The lowest price the source has ever tracked for this product.</span></div>
      <div><span class="verdict strong">Strong price</span><span>A real cut of 15% or more, or a large dollar saving on a flagship item.</span></div>
      <div><span class="verdict routine">Routine sale</span><span>A genuine discount, but a small one, under 15% or a few dollars.</span></div>
      <div><span class="verdict inflated">Inflated list price</span><span>The sale price is fair, but the headline discount leans on an inflated reference price, such as a manufacturer's estimate or an old list price.</span></div>
    </div>
    <h2>Sources</h2>
    <ul>${meta.sources.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    <h2>Honest limits</h2>
    <p>Prices change during Black Friday. A deal listed here was live when it was read; it can sell out or move before you open the store page. Carrier phone offers that depend on a trade-in, a new line or monthly bill credits are not listed, because their price is not a single number. Gift-card deals are shown at face value. This site loads nothing from any other origin: every deal, style and script is a file in this site.</p>
    <p><a href="#/">Back to all deals</a></p>
  </section>`;
}

export function renderNotFound() {
  return `<section class="panel"><h1>Page not found</h1><p>That deal or page is not in this guide.</p><p><a href="#/">Back to all deals</a></p></section>`;
}
