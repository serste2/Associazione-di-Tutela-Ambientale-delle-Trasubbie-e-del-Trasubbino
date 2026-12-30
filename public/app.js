const $ = (id) => document.getElementById(id);
const icon = (n) =>
  '<svg class="ic" aria-hidden="true"><use href="icons.svg#' + n + '"/></svg>';
document
  .querySelectorAll("[data-i]")
  .forEach((i) => (i.outerHTML = icon(i.dataset.i)));
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const mobile = () => matchMedia("(max-width:760px)").matches;
const map = L.map("map", {
  zoomControl: false,
  zoomSnap: 0.25,
  minZoom: 8,
  maxZoom: 19,
  preferCanvas: true,
  attributionControl: false,
});
L.control.attribution({ prefix: false }).addTo(map);
L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
let fondo, curves;
function background() {
  const v = $("sfondo").value;
  if (fondo) map.removeLayer(fondo); if(curves) map.removeLayer(curves);
  $("status").textContent = "";
  if (v === "none") return;
  if (v === "relief") {
    curves=L.imageOverlay("media/curve.webp",data.rilievo[1],{pane:"tilePane",opacity:.74,zIndex:2}).addTo(map);
    fondo = L.imageOverlay(data.rilievo[0], data.rilievo[1], {
      pane: "tilePane",
      attribution: "Rilievo · Mapzen / AWS Terrain Tiles",
    }).addTo(map);
    return;
  }
  const credit =
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
  fondo =
    v === "base"
      ? L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: credit,
          maxZoom: 19,
        })
      : L.tileLayer.wms(
          "https://www502.regione.toscana.it/ows_ofc/com.rt.wms.RTmap/wms",
          {
            tileSize: 512,
            map: v === "22" ? "owsofc" : "owsofc_rt",
            layers: "rt_ofc.5k" + v + ".32bit",
            format: "image/jpeg",
            version: "1.1.1",
            maxZoom: 19,
            minZoom: 11,
            attribution:
              v === "22"
                ? "Ortofoto 2022 copyright AGEA - licenza d’uso concessa a Regione Toscana con la convenzione del 11/07/2024"
                : "Regione Toscana · GeoScopio · " +
                  (v === "23" ? "2023" : "2024–25"),
          },
        );
  let loaded = 0;
  fondo.on("tileload", (e) => {
    if (e.target === fondo) {
      loaded++;
      $("status").textContent = "";
    }
  });
  fondo.on("tileerror", (e) => {
    if (e.target === fondo && !loaded)
      $("status").textContent = "Sfondo non disponibile. Prova un’altra carta.";
  });
  if (v !== "base") {
    $("status").textContent = "Caricamento ortofoto…";
    fondo.on("tileloadstart", () => {
      if (!loaded && $("status").textContent === "")
        $("status").textContent = "Caricamento ortofoto…";
    });
  }
  fondo.addTo(map);
  if (v !== "base" && map.getZoom() < 11) map.setZoom(11);
}
$("sfondo").onchange = background;
map.on("zoomend", () => {
  if (!["none", "base", "relief"].includes($("sfondo").value))
    $("status").textContent =
      map.getZoom() < 11
        ? "Ingrandisci per vedere le ortofoto."
        : $("status").textContent.startsWith("Ingrandisci")
          ? ""
          : $("status").textContent;
});
$("info").onclick = () => $("method").showModal();
$("plus").onclick = () => map.zoomIn();
$("minus").onclick = () => map.zoomOut();
const coords = {
  B: [42.774231, 11.422136],
  T: [42.788213, 11.320507],
  R: [42.785651, 11.319517],
};
const labels = {
  B: "Bellaria · Trasubbino",
  T: "Pian d’Orneta · Trasubbie",
  R: "Pian d’Orneta · Trasubbino",
  P: "Strada di Pian d’Orneta",
  U: "Senza geometria",
};
const colors = {
  "Da verificare": "#a55213",
  "VIncA reperita": "#12614a",
  "Parere citato": "#12614a",
  "Approfondimento richiesto": "#734792",
};
const spec = [
  ["sir", "Perimetro del SIR", "square-dashed", "#426534", true],
  ["atti", "VIncA e autorizzazioni", "files", "#ad531a", true],
  ["acque", "Corsi d’acqua", "waves", "#2437d5", true],
  ["strade", "Viabilità", "route", "#946c3b", false],
  ["incendi", "Incendi 2024–2025", "flame", "#c34032", false],
  ["istituti", "Istituti venatori", "land-plot", "#795694", false],
  ["agricole", "Aziende agricole", "wheat", "#926307", false],
  ["campioni", "Vegetazione · NDVI", "leaf", "#51852b", false],
];
const data = {},
  groups = {},
  active = (k) => $("on-" + k).checked;
const clean = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "");
let current = "layers",
  matches = [],
  road;
function show(page) {
  current = page;
  $("side").hidden = false;
  $("side").dataset.page = page;
  for (let k of ["layerPage", "list", "details"])
    $(k).hidden = k !== (page === "layers" ? "layerPage" : page);
  for (let k of ["layers", "records"])
    $(k).setAttribute(
      "aria-selected",
      String((k === "layers") === (page === "layers")),
    );
  $("scroll").scrollTop = 0;
}
function collapse() {
  $("side").hidden = true;
}
$("open").onclick = () => show(current);
$("shut").onclick = collapse;
$("layers").onclick = () => show("layers");
$("records").onclick = () => show("list");
function fit(box, cap = 17) {
  const narrow = mobile(),
    hasPanel = !$("side").hidden;
  const left = hasPanel && !narrow ? 386 : 34,
    bottom = narrow && hasPanel ? $("side").offsetHeight + 24 : 62;
  map.fitBounds(box, {
    paddingTopLeft: [left, narrow ? 75 : 65],
    paddingBottomRight: [narrow ? 38 : 85, bottom],
    maxZoom: cap,
    animate: false,
  });
}
function home() {
  map.closePopup();
  if (mobile()) collapse();
  fit(groups.sir.getBounds());
}
$("home").onclick = home;
function enable(k, on) {
  $("on-" + k).checked = on;
  if (on) groups[k].addTo(map);
  else map.removeLayer(groups[k]);
  if (k === "agricole") $("farms").hidden = !on;
  if (k === "atti") $("legend").hidden = !on;
}
function focus(key) {
  if (mobile()) collapse();
  if (key === "P") {
    enable("atti", true);
    fit(road.getBounds());
    return;
  }
  const v = coords[key];
  if (!v) return;
  fit(L.latLng(v).toBounds(310), 17.5);
}
function samplePopup(k, part) {
  const numbers = data.campioni[k][part].v;
  return (
    "<strong>" +
    labels[k] +
    "</strong><small>NDVI · " +
    { Centro: "Centro · 1 ha", N: "Nord · 400 m²", S: "Sud · 400 m²" }[part] +
    "</small>" +
    numbers
      .map(
        (v, i) =>
          '<div style="display:flex;align-items:center;gap:9px">' +
          (2022 + i) +
          ' <span style="display:block;width:' +
          v * 115 +
          'px;height:7px;background:#57934a"></span>' +
          v.toFixed(3).replace(".", ",") +
          "</div>",
      )
      .join("")
  );
}
function initLayers() {
  $("toggles").innerHTML = spec
    .map(
      ([k, name, ico, color, on]) =>
        '<label class="row"><span style="color:' +
        color +
        ';display:flex">' +
        icon(ico) +
        "</span>" +
        name +
        '<input type="checkbox" role="switch" id="on-' +
        k +
        '" ' +
        (on ? "checked" : "") +
        "></label>",
    )
    .join("");
  for (let [k, name, ico, color, on] of spec) {
    const g = (groups[k] = L.featureGroup());
    if (k === "sir")
      L.geoJSON(data.sir, {
        interactive: false,
        style: { color, weight: 2.2, fillOpacity: 0.16 },
      }).addTo(g);
    else if (k === "agricole") {
      g.getAttribution = () => '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
      const items = data[k].map((a,i) => {
        $("farm").add(new Option(a.name,String(i)));
        const item = a.geo ? L.geoJSON(a.geo,{style:{color, weight:3, fillColor:"#edb526",fillOpacity:.46}})
          : L.marker(a.point,{title:a.name,alt:a.name,icon:L.divIcon({className:"farmIcon",html:icon("wheat"),iconSize:[28,28]})});
        const link = (url,label) => url ? '<a target="_blank" rel="noopener" href="'+esc(url)+'">'+label+' ↗</a> ' : "";
        item.bindTooltip(esc(a.name)).bindPopup("<b>"+esc(a.name)+"</b><small>"+esc(a.note)+"</small>"+link(a.osm,"OSM")+link(a.url,"Sito"),{maxWidth:224,autoPanPaddingTopLeft:mobile()?[20,90]:[380,30]}).addTo(g);
        return item;
      });
      $("farm").onchange = e => {
        const i=e.target.value;
        if(i==="") return;
        if(mobile()) collapse();
        const m=items[i];
        if(m.getBounds) fit(m.getBounds(),16);
        else fit(L.latLngBounds([m.getLatLng()]),15);
        m.openPopup();
        e.target.value="";
      };
    }
    else if (k === "campioni") {
      for (const [code, areas] of Object.entries(data[k]))
        for (const [part, a] of Object.entries(areas)) {
          L.geoJSON(a.polygon, {
            style: { color: "#528624", weight: 2, fillOpacity: 0.26 },
          })
            .bindPopup(samplePopup(code, part))
            .addTo(g);
        }
    } else if (k !== "atti") {
      for (const [n, note, geo] of data[k]) {
        let main = n.startsWith("Torrente Trasubb");
        const shape = L.geoJSON(geo, {
          style: {
            color,
            weight: main ? 2.5 : k === "acque" ? 1 : 2,
            opacity: main ? 1 : 0.78,
            fillOpacity: 0.22,
            dashArray: k === "strade" ? "5 4" : null,
          },
        });
        shape
          .bindTooltip(esc(n))
          .bindPopup(
            "<b>" +
              esc(n) +
              "</b><small>" +
              esc(name) +
              " · " +
              esc(note) +
              "</small>",
          )
          .addTo(g);
        if (n.includes("Orneta"))
          road = L.geoJSON(geo, {
            style: { color: "#a55213", weight: 4, dashArray: "7 5" },
          });
      }
    }
    enable(k, on);
    $("on-" + k).onchange = () => {
      enable(k, active(k));
      if (k === "campioni" && active(k)) {
        if (map.getZoom() < 14) focus("B");
        groups.campioni.bringToFront();
      }
    };
  }
  $("spots").innerHTML = Object.keys(coords)
    .map(
      (k, i) =>
        '<button class="site" data-k="' +
        k +
        '"><b>' +
        String(i + 1).padStart(2, "0") +
        "</b>" +
        labels[k] +
        icon("chevron-right") +
        "</button>",
    )
    .join("");
  $("spots").onclick = (e) => {
    let key = e.target.closest("button")?.dataset.k;
    if (key) {
      reset();
      enable("atti", true);
      focus(key);
    }
  };
  for (const [name, lat, lon, angle] of [
    ["Trasubbie", 42.806, 11.387, -23],
    ["Trasubbino", 42.767, 11.379, -9],
  ]) {
    L.marker([lat, lon], {
      interactive: false,
      icon: L.divIcon({
        className: "river-label",
        iconSize: [112, 24],
        html:
          '<span style="transform:rotate(' +
          angle +
          'deg)">' +
          name +
          "</span>",
      }),
    }).addTo(groups.acque);
  }
  home();
  background();
}
function options(id, title, values) {
  $(id).innerHTML =
    '<option value="">' +
    title +
    "</option>" +
    values
      .map(([k, v]) => '<option value="' + esc(k) + '">' + esc(v) + "</option>")
      .join("");
}
const filters = ["where", "type", "year", "town", "state", "q"];
function reset(code = "") {
  filters.forEach((k) => ($(k).value = ""));
  $("where").value = code;
  update();
}
function goList(k) {
  map.closePopup();
  reset(k);
  show("list");
}
function draw() {
  $("mobileCard").hidden = map.getZoom() > 11.5;
  $("map").classList.toggle(
    "tight",
    map.getZoom() < 11.6 || map.getZoom() > 14,
  );

  const g = groups.atti;
  g.clearLayers();
  const rowsFor = (k) => matches.filter((r) => r.luoghi.includes(k));
  if (rowsFor("P").length) {
    road.addTo(g);
    if (!road.boundOnce) {
      road.boundOnce = true;
      road.bindTooltip(
        "Strada di riferimento · tratto dei lavori da verificare",
      );
      road.on("click", () => goList("P"));
    }
  }
  const together =
    map.getZoom() < 14 && rowsFor("T").length && rowsFor("R").length;
  for (let k of Object.keys(coords)) {
    if (together && k === "R") continue;
    const pair = together && k === "T",
      rows = pair
        ? matches.filter((r) => r.luoghi.some((l) => ["T", "R"].includes(l)))
        : rowsFor(k);
    if (!rows.length) continue;
    let title = pair ? "Pian d’Orneta" : labels[k],
      color = rows.some((r) => r.vinca === "Da verificare")
        ? colors["Da verificare"]
        : colors[rows[0].vinca];
    const pin = L.marker(pair ? [42.786932, 11.320012] : coords[k], {
      title,
      alt: title,
      icon: L.divIcon({
        className: "dot",
        iconSize: [34, 34],
        html:
          '<span class="pin" style="background:' +
          color +
          '">' +
          rows.length +
          "</span>",
      }),
    });
    pin.addTo(g);
    if ((!mobile() || map.getZoom() < 11.5) && map.getZoom() < 16)
      pin.bindTooltip(
        pair
          ? title
          : k === "B"
            ? "Bellaria"
            : k === "T"
              ? "Trasubbie"
              : "Trasubbino",
        {
          permanent: true,
          direction: mobile()
            ? k === "B"
              ? "bottom"
              : "top"
            : map.getZoom() < 13 && k === "B"
              ? "left"
              : "right",
          offset: mobile()
            ? k === "B"
              ? [0, 17]
              : [0, -17]
            : map.getZoom() < 13 && k === "B"
              ? [-18, 0]
              : [18, 0],
        },
      );
    pin.on("click", () => {
      if (pair) {
        if (mobile()) collapse();
        fit(L.latLngBounds([coords.T, coords.R]).pad(0.3), 16);
        if (map.getZoom() < 14) map.setZoom(14);
        return;
      }
      const box = document.createElement("div");
      box.innerHTML =
        "<b>" +
        title +
        "</b><small>Guado indicativo · " +
        rows.length +
        (rows.length === 1 ? " scheda" : " schede") +
        "</small><button>Consulta il registro →</button><button>Ingrandisci</button>";
      box.children[2].onclick = () => {
        show("list");
        $("where").value = k;
        update();
      };
      box.children[3].onclick = () => {
        map.closePopup();
        focus(k);
      };
      L.popup({
        autoPanPaddingTopLeft: mobile()
          ? [12, 60]
          : [$("side").hidden ? 10 : 370, 10],
        offset: [0, -15],
      })
        .setLatLng(coords[k])
        .setContent(box)
        .openOn(map);
    });
  }
}
function update() {
  document.querySelectorAll("[data-anno]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.anno===$("year").value)));
  const q = clean($("q").value.trim());
  matches = data.atti.filter(
    (r) =>
      ["type", "state", "town"].every(
        (k, i) =>
          !$(k).value || $(k).value === r[["tipo", "vinca", "comune"][i]],
      ) &&
      (!$("year").value || r.anni.includes(+$("year").value)) &&
      (!$("where").value ||
        ($("where").value === "U"
          ? !r.luoghi.length
          : r.luoghi.includes($("where").value))) &&
      clean(
        [
          r.titolo,
          r.testo,
          r.comune,
          r.atti,
          r.tipo,
          r.fase,
          ...r.luoghi.map((l) => labels[l]),
        ].join(" "),
      ).includes(q),
  );
  $("count").textContent = matches.length;
  $("matches").textContent =
    matches.length + " di " + data.atti.length + " schede";
  $("csv").disabled = !matches.length;
  $("results").innerHTML =
    matches
      .map(
        (r) =>
          '<button class="card" data-id="' +
          r.id +
          '"><small>' +
          r.comune +
          " · " +
          years(r) +
          "</small><span>" +
          r.titolo +
          "</span>" +
          tag(r) +
          "<small>" +
          r.fase +
          (r.luoghi.length ? "" : " · Senza geometria") +
          "</small></button>",
      )
      .join("") || "<p>Nessuna scheda corrispondente.</p>";
  draw();
}
function tag(r) {
  return (
    '<span class="tag" style="--c:' +
    colors[r.vinca] +
    '">' +
    r.vinca +
    "</span>"
  );
}
function years(r) {
  return r.anni.length > 1 ? r.anni[0] + "–" + r.anni.at(-1) : r.anni[0];
}
function detail(r) {
  const page = $("details");
  page.innerHTML =
    '<button id="back">' +
    icon("arrow-left") +
    "Torna ai risultati</button><br>" +
    tag(r) +
    "<h2>" +
    r.titolo +
    "</h2><small>" +
    r.comune +
    " · " +
    years(r) +
    " · " +
    r.tipo +
    "</small><h3>" +
    r.fase +
    "</h3><p>" +
    r.testo +
    '</p><div class="note">' +
    (r.luoghi.length
      ? r.luoghi[0] === "P"
        ? "Strada di riferimento. L’estensione del cantiere è da verificare."
        : "Posizione indicativa dei guadi ricavata dagli assi stradali e idrografici."
      : "Scheda senza geometria puntuale. Consultare gli atti per l’ubicazione.") +
    "</div>" +
    r.luoghi
      .map(
        (k) =>
          '<button data-focus="' +
          k +
          '" class="focus">' +
          icon("map-pin") +
          labels[k] +
          "</button>",
      )
      .join("") +
    "<h3>Riferimenti</h3><p>" +
    r.atti +
    "</p>" +
    r.fonti
      .map(
        (f) =>
          '<a target="_blank" rel="noopener" href="' +
          data.fonti[f] +
          '">' +
          icon("arrow-up-right") +
          (/^\d/.test(f) ? "DD " + f + " · PDF" : "Archivio · " + f) +
          "</a>",
      )
      .join("") +
    (r.vinca === "Da verificare"
      ? '<div class="note">La mancata individuazione di una VIncA specifica non dimostra un’omissione.</div>'
      : "");
  show("details");
  $("back").onclick = () => show("list");
  page.querySelectorAll("[data-focus]").forEach(
    (btn) =>
      (btn.onclick = () => {
        enable("atti", true);
        focus(btn.dataset.focus);
      }),
  );
}
function setup() {
  const uniq = (k) =>
    [...new Set(data.atti.map((r) => r[k]))].sort().map((v) => [v, v]);
  options("type", "Ogni tipologia", uniq("tipo"));
  options("state", "Stato VIncA", uniq("vinca"));
  options("town", "Tutti i comuni", uniq("comune"));
  options("where", "Tutti i luoghi", Object.entries(labels));
  options(
    "year",
    "Tutti gli anni",
    [2026, 2025, 2024, 2023, 2022].map((x) => [x, x]),
  );
  filters.forEach(
    (k) =>
      ($(k).oninput = () => {
        enable("atti", true);
        update();
      }),
  );
  $("clear").onclick = () => reset();
  $("results").onclick = (e) => {
    let id = e.target.closest("[data-id]")?.dataset.id;
    if (id) detail(data.atti.find((r) => r.id === id));
  };
  $("csv").onclick = () => {
    let a = [
      [
        "Titolo",
        "Comune",
        "Tipo",
        "Anni",
        "VIncA",
        "Fase",
        "Luoghi di riferimento",
        "Atti",
        "Note",
        "Fonti",
      ],
      ...matches.map((r) => [
        r.titolo,
        r.comune,
        r.tipo,
        r.anni.join(", "),
        r.vinca,
        r.fase,
        r.luoghi.map((x) => labels[x]).join(" / "),
        r.atti,
        r.testo,
        r.fonti.map((x) => data.fonti[x]).join(" "),
      ]),
    ];
    let link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeff" +
            a
              .map((row) =>
                row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(";"),
              )
              .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    link.download = "Trasubbie-atti.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
  $("mobileCard").onclick = () => show("list");
  map.on("zoomend", draw);
  update();
  $("legend").onclick = () => show("list");
}
try {
  await Promise.all(
    [...spec.map((v) => v[0]), "fonti", "rilievo"].map(async (k) => {
      let r = await fetch(k + ".json");
      data[k] = await r.json();
    }),
  );
  show("layers");
  initLayers();
  setup();
  if(location.hash==="#habitat")enable("atti",false);
  document.querySelectorAll("[data-anno]").forEach(b=>b.onclick=()=>{ $("year").value=b.dataset.anno;enable("atti",true);update();if(current==="details")show("list"); });
} catch (err) {
  console.error(err);
  $("status").textContent = "Caricamento incompleto. Ricarica la pagina.";
}
