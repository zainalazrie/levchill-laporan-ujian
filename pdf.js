/* Levchill service report PDF builder. Shared by the page and the local test. */
(function (g) {
  var STEPS = [
    { k: "lantai", t: "Perlindungan lantai", en: "Floor protection", slots: ["Sebelum kerja"] },
    { k: "gas", t: "Bacaan gas", en: "Gas level", slots: ["Sebelum", "Selepas"] },
    { k: "filter", t: "Cuci filter", en: "Filter cleaning", slots: ["Sebelum", "Selepas"] },
    { k: "coil", t: "Cuci coil (evaporator)", en: "Coil cleaning", slots: ["Sebelum", "Selepas"] },
    { k: "blower", t: "Cuci blower / kipas", en: "Blower cleaning", slots: ["Sebelum", "Selepas"] },
    { k: "drain", t: "Salur & dulang air", en: "Drain line & pan", slots: ["Sebelum", "Selepas"] },
    { k: "luar", t: "Cuci unit luar (kompresor)", en: "Outdoor unit cleaning", slots: ["Sebelum", "Selepas"] },
    { k: "suhu", t: "Semakan suhu", en: "Temperature check", slots: ["Selepas servis"] }
  ];
  var JOBS = ["Cleaning and service - canvass", "Cleaning and service - top overhaul", "Cleaning and service - major overhaul", "Repair", "Gas topup", "Installation", "Pemeriksaan"];
  var INSP = {
    slots: ["Masalah ditemui", "Bacaan / bukti"],
    symptoms: ["Tidak sejuk / kurang sejuk", "Bocor air", "Bunyi bising", "Bau tidak menyenangkan", "Tidak hidup", "Mati sendiri / trip", "Berais / beku", "Lampu berkelip / kod ralat", "Remote tidak berfungsi", "Lain-lain"],
    checks: ["Tekanan gas", "Arus kompresor", "Kapasitor", "Kipas dalam (blower)", "Kipas luar", "Salur & dulang air", "Sensor / PCB", "Pendawaian & suis", "Filter & coil", "Remote"],
    findings: ["Gas kurang / bocor", "Kapasitor lemah", "Salur air tersumbat", "Filter / coil sangat kotor", "Motor kipas rosak", "PCB rosak", "Sensor rosak", "Kompresor rosak", "Pendawaian longgar / terbakar", "Remote rosak", "Tiada masalah ditemui", "Lain-lain"],
    actions: ["Servis biasa", "Chemical wash", "Cari bocor & tambah gas", "Tukar kapasitor", "Tukar motor kipas", "Tukar PCB", "Tukar sensor", "Baiki pendawaian", "Tukar kompresor", "Tukar unit baru", "Pantau dahulu"],
    urgency: ["Segera", "Dalam 1 bulan", "Ikut servis seterusnya", "Tiada tindakan"]
  };
  var CONDS = ["Baik", "Berhabuk sedikit", "Kotor", "Sangat kotor", "Rosak / perlu baiki", "Bersih, berfungsi baik"];
  var NAVY = [13, 27, 51], BLUE = [27, 111, 181], CYAN = [59, 184, 232], LIGHT = [234, 244, 251], GREY = [107, 114, 128], INK = [34, 43, 58];
  var CONTACT = "WhatsApp +60 11-5420 4295  |  IG @lev.chill  |  FB Levchill  |  Sentul Perdana, KL";

  function s(v) { return v == null ? "" : String(v); }
  function brandOf(u) { return u.brand === "Lain-lain" ? (s(u.brandX) || "Lain-lain") : s(u.brand); }
  function list(a) { return (a || []).join(", "); }
  function unitLabel(u) {
    var bits = [brandOf(u), s(u.model)].filter(Boolean).join(" ");
    var spec = [u.hp ? s(u.hp) + "HP" : "", s(u.type)].filter(Boolean).join(" ");
    return [bits, spec].filter(Boolean).join(", ");
  }

  /* images: function(ref) -> dataURL or null (already resolved) */
  function build(jsPDF, r, img, opts) {
    opts = opts || {};
    var brand = opts.brand || "Levchill";
    var insp = r.mode === "periksa";
    var TITLE = insp ? "LAPORAN PEMERIKSAAN AIRCOND" : "LAPORAN SERVIS AIRCOND";
    var TITLE_EN = insp ? "Air-Conditioning Inspection Report" : "Air-Conditioning Service Report";
    var SHORT = insp ? "LAPORAN PEMERIKSAAN" : "LAPORAN SERVIS";
    var doc = new jsPDF({ unit: "mm", format: "a4" });
    var W = 210, H = 297, M = 12, CW = W - 2 * M, y = 0;
    var BOTTOM = H - 16;
    var seq = []; /* order of every image drawn, for the post flow */

    function header() {
      doc.setFillColor.apply(doc, NAVY); doc.rect(0, 0, W, 38, "F");
      doc.setFillColor.apply(doc, CYAN); doc.rect(0, 38, W, 1.2, "F");
      var lw = 56, lh = lw * (g.LV_LOGO_RATIO || 0.1736);
      try { doc.addImage(g.LV_LOGO_W, "PNG", M, 7, lw, lh); seq.push("logo"); } catch (e) {}
      doc.setTextColor.apply(doc, CYAN); doc.setFont("helvetica", "bold"); doc.setFontSize(8);
      doc.text("AIRCOND SERVICES & REPAIR", M, 7 + lh + 5);
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
      doc.text(TITLE, M, 7 + lh + 12.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(200, 216, 235);
      doc.text(TITLE_EN, M, 7 + lh + 17.5);
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
      doc.text(s(r.no), W - M, 13, { align: "right" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
      doc.text(s(r.date), W - M, 19, { align: "right" });
      doc.setTextColor(200, 216, 235); doc.setFontSize(7.5);
      doc.text("WhatsApp +60 11-5420 4295", W - M, 27, { align: "right" });
      doc.text("IG @lev.chill  ·  FB Levchill", W - M, 31.5, { align: "right" });
      y = 46;
    }
    var headed = { 1: true };
    function band() {
      var p = doc.internal.getCurrentPageInfo().pageNumber;
      if (headed[p]) return; headed[p] = true;
      doc.setFillColor.apply(doc, NAVY); doc.rect(0, 0, W, 11, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
      doc.text(SHORT + "  ·  " + brand + (opts.draft ? "  ·  DRAF" : ""), M, 7.2);
      doc.setFont("helvetica", "normal");
      doc.text(s(r.no) + "  ·  " + s(r.client), W - M, 7.2, { align: "right" });
      doc.setTextColor.apply(doc, INK);
    }
    function miniHeader() { band(); y = 17; }
    function newPage() { doc.addPage(); miniHeader(); }
    function need(h) { if (y + h > BOTTOM) newPage(); }
    function section(t) {
      need(14);
      doc.setFillColor.apply(doc, NAVY); doc.rect(M, y, CW, 7, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5);
      doc.text(t, M + 2.5, y + 4.9); y += 9.5; doc.setTextColor.apply(doc, INK);
    }
    function para(text, size) {
      text = s(text).trim(); if (!text) text = "-";
      doc.setFont("helvetica", "normal"); doc.setFontSize(size || 9); doc.setTextColor.apply(doc, INK);
      var lines = doc.splitTextToSize(text, CW - 4);
      lines.forEach(function (ln) { need(5); doc.text(ln, M + 2, y + 3.5); y += 4.3; });
      y += 2;
    }
    function table(head, body, colStyles, extra) {
      doc.autoTable(Object.assign({
        startY: y, head: [head], body: body, margin: { left: M, right: M, top: 17, bottom: 18 },
        theme: "grid", styles: { font: "helvetica", fontSize: 8.3, cellPadding: 1.6, lineColor: [185, 199, 221], lineWidth: 0.2, textColor: INK, valign: "middle" },
        headStyles: { fillColor: LIGHT, textColor: NAVY, fontStyle: "bold" },
        columnStyles: colStyles || {},
        rowPageBreak: "avoid",
        willDrawPage: function () { band(); }
      }, extra || {}));
      y = doc.lastAutoTable.finalY + 5;
    }
    function fit(data, bw, bh) {
      var p; try { p = doc.getImageProperties(data); } catch (e) { return null; }
      var k = Math.min(bw / p.width, bh / p.height);
      return { w: p.width * k, h: p.height * k, fmt: (p.fileType || "JPEG").toUpperCase() };
    }
    function photo(data, label, x, yy, bw, bh, tag) {
      doc.setFillColor(241, 244, 249); doc.rect(x, yy, bw, bh, "F");
      var f = data && fit(data, bw, bh);
      if (f) { doc.addImage(data, f.fmt, x + (bw - f.w) / 2, yy + (bh - f.h) / 2, f.w, f.h, undefined, "FAST"); seq.push(tag || "x"); }
      else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(8); doc.text("Tiada gambar", x + bw / 2, yy + bh / 2, { align: "center" }); }
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
      var tw = doc.getTextWidth(label) + 4;
      doc.setFillColor(20, 24, 32); doc.roundedRect(x + 2, yy + 2, tw, 5.2, 1.2, 1.2, "F");
      doc.setTextColor(255, 255, 255); doc.text(label, x + 4, yy + 5.6);
    }

    header();
    doc.setTextColor.apply(doc, INK);

    section("1.  MAKLUMAT KERJA  /  JOB DETAILS");
    var times = [s(r.arrive), s(r.finish)].filter(Boolean).join(" – ");
    table(["", "", "", ""], [
      ["Pelanggan", s(r.client), "Tarikh", s(r.date)],
      ["Premis / lokasi", s(r.premises), "Masa tiba – siap", times],
      ["Orang dihubungi", s(r.contact), "No. telefon", s(r.phone)],
      ["Juruteknik", s(r.tech), "Jenis kerja", insp ? "Pemeriksaan / troubleshooting" : (r.jobs || []).join(", ")]
    ], { 0: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 30 }, 2: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 30 } },
      { showHead: "never" });

    var units = r.units || [];
    section("2.  UNIT & BACAAN  /  UNITS & READINGS");
    table(["No.", "Lokasi", "Jenama / model", "HP", "Jenis", "Gas"],
      units.map(function (u, i) { return [String(i + 1), s(u.loc), [brandOf(u), s(u.model)].filter(Boolean).join(" "), s(u.hp), s(u.type), s(u.refrig)]; }),
      { 0: { cellWidth: 10 }, 3: { cellWidth: 12 } });
    if (insp) table(["No.", "Tekanan gas (psi)", "Suhu udara keluar (°C)", "Arus (A)"],
      units.map(function (u, i) { return [String(i + 1), s(u.psiB), s(u.temp), s(u.amp)]; }), { 0: { cellWidth: 10 } });
    else table(["No.", "Tekanan sebelum (psi)", "Tekanan selepas (psi)", "Tambah gas", "Suhu udara keluar (°C)", "Arus (A)"],
      units.map(function (u, i) { return [String(i + 1), s(u.psiB), s(u.psiA), u.topup === "ya" ? "Ya" : (u.topup === "tidak" ? "Tidak" : ""), s(u.temp), s(u.amp)]; }),
      { 0: { cellWidth: 10 } });
    if (insp) table(["No.", "Keadaan semasa"],
      units.map(function (u, i) { return [String(i + 1), s(u.condB)]; }), { 0: { cellWidth: 10 } });
    else table(["No.", "Keadaan sebelum", "Keadaan selepas"],
      units.map(function (u, i) { return [String(i + 1), s(u.condB), s(u.condA)]; }), { 0: { cellWidth: 10 } });

    function picRow(pics) {
      var bw = (CW - 6) / 2, bh = bw * 0.62;
      need(bh + 6);
      pics.forEach(function (p, i) { photo(p.data, p.label, M + i * (bw + 6), y, bw, bh, p.tag); });
      y += bh + 6;
    }
    if (insp) {
      section("3.  PEMERIKSAAN & GAMBAR  /  INSPECTION & PHOTOS");
      units.forEach(function (u, ui) {
        need(60);
        doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
        doc.text("Unit " + (ui + 1) + "  –  " + (s(u.loc) || "Unit"), M, y + 4);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
        var ul = unitLabel(u); if (ul) doc.text(ul, M, y + 8.5);
        y += 11;
        var q = u.insp || {};
        table(["Perkara", "Keputusan"], [
          ["Simptom dilaporkan", list(u.symptoms) || "-"],
          ["Semakan dibuat", list(u.checks) || "-"],
          ["Punca / penemuan", list(u.findings) || "-"],
          ["Tindakan dicadang", list(u.actions) || "-"],
          ["Keutamaan", s(u.urgency) || "-"],
          ["Catatan juruteknik", s(q.note) || "-"]
        ], { 0: { cellWidth: 44, fontStyle: "bold", textColor: NAVY, fillColor: LIGHT } },
          { showHead: "never", didParseCell: function (d) { if (d.section === "body" && d.row.index === 4 && d.column.index === 1 && d.cell.raw === "Segera") { d.cell.styles.textColor = [194, 38, 29]; d.cell.styles.fontStyle = "bold"; } } });
        var pics = (q.photos || []).map(function (p, i) { return { data: p ? img(p) : null, label: INSP.slots[i] || "", tag: [ui, "insp", i] }; }).filter(function (p) { return p.data; });
        if (pics.length) picRow(pics);
        y += 2;
      });
    } else {
    section("3.  KERJA DIBUAT & GAMBAR  /  WORK DONE & PHOTOS");
    units.forEach(function (u, ui) {
      need(72);
      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
      doc.text("Unit " + (ui + 1) + "  –  " + (s(u.loc) || "Unit"), M, y + 4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
      var ul = unitLabel(u); if (ul) doc.text(ul, M, y + 8.5);
      y += 11;
      var steps = u.steps || {};
      var rows = STEPS.map(function (st) {
        var v = steps[st.k] || {};
        return [st.t, v.done ? "Dibuat" : "-", s(v.note)];
      });
      table(["Langkah", "Status", "Catatan"], rows, { 0: { cellWidth: 52 }, 1: { cellWidth: 18 } },
        { didParseCell: function (d) { if (d.section === "body" && d.column.index === 1 && d.cell.raw === "Dibuat") { d.cell.styles.textColor = [22, 128, 61]; d.cell.styles.fontStyle = "bold"; } } });
      STEPS.forEach(function (st) {
        var v = steps[st.k] || {};
        var pics = (v.photos || []).map(function (p, i) { return { data: p ? img(p) : null, label: st.slots[i] || "", tag: [ui, st.k, i] }; }).filter(function (p) { return p.data; });
        if (!pics.length) return;
        var bw = (CW - 6) / 2, bh = bw * 0.62;
        need(bh + 12);
        doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor.apply(doc, INK);
        doc.text(st.t, M, y + 4);
        var tw0 = doc.getTextWidth(st.t);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor.apply(doc, GREY);
        doc.text(st.en, M + tw0 + 3, y + 4);
        var extra = "";
        if (st.k === "gas" && (u.psiB || u.psiA)) extra = "Sebelum " + (s(u.psiB) || "-") + " psi, selepas " + (s(u.psiA) || "-") + " psi" + (u.topup === "ya" ? ", gas ditambah" : u.topup === "tidak" ? ", tidak tambah gas" : "");
        if (st.k === "suhu" && u.temp) extra = "Suhu udara keluar: " + s(u.temp) + " °C";
        if (extra) { doc.setTextColor.apply(doc, NAVY); doc.setFont("helvetica", "bold"); doc.text(extra, W - M, y + 4, { align: "right" }); }
        y += 6.5;
        pics.forEach(function (p, i) { photo(p.data, p.label, M + i * (bw + 6), y, bw, bh, p.tag); });
        y += bh + 6;
      });
      y += 2;
    });
    }

    section(insp ? "4.  RUMUSAN PEMERIKSAAN  /  SUMMARY" : "4.  PENEMUAN  /  FINDINGS");
    para(r.issues);

    var parts = (r.parts || []).filter(function (p) { return s(p.item).trim(); });
    section("5.  ALAT GANTI & BAHAN  /  PARTS & MATERIALS");
    if (parts.length) table(["Item", "Kuantiti"], parts.map(function (p) { return [s(p.item), s(p.qty)]; }), { 1: { cellWidth: 30 } });
    else para("Tiada alat ganti digunakan.");

    section("6.  CADANGAN  /  RECOMMENDATIONS");
    para(r.recs);
    table(["", ""], [
      ["Servis seterusnya (dicadang)", s(r.next)],
      ["Waranti kerja", s(r.warranty) || "-"]
    ], { 0: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 55 } }, { showHead: "never" });

    need(10);
    doc.setDrawColor.apply(doc, NAVY); doc.setLineWidth(0.35); doc.rect(M, y, 3.6, 3.6);
    if (r.mediaOk) { doc.setLineWidth(0.6); doc.line(M + 0.7, y + 1.9, M + 1.5, y + 2.9); doc.line(M + 1.5, y + 2.9, M + 3.1, y + 0.6); }
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); doc.setTextColor.apply(doc, NAVY);
    doc.text("Pelanggan membenarkan gambar kerja (tanpa nama premis atau maklumat pesakit) dikongsi di media sosial Levchill.", M + 5.5, y + 3);
    y += 9;

    need(58);
    section("7.  PENGESAHAN  /  ACKNOWLEDGEMENT");
    var half = (CW - 6) / 2, bx = M + half + 6, top = y;
    doc.setDrawColor(185, 199, 221); doc.setLineWidth(0.2);
    doc.rect(M, top, half, 42); doc.rect(bx, top, half, 42);
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, NAVY);
    doc.text("Disediakan oleh (" + brand + ")", M + 2.5, top + 5);
    doc.text("Diterima oleh pelanggan", bx + 2.5, top + 5);
    doc.setFont("helvetica", "normal"); doc.setTextColor.apply(doc, INK);
    var tsig = r.techSignImg ? img(r.techSignImg) : null;
    if (tsig) { var tf = fit(tsig, half - 10, 24); if (tf) { doc.addImage(tsig, tf.fmt, M + 5, top + 7.5, tf.w, tf.h); seq.push("sig"); } }
    else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(7.5); doc.text("Belum ditandatangani", M + half / 2, top + 20, { align: "center" }); doc.setTextColor.apply(doc, INK); doc.setFontSize(8.5); }
    doc.text("Nama: " + s(r.tech), M + 2.5, top + 36);
    doc.text(r.techSignedAt ? "Ditandatangani: " + s(r.techSignedAt) : "Tarikh: " + s(r.date), M + 2.5, top + 40);
    var sig = r.signImg ? img(r.signImg) : null;
    if (sig) { var f = fit(sig, half - 10, 24); if (f) { doc.addImage(sig, f.fmt, bx + 5, top + 7.5, f.w, f.h); seq.push("sig"); } }
    else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(7.5); doc.text("Belum ditandatangani", bx + half / 2, top + 20, { align: "center" }); doc.setTextColor.apply(doc, INK); doc.setFontSize(8.5); }
    doc.text("Nama: " + s(r.signName), bx + 2.5, top + 36);
    doc.text("Ditandatangani: " + s(r.signedAt), bx + 2.5, top + 40);
    y = top + 46;

    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) {
      doc.setPage(i);
      if (opts.draft) {
        try { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.12 })); } catch (e) {}
        doc.setFont("helvetica", "bold"); doc.setFontSize(110); doc.setTextColor(194, 38, 29);
        doc.text("DRAF", W / 2, H / 2 + 20, { align: "center", angle: 35 });
        try { doc.restoreGraphicsState(); } catch (e) {}
      }
      doc.setDrawColor(185, 199, 221); doc.setLineWidth(0.2); doc.line(M, H - 12, W - M, H - 12);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor.apply(doc, GREY);
      doc.text(brand + "  ·  Servis aircond rumah, klinik & pejabat  ·  " + CONTACT, M, H - 8);
      doc.text("Muka surat " + i + " / " + n, W - M, H - 8, { align: "right" });
    }

    /* v3: machine-readable summary for the "laporan jadi post" flow. No customer name, phone or address. */
    try {
      var post = {
        v: 1, no: s(r.no), date: s(r.date), mode: insp ? "periksa" : "servis", draft: !!opts.draft,
        mediaOk: !!r.mediaOk, jobs: r.jobs || [],
        units: units.map(function (u) {
          var st = u.steps || {};
          return { brand: brandOf(u), hp: s(u.hp), type: s(u.type), refrig: s(u.refrig), condB: s(u.condB), condA: s(u.condA),
            psiB: s(u.psiB), psiA: s(u.psiA), topup: s(u.topup), temp: s(u.temp),
            done: STEPS.filter(function (x) { return (st[x.k] || {}).done; }).map(function (x) { return x.k; }),
            findings: u.findings || [], actions: u.actions || [] };
        }),
        imgs: seq
      };
      var js = JSON.stringify(post), b64 = (typeof btoa === "function") ? btoa(unescape(encodeURIComponent(js))) : Buffer.from(js, "utf8").toString("base64");
      doc.setProperties({ title: (insp ? "Laporan pemeriksaan " : "Laporan servis ") + s(r.no), subject: "Levchill", creator: "Levchill laporan v3", keywords: "LVPOST1:" + b64 });
    } catch (e) {}
    return doc;
  }

  g.LVPDF = { build: build, STEPS: STEPS, JOBS: JOBS, INSP: INSP, CONDS: CONDS, brandOf: brandOf };
})(typeof window !== "undefined" ? window : globalThis);
