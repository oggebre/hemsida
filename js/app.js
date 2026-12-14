// Hemsidans logik: projektlistan, projektvyn, menyn, övergångar och ljust/mörkt läge
{
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const PROJECTS = [
    {
      id: "adressboken",
      no: "01",
      title: "Adressboken",
      cat: "Verktyg",
      year: "2026",
      live: true,
      short: "Gör det snabbt att hitta vilka datorer och skrivare som finns på en adress.",
      text: [
        "Ett internt verktyg för Windows som håller ordning på vilka datorer och skrivare som finns på hundratals adresser. I stället för att leta i listor söker man fram svaret direkt – mindre letande, smidigare arbetsdag.",
        "Allt sparas i en CSV-fil som även andra program kan läsa.",
      ],
      feats: [
        "Sök direkt på adress, dator eller skrivare",
        "Filtrera på zon med ett klick",
        "Lägg till, ändra och ta bort i en sidopanel",
        "Automatisk backup vid varje ändring",
        "Ljust och mörkt läge",
      ],
      meters: [
        ["Nytta i vardagen", 4],
        ["Tidsbesparing", 5],
        ["Svårighetsgrad", 3],
      ],
      tags: ["HTA", "HTML/CSS", "JavaScript", "CSV"],
      note: "Demon använder påhittade uppgifter och adresserna är suddiga. Ändringar sparas bara tills du laddar om sidan.",
    },
    {
      id: "nasta",
      soon: true,
      title: "Nästa projekt",
      cat: "Under utveckling",
      short: "Nästa verktyg för en smidigare vardag är på gång.",
    },
  ];
  const DEMOS = { adressboken: abDemo };
  document.getElementById("pcount").textContent = PROJECTS.filter((p) => !p.soon).length;
  const grid = document.getElementById("grid"),
    filters = document.getElementById("filters");
  let cat = "Alla";
  const mini =
    '<div class="mini" style="width:72%;background:#fff;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 12px 24px rgba(0,0,0,.25)" aria-hidden="true"><div style="display:flex;justify-content:space-between"><span style="width:40%;height:8px;border-radius:4px;background:#171717"></span><span style="width:22%;height:12px;border-radius:4px;background:#fedd00"></span></div><span style="height:16px;border-radius:4px;border:1px solid #d4d4d8"></span><span style="height:8px;border-radius:4px;background:#a1a1a6;opacity:.55"></span><span style="height:8px;width:80%;border-radius:4px;background:#a1a1a6;opacity:.55"></span><span style="height:8px;width:88%;border-radius:4px;background:#a1a1a6;opacity:.55"></span></div>';
  function renderGrid() {
    renderChips();
    renderCards();
  }
  function renderChips() {
    const cats = ["Alla", ...new Set(PROJECTS.filter((p) => !p.soon).map((p) => p.cat))];
    filters.innerHTML =
      '<span class="ci" aria-hidden="true"></span>' +
      cats
        .map((c) => `<button class="chip" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)}</button>`)
        .join("");
  }
  function renderCards() {
    grid.innerHTML = PROJECTS.filter((p) => cat === "Alla" || p.cat === cat || p.soon)
      .map((p, i) =>
        p.soon
          ? `<div class="pc soon rv" style="--i:${i}"><div class="art"><div aria-hidden="true" style="width:72%;border:1.5px dashed var(--t3);opacity:.5;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:8px"><span style="width:40%;height:8px;border-radius:4px;background:var(--t3)"></span><span style="height:16px;border-radius:4px;border:1.5px dashed var(--t3)"></span><span style="height:8px;width:80%;border-radius:4px;background:var(--ln)"></span><span style="height:8px;width:60%;border-radius:4px;background:var(--ln)"></span></div></div><div class="body"><div class="meta"><span>${esc(p.cat)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.short)}</p><div class="ft"><span class="live no">Går ej att prova live</span></div></div></div>`
          : `<a class="pc rv" style="--i:${i};view-transition-name:pc-${esc(p.id)}" href="#${esc(p.id)}"><div class="art" data-art="${esc(p.id)}">${mini}</div><div class="body"><div class="meta"><span>${esc(p.cat)}</span><span>${esc(p.year)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.short)}</p><div class="ft">${p.live ? '<span class="live">Prova live</span>' : '<span class="live no">Går ej att prova live</span>'}<span style="color:var(--t3)">→</span></div></div></a>`,
      )
      .join("");
  }
  function moveChip() {
    const on = filters.querySelector("[aria-pressed=true]"),
      ci = filters.querySelector(".ci");
    if (!on || !ci) return;
    const W = filters.clientWidth,
      H = filters.clientHeight;
    ci.style.clipPath = `inset(${on.offsetTop}px ${W - on.offsetLeft - on.offsetWidth}px ${H - on.offsetTop - on.offsetHeight}px ${on.offsetLeft}px round 8px)`;
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    if (!b || b.dataset.c === cat) return;
    cat = b.dataset.c;
    filters.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.c === cat));
    moveChip();
    const go = () => {
      renderCards();
      reveal();
      grid.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
    };
    if (document.startViewTransition && !still) document.startViewTransition(go);
    else go();
  });
  const view = document.getElementById("view");
  let lastY = 0;
  let first = true,
    curId = null;
  const artOf = (id) => grid.querySelector(`[data-art="${id}"]`);
  function vt(update, fromEl, toEl) {
    if (!document.startViewTransition || still || first) {
      update();
      if (!first && !still) {
        view.classList.remove("fade");
        void view.offsetWidth;
        view.classList.add("fade");
      }
      return;
    }
    if (fromEl) fromEl.style.viewTransitionName = "proj";
    const t = document.startViewTransition(() => {
      if (fromEl) fromEl.style.viewTransitionName = "";
      update();
      const to = toEl();
      if (to) to.style.viewTransitionName = "proj";
    });
    t.finished.finally(() => {
      const to = toEl();
      if (to) to.style.viewTransitionName = "";
    });
  }
  function route() {
    vt0();
    first = false;
  }
  function vt0() {
    const p = PROJECTS.find((x) => x.id === location.hash.slice(1) && !x.soon);
    if (!p) {
      if (view.classList.contains("open")) {
        const id = curId;
        vt(
          () => {
            view.classList.remove("open");
            document.body.style.overflow = "";
            window.scrollTo(0, lastY);
          },
          document.getElementById("demo"),
          () => artOf(id),
        );
      }
      return;
    }
    if (!view.classList.contains("open")) lastY = window.scrollY;
    vt(
      () => openView(p),
      artOf(p.id),
      () => document.getElementById("demo"),
    );
  }
  function openView(p) {
    curId = p.id;
    document.getElementById("vmeta").textContent = `Projekt ${p.no} · ${p.cat} · ${p.year}`;
    document.getElementById("vtitle").textContent = p.title;
    document.getElementById("vtext").innerHTML =
      p.text.map((t) => `<p>${esc(t)}</p>`).join("") +
      (p.feats ? `<ul>${p.feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : "");
    document.getElementById("vmeters").innerHTML = (p.meters || [])
      .map(
        ([k, v]) =>
          `<div class="mt"><span>${esc(k)}</span><i role="img" aria-label="${v} av 5">${[1, 2, 3, 4, 5].map((n) => `<b class="${n <= v ? "f" : ""}" style="--n:${n}"></b>`).join("")}</i></div>`,
      )
      .join("");
    document.getElementById("vtags").innerHTML = (p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("");
    document.getElementById("vnote").textContent = p.note || "";
    const vl = document.getElementById("vlive");
    vl.textContent = p.live ? "Live-demo" : "Går ej att prova live";
    vl.classList.toggle("no", !p.live);
    const d = document.getElementById("demo");
    d.innerHTML = "";
    if (DEMOS[p.id]) DEMOS[p.id](d);
    view.classList.add("open");
    view.scrollTop = 0;
    document.body.style.overflow = "hidden";
    document.getElementById("back").focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && view.classList.contains("open")) location.hash = "projekt";
  });
  window.addEventListener("hashchange", route);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let io;
  function reveal() {
    if (!("IntersectionObserver" in window) || still) {
      document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
      return;
    }
    io =
      io ||
      new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          }),
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
      );
    document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
  }
  const nav = document.getElementById("nav"),
    ind = nav.querySelector(".ind");
  function mark(id) {
    nav.querySelectorAll("a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
    const a = nav.querySelector("a.on");
    ind.style.setProperty("--x", a ? a.offsetLeft + 12 + "px" : "0px");
    ind.style.setProperty("--w", a ? a.offsetWidth - 24 : 0);
  }
  const secs = ["projekt", "profil", "kontakt"].map((id) => document.getElementById(id));
  let lock = 0,
    sk = false;
  function spy() {
    sk = false;
    if (Date.now() < lock) return;
    const line = innerHeight * 0.4,
      end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let cur = "";
    for (const el of secs) if (el.getBoundingClientRect().top <= line) cur = el.id;
    if (end) cur = "kontakt";
    mark(cur);
  }
  const topbar = document.querySelector(".top");
  function shrink() {
    const y = scrollY;
    if (y > 40 && !topbar.classList.contains("sh")) topbar.classList.add("sh");
    else if (y < 12 && topbar.classList.contains("sh")) topbar.classList.remove("sh");
  }
  addEventListener(
    "scroll",
    () => {
      if (!sk) {
        sk = true;
        requestAnimationFrame(() => {
          shrink();
          spy();
        });
      }
    },
    { passive: true },
  );
  shrink();
  topbar.addEventListener("transitionend", (e) => {
    if (e.target === topbar.firstElementChild && e.propertyName === "height") {
      const a = nav.querySelector("a.on");
      if (a) mark(a.getAttribute("href").slice(1));
    }
  });
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) {
      mark(a.getAttribute("href").slice(1));
      lock = Date.now() + 900;
      setTimeout(spy, 950);
    }
  });
  spy();
  const tt = document.getElementById("tt"),
    mq = matchMedia("(prefers-color-scheme: dark)");
  function isDark() {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : mq.matches;
  }
  function syncTT() {
    tt.setAttribute("aria-label", isDark() ? "Byt till ljust läge" : "Byt till mörkt läge");
  }
  tt.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    const go = () => {
      document.documentElement.dataset.theme = next;
      syncTT();
    };
    try {
      localStorage.setItem("oskar-tema", next);
    } catch (e) {}
    if (document.startViewTransition && !still) document.startViewTransition(go);
    else go();
  });
  mq.addEventListener?.("change", syncTT);
  syncTT();
  const spot = document.getElementById("spot");
  if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let sx = 0,
      sy = 0,
      sp = false;
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        sx = e.clientX;
        sy = e.clientY;
        spot.classList.add("on");
        if (!sp) {
          sp = true;
          requestAnimationFrame(() => {
            sp = false;
            spot.style.transform = `translate3d(${sx}px,${sy}px,0)`;
          });
        }
      },
      { passive: true },
    );
    document.documentElement.addEventListener("mouseleave", () => spot.classList.remove("on"));
  }
  if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let tc = null,
      tp = false,
      tx = 0,
      ty = 0;
    const reset = (c) => {
      c.classList.remove("tilt");
      ["--rx", "--ry", "--mx", "--my"].forEach((k) => c.style.removeProperty(k));
    };
    grid.addEventListener("pointermove", (e) => {
      const c = e.target.closest("a.pc");
      if (tc && tc !== c) reset(tc);
      tc = c;
      if (!c) return;
      tx = e.clientX;
      ty = e.clientY;
      if (tp) return;
      tp = true;
      requestAnimationFrame(() => {
        tp = false;
        if (!tc) return;
        const r = tc.getBoundingClientRect(),
          x = (tx - r.left) / r.width,
          y = (ty - r.top) / r.height;
        tc.classList.add("tilt");
        tc.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
        tc.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
        tc.style.setProperty("--gx", `${x * 100}%`);
        tc.style.setProperty("--gy", `${y * 100}%`);
        tc.style.setProperty("--mx", `${(x - 0.5) * 14}px`);
        tc.style.setProperty("--my", `${(y - 0.5) * 10}px`);
      });
    });
    grid.addEventListener("pointerleave", () => {
      if (tc) reset(tc);
      tc = null;
    });
    grid.addEventListener("click", () => {
      if (tc) reset(tc);
    });
  }
  renderGrid();
  moveChip();
  requestAnimationFrame(() => requestAnimationFrame(() => filters.classList.add("ready")));
  reveal();
  route();
  window.addEventListener("resize", () => {
    moveChip();
    const a = nav.querySelector("a.on");
    if (a) mark(a.getAttribute("href").slice(1));
  });
}
