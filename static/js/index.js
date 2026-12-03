/* DEAL project page: links, query explorer, comparison sliders, token viewer, tables. No dependencies. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RM = "static/img/room/", Q = "static/img/q2d/", D3 = "static/img/d3/", CMP = "static/img/cmp/";
  const NO = '<svg viewBox="0 0 24 24" fill="none" stroke="#E8665B" stroke-width="2.6"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>';

  /* ------------------------------------------------------------ links */
  document.querySelectorAll("[data-link]").forEach(a => {
    const url = (window.LINKS || {})[a.dataset.link];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else {   // no link yet: the button stays visible with a "soon" tag
      a.classList.add("soon");
      a.setAttribute("aria-disabled", "true");
      a.title = "Coming soon";
      a.insertAdjacentHTML("beforeend", '<span class="soon-tag">soon</span>');
    }
  });

  /* ------------------------------------------------------------ explorer: one input, many queries
     scenes: [{name, base, ratio (height / width), note, queries: [[label, src, {absent, note, thumb, alt}]]}] */
  function explorer(id, scenes, opts = {}) {
    const root = document.getElementById(id);
    const stage = $(".ex-stage", root), imgs = stage.querySelectorAll(".ex-img"), badge = $(".ex-badge", root);
    const chips = $(".ex-chips", root), note = $(".ex-note", root), thumbs = $(".ex-thumbs", root);
    let front = 0, scene = null, timer = null, token = 0;

    function show(src) {
      const my = ++token, back = imgs[1 - front];
      let fired = false;
      const done = () => { if (my !== token || fired) return; fired = true; back.classList.add("show"); imgs[front].classList.remove("show"); front = 1 - front; };
      back.onload = done;
      back.src = src;
      if (back.complete && back.naturalWidth) done();
    }
    function pick(i) {
      const q = i < 0 ? null : scene.queries[i], o = (q && q[2]) || {};
      chips.querySelectorAll(".chip").forEach((c, k) => c.classList.toggle("on", k === i + (opts.noOriginal ? 0 : 1)));
      show(q ? q[1] : scene.base);
      badge.hidden = !o.absent;
      if (o.absent) badge.innerHTML = NO + "<span>" + (o.badge || opts.absentText || "Not in the image. Presence says no, and the map stays empty.") + "</span>";
      note.innerHTML = o.note || scene.note || "";
      if (o.alt) {
        const b = el("button", "chip plain", o.alt[0]);
        b.style.marginLeft = "0.5rem";
        b.onclick = () => { show(o.alt[1]); badge.hidden = true; };
        note.appendChild(b);
      }
    }
    function load(k) {
      scene = scenes[k];
      stage.style.setProperty("--ratio", (scene.ratio * 100).toFixed(2) + "%");
      if (thumbs) thumbs.querySelectorAll(".thumb").forEach((t, j) => t.classList.toggle("on", j === k));
      chips.innerHTML = "";
      if (!opts.noOriginal) { const c = el("button", "chip plain", opts.originalLabel || "Image"); c.onclick = () => { stop(); pick(-1); }; chips.appendChild(c); }
      scene.queries.forEach((q, i) => {
        const o = q[2] || {};
        const c = el("button", "chip", o.thumb ? `<img src="${o.thumb}" alt="${q[0]}">` : "“" + q[0] + "”");
        c.onclick = () => { stop(); pick(i); };
        chips.appendChild(c);
      });
      scene.queries.forEach(q => { const p = new Image(); p.src = q[1]; });   // preload this scene's maps
      pick(0);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    if (thumbs && scenes.length > 1) scenes.forEach((s, k) => {
      const t = el("button", "thumb", `<img src="${s.thumb || s.base}" alt="${s.name}" loading="lazy">`);
      t.title = s.name;
      t.onclick = () => { stop(); load(k); };
      thumbs.appendChild(t);
    });
    load(0);
    if (opts.autoplay && !reduced) {
      let i = 0;
      new IntersectionObserver((es, io) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        timer = setInterval(() => { i = (i + 1) % scene.queries.length; pick(i); }, 2600);
      }, { threshold: 0.4 }).observe(stage);
    }
  }

  explorer("ex2d", [
    { name: "Living room", base: RM + "input.jpg", ratio: 1, queries: [
      ["big white sofa", RM + "big_white_sofa.jpg"], ["curtains", RM + "curtains.jpg"], ["fireplace", RM + "fireplace.jpg"],
      ["dog hiding under the table", RM + "dog_hiding_under_the_table.jpg", { absent: true }],
      ["bouquet of flowers", RM + "bouquet_of_flowers.jpg"], ["flower vase", RM + "flower_vase.jpg"],
      ["every lamp in the room", RM + "every_lamp_in_the_room.jpg"], ["huge windows", RM + "huge_windows.jpg"], ["sky", RM + "sky.jpg"],
      ["pack of cigarettes", RM + "pack_of_cigarettes.jpg", { absent: true }],
      ["the chair at the back", RM + "the_chair_at_the_back.jpg"]] },
    { name: "Zebras", base: Q + "deal1_image.jpg", ratio: 427 / 640, note: "A plural query returns every instance, and a position picks one of them.", queries: [
      ["every zebra", Q + "deal1_every_zebra.jpg"], ["zebra on the left", Q + "deal1_zebra_on_the_left.jpg"],
      ["zebra in the middle", Q + "deal1_zebra_in_the_middle.jpg"], ["zebra on the right", Q + "deal1_zebra_on_the_right.jpg"]] },
    { name: "Football", base: Q + "deal7_image.jpg", ratio: 360 / 540, note: "Two players of the same class, told apart by what they wear.", queries: [
      ["man in black t-shirt", Q + "deal7_man_in_black_tshirt.jpg"], ["man in blue t-shirt", Q + "deal7_man_in_blue_tshirt.jpg"],
      ["football", Q + "deal7_football.jpg"], ["trees", Q + "deal7_trees.jpg"]] },
    { name: "Desk", base: Q + "deal3_image.jpg", ratio: 427 / 640, note: "The maps stay sharp for small objects.", queries: [
      ["mobile phone", Q + "deal3_mobile_phone.jpg"], ["every racket", Q + "deal3_every_racket.jpg"],
      ["every book", Q + "deal3_every_book.jpg"], ["bottle", Q + "deal3_bottle.jpg"]] },
    { name: "Street", base: Q + "deal4_image.jpg", ratio: 333 / 500, queries: [
      ["man white shirt", Q + "deal4_man_white_shirt.jpg"], ["umbrella", Q + "deal4_umbrella.jpg"],
      ["every car", Q + "deal4_every_car.jpg"], ["building", Q + "deal4_building.jpg"]] },
    { name: "Airport", base: Q + "deal6_image.jpg", ratio: 426 / 639, queries: [
      ["aeroplane wing", Q + "deal6_aeroplane_wing.jpg"], ["every car", Q + "deal6_every_car.jpg"],
      ["building", Q + "deal6_building.jpg"], ["trees", Q + "deal6_trees.jpg"]] },
    { name: "Living room 2", base: Q + "deal2_image.jpg", ratio: 427 / 640, queries: [
      ["sofa", Q + "deal2_sofa.jpg"], ["curtains", Q + "deal2_curtains.jpg"]] },
    { name: "Campsite", base: Q + "deal5_image.jpg", ratio: 425 / 638, queries: [["motorcycle", Q + "deal5_motorcycle.jpg"]] },
  ], { autoplay: true });

  const T3 = (id, name, qs) => ({ name, base: D3 + `text3d_${id}_scene.jpg`, ratio: 0.9, note: name + ". Walls and ceilings that face away from the viewer are removed.",
    queries: qs.map(q => ["every " + q.replace("_", " "), D3 + `text3d_${id}_${q}.jpg`]) });
  explorer("ex3d", [
    { name: "Replica apartment", base: D3 + "replica_scene.jpg", ratio: 1019 / 1100, note: "Replica apartment seen from above, ceiling removed. DEAL trains on single ScanNet rooms.", queries: [
      ["every chair", D3 + "replica_every_chair.jpg"], ["every armchair", D3 + "replica_every_armchair.jpg"], ["every sofa", D3 + "replica_every_sofa.jpg"],
      ["every piano", D3 + "replica_every_piano.jpg", { absent: true }],
      ["every table", D3 + "replica_every_table.jpg"], ["every pillow", D3 + "replica_every_pillow.jpg"], ["every lamp", D3 + "replica_every_lamp.jpg"],
      ["every bathtub", D3 + "replica_every_bathtub.jpg", { absent: true }],
      ["this is a chair. it is at the desk", D3 + "replica_chair_at_desk.jpg", { note: "A failure case. Relations between objects do not transfer, and all chairs respond with similar probability." }]] },
    T3("s0015", "ScanNet classroom", ["chair", "table", "whiteboard", "window"]),
    T3("s0558", "ScanNet office", ["bookshelf", "chair", "table", "window"]),
    T3("s0685", "ScanNet bedroom", ["bed", "shelf", "table", "door"]),
    T3("m5lp1", "Matterport3D bathroom", ["bathtub", "toilet", "cabinet", "sink"]),
    T3("m5lp5", "Matterport3D bedroom", ["bed", "night_stand", "pillow", "lamp"]),
    T3("mac26", "Matterport3D bedroom", ["bed", "curtain", "sofa", "shelves"]),
  ], { originalLabel: "Scene", absentText: "Not in the scene. Presence says no, and the map stays empty." });

  explorer("exPhoto", [
    { name: "ScanNet scene", base: D3 + "imgquery_scene.jpg", ratio: 745 / 1100, note: "A frame of the same scan. DEAL marks the part of the scene that the photo shows.", queries: [
      ["photo from the scene", D3 + "imgquery_frame400.jpg", { thumb: D3 + "imgquery_q400.jpg" }],
      ["photo from the scene", D3 + "imgquery_frame1000.jpg", { thumb: D3 + "imgquery_q1000.jpg" }],
      ["photo from the scene", D3 + "imgquery_frame1400.jpg", { thumb: D3 + "imgquery_q1400.jpg" }],
      ["photo of an office elsewhere", D3 + "imgquery_office_e.jpg", { thumb: D3 + "imgquery_qoffice.jpg", absent: true, badge: "An office in another scan. Presence is 0.00.",
        note: "The overlap head alone still responds.", alt: ["Show the overlap alone", D3 + "imgquery_office_r.jpg"] }],
      ["photo of another bathroom", D3 + "imgquery_other_e.jpg", { thumb: D3 + "imgquery_qother.jpg", absent: true, badge: "A bathroom in another scan. Presence is 0.08.",
        note: "The overlap head alone responds to the sink, since the photo shows a similar one.", alt: ["Show the overlap alone", D3 + "imgquery_other_r.jpg"] }]] },
  ], { originalLabel: "Scene" });

  /* ------------------------------------------------------------ comparison slider
     groups: [{label, ratio, note, lefts: [[label, src]], right: [label, src]}] */
  function compare(id, groups, opts = {}) {
    const root = document.getElementById(id);
    const bar = el("div", "cmp-groups"), stage = el("div", "cmp-stage" + (opts.light ? " light" : ""));
    const R = el("img", "r"), L = el("img", "l"), handle = el("div", "cmp-handle");
    const tl = el("span", "cmp-tag l"), tr = el("span", "cmp-tag r"), range = el("input");
    const lefts = el("div", "cmp-lefts"), note = el("p", "cmp-note");
    range.type = "range"; range.min = 0; range.max = 100; range.step = 0.1; range.value = 50;
    range.setAttribute("aria-label", "Position of the comparison handle");
    R.alt = ""; L.alt = "";
    stage.append(R, L, handle, tl, tr, range);
    if (groups.length > 1) root.append(bar);
    root.append(stage, lefts, note);
    const set = v => stage.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => { touched = true; set(range.value); });
    let g = null, touched = false;

    function left(i) {
      L.src = g.lefts[i][1]; tl.textContent = g.lefts[i][0];
      lefts.querySelectorAll(".chip").forEach((c, k) => c.classList.toggle("on", k === i));
    }
    function load(k) {
      g = groups[k];
      bar.querySelectorAll(".chip").forEach((c, j) => c.classList.toggle("on", j === k));
      stage.style.setProperty("--ratio", (g.ratio * 100).toFixed(2) + "%");
      R.src = g.right[1]; tr.textContent = g.right[0];
      lefts.innerHTML = "";
      if (g.lefts.length > 1) {
        lefts.append("Left side");
        g.lefts.forEach((l, i) => { const c = el("button", "chip plain", l[0]); c.onclick = () => left(i); lefts.appendChild(c); });
      }
      left(0);
      note.textContent = g.note || "";
    }
    groups.forEach((gr, k) => { const c = el("button", "chip" + (opts.plain ? " plain" : ""), gr.label); c.onclick = () => load(k); bar.appendChild(c); });
    load(0);

    // a short sweep the first time the slider scrolls into view shows that it moves
    if (!reduced) new IntersectionObserver((es, io) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      (function step(t) {
        if (touched) return;
        const u = Math.min(1, (t - t0) / 1400), v = 50 + 22 * Math.sin(u * 2 * Math.PI) * (1 - u * 0.3);
        range.value = v; set(v);
        if (u < 1) requestAnimationFrame(step); else { range.value = 50; set(50); }
      })(t0);
    }, { threshold: 0.6 }).observe(stage);
  }

  compare("cmpTrain", [{ label: "train", ratio: 375 / 500,
    note: "Query “train” on Pascal VOC. dino.txt and DINOde also assign the tracks and the overhead lines to the train. DEAL segments only the train.",
    lefts: [["DINOde", CMP + "train_dinode.jpg"], ["dino.txt", CMP + "train_dinotxt.jpg"], ["Ground truth", CMP + "train_gt.jpg"], ["Image", CMP + "train_image.jpg"]],
    right: ["DEAL", CMP + "train_ours.jpg"] }]);

  const street = (q, note) => ({ label: "“" + q + "”", ratio: 0.5, note,
    lefts: [["DINOde", Q + `bonn_dinode_${q}.jpg`], ["Image", Q + "bonn_image.jpg"]], right: ["DEAL", Q + `bonn_deal_${q}.jpg`] });
  compare("cmpStreet", [
    street("car", "DINOde spreads the query over the road. DEAL marks the cars, including the one at the bottom edge."),
    street("dog", "There is no dog in this street. DINOde still spreads similarity over the road and the facades. DEAL returns an empty map."),
    street("notebook", "No notebook either. DEAL returns an empty map."),
    street("building", "Both methods find the buildings."),
    street("pole", "A failure case of DEAL. It responds on the two nearest poles and misses the distant ones that DINOde finds."),
  ]);

  compare("cmpFacade", ["windowpane", "door", "railing", "signboard", "wall", "awning", "floor", "earth"].map(q => ({
    label: "“" + q + "”", ratio: 640 / 480,
    lefts: [["DINOde", Q + `ade1_dinode_${q}.jpg`], ["Image", Q + "ade1_image.jpg"]], right: ["DEAL", Q + `ade1_deal_${q}.jpg`] })));

  const s3 = (id, name, ratio, note) => [
    { label: name + ", labels", ratio, note,
      lefts: [["Mosaic3D", CMP + id + "_mosaic3d_labels.jpg"], ["Ground truth", CMP + id + "_gt.jpg"], ["Scene", CMP + id + "_scene.jpg"]],
      right: ["DEAL", CMP + id + "_deal_labels.jpg"] },
    { label: name + ", errors", ratio, note,
      lefts: [["Mosaic3D", CMP + id + "_mosaic3d_errors.jpg"]], right: ["DEAL", CMP + id + "_deal_errors.jpg"] }];
  compare("cmp3d", [
    ...s3("scene0277", "ScanNet200", 1141 / 1200, "DEAL labels 64% of the annotated points correctly and Mosaic3D 37%. DEAL's main error is the cabinet on the right, which it labels as “wardrobe”."),
    ...s3("scannetpp", "ScanNet++", 960 / 1200, "Neither method saw ScanNet++ during training. DEAL labels 91% of the chairs, 90% of the tables and 95% of the refrigerator correctly. Its errors concentrate on rare classes such as ceiling lamps."),
  ], { light: true, plain: true });

  /* ------------------------------------------------------------ token viewer */
  (function tokens() {
    const TOK = window.TOKENS, N = 32, S = 640, C = S / N;
    const photoC = document.getElementById("tokPhoto"), gridC = document.getElementById("tokGrid");
    if (!TOK || !photoC) return;
    const pc = photoC.getContext("2d"), gc = gridC.getContext("2d");
    const NOTES = {
      dinov3: "DINOv3 learns from images alone. The three people share one color, the grass has another and the trees a third, and nobody labeled anything. These tokens carry no language.",
      clip: "CLIP learns from images and their captions. Its patch tokens show little object structure.",
      siglip2: "SigLIP 2 also learns from captions, and its patch tokens show little object structure too.",
      shared: "One linear layer maps the DINOv3 tokens into the space they share with the text tokens. The people still separate from the background, and all three keep the same color.",
      steered: "The steering transformer reads the image tokens together with the query. The man without a shirt now has a color of his own.",
    };
    const NAMES = { dinov3: "DINOv3", clip: "CLIP", siglip2: "SigLIP 2", shared: "DEAL, shared token space", steered: "DEAL, steered tokens" };
    const THR = 70;
    let mode = "dinov3", hover = -1, anim = null;
    const cur = new Float32Array(N * N * 3);
    TOK[mode].forEach((c, i) => cur.set(c, i * 3));
    const photo = new Image();
    photo.onload = draw;
    photo.src = "static/img/pca/photo.jpg";

    function similar() {
      if (hover < 0) return null;
      const t = TOK[mode], h = t[hover];
      return t.map(c => Math.hypot(c[0] - h[0], c[1] - h[1], c[2] - h[2]) < THR);
    }
    function draw() {
      const sim = similar();
      gc.fillStyle = "#14171C"; gc.fillRect(0, 0, S, S);
      for (let i = 0; i < N * N; i++) {
        const x = (i % N) * C, y = Math.floor(i / N) * C;
        gc.globalAlpha = !sim || sim[i] ? 1 : 0.16;
        gc.fillStyle = `rgb(${cur[i * 3] | 0},${cur[i * 3 + 1] | 0},${cur[i * 3 + 2] | 0})`;
        gc.fillRect(x + 0.5, y + 0.5, C - 1, C - 1);
      }
      gc.globalAlpha = 1;
      if (photo.complete && photo.naturalWidth) pc.drawImage(photo, 0, 0, S, S);
      if (sim) {
        pc.fillStyle = "rgba(10,12,16,.78)";
        for (let i = 0; i < N * N; i++) if (!sim[i]) pc.fillRect((i % N) * C, Math.floor(i / N) * C, C, C);
        for (const ctx of [pc, gc]) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
          ctx.strokeRect((hover % N) * C - 1, Math.floor(hover / N) * C - 1, C + 2, C + 2);
        }
      }
    }
    function setMode(m) {
      mode = m;
      document.querySelectorAll("#tokModes button").forEach(b => b.classList.toggle("on", b.dataset.m === m));
      document.getElementById("tokCap").textContent = NAMES[m];
      document.getElementById("tokNote").textContent = NOTES[m];
      document.getElementById("tokQuery").classList.toggle("off", m !== "steered");
      const from = Float32Array.from(cur), to = TOK[m], t0 = performance.now(), wave = reduced ? 0 : 450, dur = reduced ? 1 : 350;
      cancelAnimationFrame(anim);
      (function step(t) {
        let busy = false;
        for (let i = 0; i < N * N; i++) {
          const delay = ((i % N) + Math.floor(i / N)) / (2 * N - 2) * wave;
          let u = (t - t0 - delay) / dur; u = u < 0 ? 0 : u > 1 ? 1 : u;
          if (u < 1) busy = true;
          const e = u * u * (3 - 2 * u);
          for (let k = 0; k < 3; k++) cur[i * 3 + k] = from[i * 3 + k] + (to[i][k] - from[i * 3 + k]) * e;
        }
        draw();
        if (busy) anim = requestAnimationFrame(step);
      })(t0);
    }
    function onMove(ev) {
      const r = ev.currentTarget.getBoundingClientRect();
      const c = Math.floor((ev.clientX - r.left) / r.width * N), row = Math.floor((ev.clientY - r.top) / r.height * N);
      const h = c >= 0 && c < N && row >= 0 && row < N ? row * N + c : -1;
      if (h !== hover) { hover = h; draw(); }
    }
    for (const cv of [photoC, gridC]) {
      cv.addEventListener("pointermove", onMove);
      cv.addEventListener("pointerdown", onMove);
      cv.addEventListener("pointerleave", () => { hover = -1; draw(); });
    }
    document.querySelectorAll("#tokModes button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.m)));
    setMode("dinov3");
  })();

  /* ------------------------------------------------------------ tables (best and second best computed per column) */
  function table(id, head, rows, opts = {}) {
    const nLab = opts.labels || 1;
    let h = "<thead>";
    if (opts.group) h += "<tr>" + opts.group.map(([t, n]) => `<th colspan="${n}" style="text-align:center">${t}</th>`).join("") + "</tr>";
    h += "<tr>" + head.map((x, i) => `<th class="${i < nLab ? "l" : ""}">${x}</th>`).join("") + "</tr></thead><tbody>";
    const rank = head.map((_, c) => {
      if (c < nLab) return null;
      const v = [...new Set(rows.map(r => r[c]).filter(x => typeof x === "number"))].sort((a, b) => b - a);
      return [v[0], v[1]];
    });
    rows.forEach(r => {
      h += `<tr class="${/DEAL/.test(r[0]) ? "ours" : ""}${r.sep ? " sep" : ""}">` + r.map((v, c) => {
        if (c < nLab) return `<td class="l">${v}</td>`;
        if (typeof v !== "number") return `<td>${v}</td>`;
        const cls = v === rank[c][0] ? "b1" : v === rank[c][1] ? "b2" : "";
        return `<td class="${cls}">${opts.fmt ? opts.fmt(v) : v.toFixed(1)}</td>`;
      }).join("") + "</tr>";
    });
    document.getElementById(id).innerHTML = h + "</tbody>";
  }
  const R = (...a) => a, S = (...a) => Object.assign(a, { sep: true });

  table("t1", ["Method", "Image enc.", "Text enc.", "V20", "V21", "Object", "C59", "C60", "Stuff", "City", "ADE", "Avg"], [
    R("MaskCLIP", "CLIP", "CLIP", 29.4, 23.3, 7.2, 12.4, 11.7, 8.8, 11.5, 7.2, 13.9),
    R("SCLIP", "CLIP", "CLIP", 70.6, 44.0, 26.9, 25.2, 22.3, 17.6, 21.3, 10.9, 29.9),
    R("ClearCLIP", "CLIP", "CLIP", 80.0, "–", "–", 29.6, "–", 19.9, 27.9, 15.0, "–"),
    R("NACLIP", "CLIP", "CLIP", 78.7, 52.2, 29.9, 32.1, 28.7, 21.4, 31.4, 17.3, 36.5),
    R("dino.txt", "DINOv2(reg)", "Custom", 62.1, "–", "–", 30.9, "–", 20.9, 32.1, 20.6, "–"),
    R("FreeDA", "DINOv2", "CLIP", 71.8, 44.9, 24.6, 35.4, 31.1, 24.2, 32.3, 19.4, 35.5),
    R("FreeDA", "CLIP+DINOv2", "CLIP", 85.7, 44.1, 33.9, 39.7, 34.8, 26.3, 33.6, 21.4, 39.9),
    R("ProxyCLIP", "CLIP+DINOv2(reg)", "CLIP", 85.2, 56.6, 36.7, 36.2, 33.0, 24.6, 35.2, 21.6, 41.1),
    R("ProxyCLIP", "CLIP+DINOv3", "CLIP", 84.2, 63.2, 39.5, 40.1, 37.7, 27.0, 35.7, 20.5, 43.5),
    R("ProxyCLIP", "CLIP+DINO", "CLIP", 83.2, 60.6, 39.2, 37.7, 34.5, 25.6, 40.1, 22.6, 42.9),
    R("Talk2DINO", "DINOv2(reg)", "CLIP", 87.1, 60.1, 37.6, 39.1, 34.2, 27.0, 35.8, 21.1, 42.8),
    R("Talk2DINO", "DINOv3", "CLIP", 87.7, 65.9, 48.6, 43.0, 37.9, 32.6, 40.8, 24.2, 47.6),
    R("dino.txt", "DINOv3", "Custom", 90.3, "–", "–", 34.1, "–", 26.0, 36.9, 24.7, "–"),
    R("DINOde", "DINOv3", "OpenCLIP", 91.1, 69.2, 48.0, 44.5, 40.7, 31.6, 45.4, 25.4, 49.5),
    S("DEAL", "DINOv2", "RoBERTa-L", 96.5, 83.8, 62.6, 41.8, 36.9, 28.9, 37.8, 17.7, 50.8),
    R("DEAL", "DINOv3", "RoBERTa-L", 96.8, 85.3, 65.1, 42.8, 37.4, 30.9, 44.8, 19.7, 52.9),
    R("DEAL", "DINOv2", "Qwen-Emb", 96.6, 84.4, 63.4, 42.2, 39.3, 33.1, 43.4, 21.7, 53.0),
    R("DEAL", "DINOv3", "Qwen-Emb", 96.8, 85.1, 65.6, 42.6, 38.1, 33.4, 41.5, 21.0, 53.0),
    R("DEAL", "DINOv2", "CLIP", 96.4, 83.5, 63.0, 42.9, 39.2, 33.4, 38.6, 21.0, 52.3),
    R("DEAL", "DINOv3", "CLIP", 96.8, 84.5, 64.8, 46.4, 41.6, 35.3, 44.6, 23.2, 54.6),
  ], { labels: 3 });

  table("t2", ["Method", "mIoU", "mAcc", "mIoU", "mAcc", "mIoU", "mAcc", "mIoU", "mAcc"], [
    R("OpenScene-3D†", 57.5, 72.4, 8.8, 14.7, 5.7, 10.7, 6.4, 12.2),
    R("PLA", 19.1, 41.5, "–", "–", "–", "–", 1.8, 3.1),
    R("RegionPLC♭", 55.6, 76.3, 11.3, 20.1, 6.2, 13.3, 9.2, 16.4),
    R("OV3D", 64.0, 76.3, "–", "–", "–", "–", 8.7, "–"),
    R("Mosaic3D", 65.0, 82.5, 16.2, 27.1, 8.6, 17.8, 13.0, 24.5),
    S("DEAL (Sonata)", 74.4, 84.8, 12.6, 20.9, 10.0, 16.5, 14.7, 21.1),
  ], { group: [["", 1], ["ScanNet20", 2], ["ScanNet++", 2], ["Matterport3D", 2], ["ScanNet200", 2]] });

  table("t3", ["Method", "gIoU", "N-acc", "gIoU", "N-acc", "gIoU", "N-acc"], [
    R("DINOde", 23.6, 10.5, 34.1, 15.1, 27.3, 16.0),
    R("dino.txt", 28.3, 24.3, 25.7, 23.4, 27.4, 22.3),
    S("DEAL", 66.5, 67.9, 64.0, 60.4, 58.0, 63.1),
  ], { group: [["", 1], ["val", 2], ["testA", 2], ["testB", 2]] });

  table("t4", ["Method", "Supervision", "VOC21", "Stuff"], [
    R("DINOv3 (frozen)", "none", 0.952, 0.932),
    S("CLIP", "caption", 0.814, 0.791),
    R("SigLIP2", "caption", 0.711, 0.723),
    R("dino.txt", "caption", 0.941, 0.914),
    S("DEAL, shared", "dense", 0.953, 0.931),
    R("DEAL, steered", "dense", 0.951, 0.932),
  ], { labels: 2, fmt: v => v.toFixed(3) });
})();
