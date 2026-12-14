// Adressboken – demo med påhittad data. Används av app.js via abDemo(element).
function abEsc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
function abIsDark() {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}
function abDemo(root) {
  const ZONES = ["ZA", "ZB", "ZC", "ZD", "ZE", "ZF", "ZG", "ZH"];
  const DEL = ["Norr", "Söder", "Centrum", "Väster", "Öster", "Hamnen", "Backen", "Ängen"];
  const GATA = [
    "Exempelgatan",
    "Påhittvägen",
    "Testallén",
    "Platsgatan",
    "Provstigen",
    "Lånegränd",
    "Modellvägen",
    "Skissgatan",
    "Utkastvägen",
    "Mallgränd",
  ];
  const VERK = [
    "Malmö FF",
    "AIK",
    "Djurgården",
    "Hammarby",
    "IFK Göteborg",
    "BK Häcken",
    "IF Elfsborg",
    "Arsenal",
    "Liverpool",
    "Manchester City",
    "Chelsea",
    "Tottenham",
  ];
  let seed = 7;
  const rnd = (n) => ((seed = (seed * 9301 + 49297) % 233280), Math.floor((seed / 233280) * n));
  const code = (p, n) => p + String(1000 + rnd(n)).padStart(4, "0");
  const fresh = () =>
    Array.from({ length: 48 }, (_, i) => {
      const zi = rnd(8);
      return {
        id: i + 1,
        z: ZONES[zi],
        d: DEL[zi],
        a: `${GATA[rnd(10)]} ${1 + rnd(40)}${rnd(3) ? "" : " B"}`,
        v: VERK[rnd(12)],
        pc: Array.from({ length: 1 + rnd(3) }, () => code("PC", 8999)).join(", "),
        pr: Array.from({ length: 1 + rnd(2) }, () => `${code("SKR", 3999)} (${code("UM", 2999)})`).join(", "),
      };
    });
  let rows = fresh(),
    q = "",
    zf = "",
    editing = null,
    nextId = 100,
    dark = abIsDark(),
    flash = null;
  root.innerHTML = `<div class="ab">
<div class="h"><strong>Adressboken</strong><div class="row"><span class="cnt" id="ab-c"></span>
<button id="ab-dk" aria-pressed="false">Mörkt läge</button><button id="ab-rs">Återställ</button><button class="y" id="ab-new">+ Ny adress</button></div></div>
<div class="ctl"><input id="ab-q" type="search" placeholder="Sök adress, dator eller skrivare" aria-label="Sök">
<div class="z" id="ab-z" role="group" aria-label="Zon"></div></div>
<div class="tw"><table><thead><tr><th>Zon</th><th>Stadsdel</th><th>Adress</th><th>Verksamhet</th><th>Datorer</th><th>Skrivare</th><th><span class="sr" style="position:absolute;left:-9999px">Åtgärder</span></th></tr></thead><tbody id="ab-b"></tbody></table></div>
<form class="pan" id="ab-p" novalidate>
<strong id="ab-pt" style="font-size:16px">Ny adress</strong>
<div><label for="f-z">Zon</label><select id="f-z">${ZONES.map((z) => `<option>${z}</option>`).join("")}</select></div>
<div><label for="f-d">Stadsdel / ort</label><input id="f-d" placeholder="Centrum"></div>
<div><label for="f-a">Gatuadress</label><input id="f-a" placeholder="Exempelgatan 19"></div>
<div><label for="f-v">Verksamhet</label><input id="f-v" placeholder="Mjällby AIF"></div>
<div><label for="f-pc">Datorer</label><input id="f-pc" placeholder="t.ex. PC1234"></div>
<div><label for="f-pr">Skrivare</label><input id="f-pr" placeholder="t.ex. SKR1163 (UM2079)"></div>
<div class="err" id="ab-e" role="alert"></div>
<div class="row"><button class="y" type="submit">Spara</button><button type="button" id="ab-x">Avbryt</button><button type="button" id="ab-del" style="margin-left:auto;color:#dc2626">Ta bort</button></div>
</form>
<div class="toast" id="ab-t" role="status"></div></div>`;
  const $ = (id) => root.querySelector("#" + id),
    box = root.querySelector(".ab");
  let tt;
  const toast = (m) => {
    const t = $("ab-t");
    t.textContent = m;
    t.classList.add("on");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("on"), 2200);
  };
  function draw() {
    $("ab-z").innerHTML = ["", ...ZONES]
      .map((z) => `<button aria-pressed="${z === zf}" data-z="${z}">${z || "Alla"}</button>`)
      .join("");
    const s = q.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (s ? true : !zf || r.z === zf) && (!s || [r.a, r.v, r.d, r.pc, r.pr, r.z].join(" ").toLowerCase().includes(s)),
    );
    $("ab-c").textContent = `${list.length} av ${rows.length} adresser`;
    $("ab-b").innerHTML = list.length
      ? list
          .map(
            (r) => `<tr class="${r.id === flash ? "nw" : ""}">
<td class="m">${abEsc(r.z)}</td><td>${abEsc(r.d)}</td><td><b class="bl" aria-label="Dold adress">${abEsc(r.a)}</b></td><td>${abEsc(r.v)}</td>
<td class="p">${abEsc(r.pc)}</td><td class="p">${abEsc(r.pr)}</td>
<td><div class="act"><button data-e="${r.id}">Ändra</button><button data-d="${r.id}">Ta bort</button></div></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="7" class="empty">Inga träffar${s ? ` på ”${abEsc(q)}”` : ""}.</td></tr>`;
    flash = null;
  }
  const F = ["z", "d", "a", "v", "pc", "pr"];
  function open(r) {
    editing = r ? r.id : null;
    $("ab-pt").textContent = r ? "Ändra adress" : "Ny adress";
    F.forEach((k) => ($("f-" + k).value = r ? r[k] : k === "z" ? zf || "ZA" : ""));
    $("ab-del").style.display = r ? "" : "none";
    $("ab-e").textContent = "";
    $("ab-p").classList.add("on");
    $("f-d").focus();
  }
  const close = () => $("ab-p").classList.remove("on");
  function del(id) {
    const r = rows.find((x) => x.id === id);
    const go = () => {
      rows = rows.filter((x) => x.id !== id);
      draw();
      toast(`Tog bort ${r ? r.v : "adressen"} · backup sparad`);
    };
    close();
    const tr = $("ab-b").querySelector(`[data-d="${id}"]`)?.closest("tr");
    if (tr && tr.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      tr.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(24px)" }], {
        duration: 220,
        easing: "ease-out",
      }).onfinish = go;
    else go();
  }
  $("ab-q").addEventListener("input", (e) => {
    q = e.target.value;
    draw();
  });
  $("ab-z").addEventListener("click", (e) => {
    const b = e.target.closest("[data-z]");
    if (b) {
      zf = b.dataset.z;
      draw();
      const tb = $("ab-b");
      tb.classList.remove("fl");
      void tb.offsetWidth;
      tb.classList.add("fl");
    }
  });
  $("ab-b").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-e]"),
      dl = e.target.closest("[data-d]");
    if (ed) open(rows.find((r) => r.id === +ed.dataset.e));
    if (dl) del(+dl.dataset.d);
  });
  $("ab-new").addEventListener("click", () => open(null));
  $("ab-x").addEventListener("click", close);
  $("ab-del").addEventListener("click", () => editing && del(editing));
  $("ab-p").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = Object.fromEntries(F.map((k) => [k, $("f-" + k).value.trim()]));
    if (!v.a || !v.v) {
      $("ab-e").textContent = "Fyll i minst gatuadress och verksamhet.";
      return;
    }
    flash = editing || nextId;
    if (editing)
      Object.assign(
        rows.find((r) => r.id === editing),
        v,
      );
    else rows.unshift({ id: nextId++, ...v });
    close();
    draw();
    toast(`${editing ? "Sparade ändringen" : "La till " + v.v} · backup sparad`);
  });
  $("ab-dk").addEventListener("click", () => {
    dark = !dark;
    box.classList.toggle("dk", dark);
    $("ab-dk").setAttribute("aria-pressed", dark);
    $("ab-dk").textContent = dark ? "Ljust läge" : "Mörkt läge";
  });
  if (dark) {
    box.classList.add("dk");
    $("ab-dk").setAttribute("aria-pressed", "true");
    $("ab-dk").textContent = "Ljust läge";
  }
  $("ab-rs").addEventListener("click", () => {
    seed = 7;
    rows = fresh();
    q = "";
    zf = "";
    $("ab-q").value = "";
    close();
    draw();
    toast("Demon återställd");
  });
  draw();
}
