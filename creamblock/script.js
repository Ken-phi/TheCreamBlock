/* THE CREAM BLOCK - vanilla JS, no dependencies. Markup built here uses Tailwind utilities. */
/* ---- PRICING: your selling prices (PHP per bar) ---- */
const FLAVORS = [
  { id: "classic-oreo", name: "Classic Oreo", price: 13, qty: 24 },
  { id: "ube-cheese", name: "Ube Cheese", price: 15, qty: 12 },
  { id: "coffee-mallows", name: "Coffee Mallows", price: 15, qty: 12 },
  { id: "magnum", name: "Magnum", price: 20, qty: 0 },
];
/* Bulk discount by TOTAL bars (all flavors combined). Placeholder percentages: change them. */
const DISCOUNTS = [
  { min: 24, pct: 5 },
  { min: 60, pct: 8 },
  { min: 120, pct: 12 },
];
const pctFor = (bars) => DISCOUNTS.reduce((p, d) => (bars >= d.min ? d.pct : p), 0);
const php = (n) => "PHP " + n.toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const params = new URLSearchParams(location.search);
const bump = (el, c = "pop") => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const cx = (el, str, on) => str.split(" ").forEach((c) => el.classList.toggle(c, on));

const BTN = "inline-block rounded-lg border-2 border-ink bg-purple px-5 py-2.5 font-display text-lg text-white no-underline transition duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] hover:border-deep hover:bg-deep aria-disabled:pointer-events-none aria-disabled:opacity-40";
const STEP = "w-10 shrink-0 rounded-lg border-2 border-ink bg-sky font-display text-xl transition active:scale-90 hover:bg-[#a9d0ff]";
const ROW = "row flex justify-between border-t border-ink/15 py-1.5 tabular-nums";

document.querySelectorAll("#year").forEach((e) => (e.textContent = new Date().getFullYear()));

/* ---- Mobile nav (button injected, so pages need no extra markup) ---- */
document.querySelectorAll(".site-header .nav").forEach((nav) => {
  const list = nav.querySelector("ul");
  if (!list) return;
  list.id = list.id || "site-menu";
  const b = document.createElement("button");
  b.type = "button";
  b.className = "nav-toggle ml-auto rounded-lg border-2 border-ink px-3 py-1 font-display md:hidden";
  b.textContent = "Menu";
  b.setAttribute("aria-expanded", "false");
  b.setAttribute("aria-controls", list.id);
  const set = (open) => {
    list.classList.toggle("hidden", !open);
    cx(list, "flex flex-col w-full order-last md:order-none", open);
    b.setAttribute("aria-expanded", open);
    b.textContent = open ? "Close" : "Menu";
  };
  const isOpen = () => b.getAttribute("aria-expanded") === "true";
  b.addEventListener("click", () => set(!isOpen()));
  document.addEventListener("keydown", (e) => e.key === "Escape" && isOpen() && (set(false), b.focus()));
  list.addEventListener("click", (e) => e.target.closest("a") && set(false));
  nav.insertBefore(b, list);
});

/* ---- Discount table (reseller page) ---- */
document.querySelectorAll(".tiers").forEach((t) => {
  const td = "border-b border-lilac px-1 py-2 ";
  t.innerHTML =
    '<thead><tr><th class="' + td + 'text-left font-display font-normal text-sky">Total bars in order</th><th class="' + td + 'text-right font-display font-normal text-sky">Discount</th></tr></thead><tbody>' +
    [{ min: 1, pct: 0 }, ...DISCOUNTS]
      .map((d, i, a) => '<tr data-pct="' + d.pct + '"><td class="' + td + '">' + (a[i + 1] ? d.min + " to " + (a[i + 1].min - 1) : d.min + " or more") +
        '</td><td class="' + td + 'text-right">' + (d.pct ? d.pct + "% off" : "Regular price") + "</td></tr>")
      .join("") + "</tbody>";
  document.addEventListener("tier", (e) =>
    t.querySelectorAll("tr[data-pct]").forEach((r) => {
      const on = +r.dataset.pct === e.detail;
      cx(r, "cur bg-sky text-ink", on);
      on ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current");
    }),
  );
});
document.querySelectorAll("[data-price-list]").forEach((el) => (el.textContent = FLAVORS.map((f) => f.name + " " + php(f.price)).join(", ")));

/* ---- Order builder (home + reseller) ---- */
document.querySelectorAll("[data-calc]").forEach((box) => {
  const resell = box.dataset.calc === "reseller";
  box.innerHTML =
    '<h3 class="mb-2 font-display text-xl font-normal">' + (resell ? "Your reseller math" : "Build your order") + "</h3>" +
    FLAVORS.map((f) =>
      '<div class="flav flex items-center justify-between gap-3 border-t border-ink/15 py-2"><div><b class="block leading-tight">' + f.name + '</b><small class="font-extrabold tabular-nums text-purple">' + php(f.price) + " each</small></div>" +
      '<div class="qty flex w-[170px] shrink-0 gap-1"><button type="button" class="' + STEP + '" data-step="-6" aria-label="6 fewer ' + f.name + '">&minus;</button>' +
      '<input type="number" min="0" max="5000" value="' + f.qty + '" data-id="' + f.id + '" inputmode="numeric" aria-label="' + f.name + ' quantity" class="w-full min-w-0 rounded-lg border-2 border-ink bg-white p-1 text-center font-display text-xl tabular-nums">' +
      '<button type="button" class="' + STEP + '" data-step="6" aria-label="6 more ' + f.name + '">+</button></div></div>').join("") +
    '<div class="total my-3 font-display text-4xl leading-none tabular-nums text-purple" aria-live="polite"></div>' +
    '<div class="' + ROW + '"><span>Bars in order</span><b class="bars"></b></div>' +
    '<div class="' + ROW + '"><span>Regular price</span><b class="sub"></b></div>' +
    '<div class="' + ROW + '"><span>Bulk discount <span class="pct"></span></span><b class="disc"></b></div>' +
    (resell ? '<div class="' + ROW + '"><span>Your saving vs. regular price</span><b class="disc2"></b></div>' : "") +
    '<div class="hint my-3 rounded-lg border border-ink bg-white px-3 py-1.5 text-[.95rem] font-semibold" role="status"></div><a class="' + BTN + '" href="#">' + (resell ? "Apply to resell" : "Request this order") + "</a>";
  const $ = (s) => box.querySelector(s),
    inputs = [...box.querySelectorAll("input")],
    cta = $("a.inline-block");
  const run = () => {
    let bars = 0, sub = 0, lines = [];
    inputs.forEach((i) => {
      const q = Math.max(0, Math.min(5000, parseInt(i.value) || 0)),
        f = FLAVORS.find((x) => x.id === i.dataset.id);
      bars += q;
      sub += q * f.price;
      if (q) lines.push(f.name + " x" + q);
    });
    const pct = pctFor(bars), disc = Math.round(sub * pct) / 100, total = sub - disc;
    const was = $(".total").textContent;
    $(".total").textContent = php(total);
    if (was && was !== php(total)) bump($(".total"));
    $(".bars").textContent = bars;
    $(".sub").textContent = php(sub);
    $(".pct").textContent = pct ? "(" + pct + "%)" : "";
    $(".disc").textContent = pct ? "-" + php(disc) : "none yet";
    if (resell) $(".disc2").textContent = php(disc);
    if (box._p !== undefined && box._p !== pct) bump($(".hint"));
    box._p = pct;
    const next = DISCOUNTS.find((d) => d.min > bars);
    $(".hint").textContent = !bars ? "Add some bars to start your order."
      : next ? "Add " + (next.min - bars) + " more bars (any flavor) for " + next.pct + "% off." : "Top discount unlocked.";
    /* Empty order: disable the CTA instead of sending a blank request */
    cta.setAttribute("aria-disabled", !bars);
    cta.tabIndex = bars ? 0 : -1;
    cta.href = bars ? "contact.html?type=" + (resell ? "reseller" : "large-order") +
      "&order=" + encodeURIComponent(lines.join(", ") + " | " + bars + " bars | Total " + php(total)) : "#";
    document.dispatchEvent(new CustomEvent("tier", { detail: pct }));
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-step]");
    if (!b) return;
    const i = b.parentElement.querySelector("input");
    i.value = Math.max(0, (parseInt(i.value) || 0) + +b.dataset.step);
    run();
  });
  box.addEventListener("input", run);
  box.addEventListener("change", (e) => e.target.matches("input") && (e.target.value = Math.max(0, Math.min(5000, parseInt(e.target.value) || 0)), run()));
  run();
});

/* ---- Flavor filter (aria-pressed + empty state). Tailwind's .hidden does the hiding. ---- */
const fb = document.querySelectorAll(".filters button");
if (fb.length) {
  const grid = document.querySelector(".grid"),
    empty = document.createElement("p");
  empty.className = "empty hidden rounded-xl border-2 border-dashed border-ink p-6 text-center";
  empty.textContent = "No bars in this group yet. Pick another filter.";
  grid.after(empty);
  const mark = (b, on) => {
    cx(b, "on bg-ink text-white", on);
    cx(b, "bg-transparent text-ink", !on);
    b.setAttribute("aria-pressed", on);
  };
  fb.forEach((b) => mark(b, b.classList.contains("on")));
  fb.forEach((b) =>
    b.addEventListener("click", () => {
      fb.forEach((x) => mark(x, x === b));
      let shown = 0;
      grid.querySelectorAll(".card").forEach((c) => {
        const hide = b.dataset.f !== "all" && c.dataset.cat !== b.dataset.f;
        if (!hide && c.classList.contains("hidden")) bump(c, "fade");
        c.classList.toggle("hidden", hide);
        if (!hide) shown++;
      });
      empty.classList.toggle("hidden", shown > 0);
    }),
  );
}

/* ---- Inch test ---- */
const r = document.getElementById("inchRange");
if (r) {
  const c = document.getElementById("testCream"), o = document.getElementById("inchOut"), v = document.getElementById("verdict");
  const up = () => {
    const n = +r.value;
    c.style.height = n * 140 + "px";
    o.textContent = n.toFixed(2) + " in";
    cx(v, "text-red-700", n < 1);
    cx(v, "text-purple", n >= 1);
    v.textContent = n < 1 ? "Under 1 inch. Not ours." : n >= 1.5 ? "Monster block." : "That's a Cream Block.";
  };
  r.addEventListener("input", up);
  up();
}

/* ---- Forms: per-field errors, loading state, success/error feedback ---- */
const type = params.get("type") || params.get("flavor");
const MSG = "msg block rounded-lg border-2 border-ink px-4 py-2 font-semibold ";
document.querySelectorAll("form[data-form]").forEach((f) => {
  const sel = f.querySelector("select[name=topic]");
  if (sel && type && [...sel.options].some((o) => o.value === type)) sel.value = type;
  const ord = params.get("order"), ta = f.querySelector("textarea");
  if (ord && ta) ta.value = "I would like to order: " + ord;
  const btn = f.querySelector("[type=submit]"), m = f.querySelector(".msg");
  const fields = [...f.querySelectorAll("[required]")];
  const check = (x) => {
    const bad = !x.value.trim();
    x.setAttribute("aria-invalid", bad);
    let e = x.parentElement.querySelector(".field-err");
    if (bad && !e) {
      e = document.createElement("span");
      e.className = "field-err mt-1 block text-sm font-semibold text-red-700";
      e.id = "err-" + x.name;
      x.setAttribute("aria-describedby", e.id);
      x.after(e);
    }
    if (e) bad ? (e.textContent = "Required.") : e.remove();
    return !bad;
  };
  fields.forEach((x) => x.addEventListener("blur", () => x.value && check(x)));
  fields.forEach((x) => x.addEventListener("input", () => x.getAttribute("aria-invalid") === "true" && check(x)));
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (new FormData(f).get("name") || "").toString().trim();
    const bad = fields.filter((x) => !check(x));
    if (bad.length) {
      m.className = MSG + "bg-red-100";
      m.textContent = bad.length + " field" + (bad.length > 1 ? "s" : "") + " still need filling in.";
      bad[0].focus();
      return;
    }
    /* Loading state. Replace this timeout with fetch() to Formspree or your backend. No endpoint is assumed here. */
    btn.disabled = true;
    btn.classList.add("btn-spin");
    m.className = "msg hidden";
    setTimeout(() => {
      btn.disabled = false;
      btn.classList.remove("btn-spin");
      m.className = MSG + "bg-green-100";
      m.textContent = "Sent, " + name + ". We'll reply by phone or email.";
      f.reset();
      fields.forEach((x) => x.removeAttribute("aria-invalid"));
    }, 700);
  });
});

/* ---- Mini animations (all skipped when the visitor prefers reduced motion) ---- */
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  /* One gentle rise-in for list items and form blocks, staggered within each group. Nothing else scrolls in. */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.15 });
  document.querySelectorAll(".menu, .why, .steps, .two, .grid").forEach((group) =>
    [...group.children].forEach((el, i) => {
      el.style.setProperty("--d", Math.min(i, 4) * 70 + "ms");
      el.classList.add("reveal");
      io.observe(el);
    }),
  );
}
