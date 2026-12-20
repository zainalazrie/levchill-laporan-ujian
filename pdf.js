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
  /* v9: relocation job (pindah unit) has its own work steps */
  var RELO = [
    { k: "asal", t: "Lokasi asal", en: "Old location", slots: ["Sebelum kerja"] },
    { k: "pumpdown", t: "Pump down gas", en: "Pump down", slots: ["Bacaan / bukti"] },
    { k: "tanggal", t: "Tanggal unit", en: "Dismantle unit", slots: ["Semasa kerja"] },
    { k: "baru", t: "Lokasi baru & bracket", en: "New location & bracket", slots: ["Sebelum", "Selepas"] },
    { k: "paip", t: "Paip & insulasi", en: "Piping & insulation", slots: ["Sebelum", "Selepas"] },
    { k: "vakum", t: "Vakum sistem", en: "Vacuum", slots: ["Bacaan / bukti"] },
    { k: "bocor", t: "Ujian kebocoran", en: "Leak test", slots: ["Bacaan / bukti"] },
    { k: "ujian", t: "Uji jalan & suhu", en: "Test run & temperature", slots: ["Selepas kerja"] },
    { k: "kemas", t: "Kemas tapak", en: "Site clean-up", slots: ["Selepas kerja"] }
  ];
  /* outdoor unit photos for every report type (v9.13, boss 20 Dec: "takda ruang outdoor unit") */
  var OUT = { k: "out", t: "Unit luar (outdoor)", en: "Outdoor unit", slots: ["Unit luar sebelum", "Unit luar selepas", "Label nama unit luar"] };
  function stepsFor(mode) { return mode === "pindah" ? RELO : STEPS; }
  var JOBS = ["Cleaning and service - canvass", "Cleaning and service - top overhaul", "Cleaning and service - major overhaul", "Repair", "Gas topup", "Installation", "Relocation", "Pemeriksaan"];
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
  /* bilingual helpers: English first, Malay underneath (v8) */
  function T() { return g.LVT || { tr: function () { return null; }, both: function (x) { return x; }, pair: function (x) { return x; } }; }
  function L(ms) { var e = T().tr(ms); return e && e !== ms ? e + "\n" + ms : ms; }
  function B(v) { v = s(v); return v ? T().both(v) : v; }
  function P(v) { v = s(v); return v ? T().pair(v) : v; }
  function blist(a) { return (a || []).map(B).join(", "); }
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
    var relo = r.mode === "pindah", SS = stepsFor(r.mode);
    var TITLE = insp ? "AIRCOND INSPECTION REPORT" : relo ? "AIRCOND RELOCATION REPORT" : "AIRCOND SERVICE REPORT";
    var TITLE_EN = insp ? "Laporan Pemeriksaan Aircond" : relo ? "Laporan Pindah Unit Aircond" : "Laporan Servis Aircond";
    var SHORT = insp ? "INSPECTION REPORT" : relo ? "RELOCATION REPORT" : "SERVICE REPORT";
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
      doc.text(SHORT + "  ·  " + brand + (opts.draft ? "  ·  DRAFT / DRAF" : ""), M, 7.2);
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
      else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(8); doc.text("No photo / Tiada gambar", x + bw / 2, yy + bh / 2, { align: "center" }); }
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
      var tw = doc.getTextWidth(label) + 4;
      doc.setFillColor(20, 24, 32); doc.roundedRect(x + 2, yy + 2, tw, 5.2, 1.2, 1.2, "F");
      doc.setTextColor(255, 255, 255); doc.text(label, x + 4, yy + 5.6);
    }

    header();
    doc.setTextColor.apply(doc, INK);

    section("1.  JOB DETAILS  /  MAKLUMAT KERJA");
    var times = [s(r.arrive), s(r.finish)].filter(Boolean).join(" – ");
    table(["", "", "", ""], [
      ["Customer\nPelanggan", s(r.client), "Date\nTarikh", s(r.date)],
      ["Premises / location\nPremis / lokasi", s(r.premises), "Arrival – finish\nMasa tiba – siap", times],
      ["Contact person\nOrang dihubungi", s(r.contact), "Phone no.\nNo. telefon", s(r.phone)],
      ["Technician\nJuruteknik", s(r.tech), "Job type\nJenis kerja", insp ? "Inspection / troubleshooting (Pemeriksaan)" : (r.jobs || []).join(", ")]
    ], { 0: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 30 }, 2: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 30 } },
      { showHead: "never" });
    var visits = r.visits || [];
    if (visits.length) {
      var vrows = visits.map(function (v, i) { return ["Visit " + (i + 1) + "\nLawatan " + (i + 1), s(v.date), [s(v.arrive), s(v.finish)].filter(Boolean).join(" – "), [B(v.reason), s(v.note)].filter(Boolean).join(". ")]; });
      vrows.push(["Visit " + (visits.length + 1) + "\nLawatan " + (visits.length + 1), s(r.date), times, r.status === "dihantar" ? "Job completed / Kerja selesai" : "In progress / Sedang dibuat"]);
      table(["Visit\nLawatan", "Date\nTarikh", "Time\nMasa", "Reason / note\nSebab / catatan"], vrows, { 0: { cellWidth: 24, fontStyle: "bold", textColor: NAVY }, 1: { cellWidth: 24 }, 2: { cellWidth: 26 } });
    }

    var units = r.units || [];
    section("2.  UNITS & READINGS  /  UNIT & BACAAN");
    function locOf(u) { return B(u.loc) + (relo && s(u.newLoc) ? "  >  " + B(u.newLoc) : ""); }
    table(["No.", relo ? "Old > new location\nLokasi asal > baru" : "Location\nLokasi", "Brand / model\nJenama / model", "HP", "Type\nJenis", "Gas"],
      units.map(function (u, i) { return [String(i + 1), locOf(u), [B(brandOf(u)), s(u.model)].filter(Boolean).join(" "), s(u.hp), B(u.type), B(u.refrig)]; }),
      { 0: { cellWidth: 10 }, 3: { cellWidth: 12 } });
    if (insp) table(["No.", "Gas pressure (psi)\nTekanan gas", "Air out temp. (°C)\nSuhu udara keluar", "Current (A)\nArus"],
      units.map(function (u, i) { return [String(i + 1), s(u.psiB), s(u.temp), s(u.amp)]; }), { 0: { cellWidth: 10 } });
    else table(["No.", relo ? "Pressure before move (psi)\nTekanan asal" : "Pressure before (psi)\nTekanan sebelum", relo ? "Pressure after move (psi)\nTekanan selepas pindah" : "Pressure after (psi)\nTekanan selepas", "Gas topped up\nTambah gas", "Air out temp. (°C)\nSuhu udara keluar", "Current (A)\nArus"],
      units.map(function (u, i) { return [String(i + 1), s(u.psiB), s(u.psiA), u.topup === "ya" ? "Yes / Ya" : (u.topup === "tidak" ? "No / Tidak" : ""), s(u.temp), s(u.amp)]; }),
      { 0: { cellWidth: 10 } });
    if (insp) table(["No.", "Current condition\nKeadaan semasa"],
      units.map(function (u, i) { return [String(i + 1), B(u.condB)]; }), { 0: { cellWidth: 10 } });
    else table(["No.", "Condition before\nKeadaan sebelum", "Condition after\nKeadaan selepas"],
      units.map(function (u, i) { return [String(i + 1), B(u.condB), B(u.condA)]; }), { 0: { cellWidth: 10 } });

    function picRow(pics) {
      var bw = (CW - 6) / 2, bh = bw * 0.62;
      need(bh + 6);
      pics.forEach(function (p, i) { photo(p.data, p.label, M + i * (bw + 6), y, bw, bh, p.tag); });
      y += bh + 6;
    }
    function outBlock(u, ui) {
      var v = (u.steps || {}).out || {};
      var pics = (v.photos || []).map(function (p, i) { return { data: p ? img(p) : null, label: P(OUT.slots[i] || ""), tag: [ui, "out", i] }; }).filter(function (p) { return p.data; });
      if (!pics.length && !s(u.outLoc) && !s(v.note)) return;
      need(pics.length ? 60 : 12);
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor.apply(doc, INK);
      doc.text(OUT.en, M, y + 4);
      var tw0 = doc.getTextWidth(OUT.en);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor.apply(doc, GREY);
      doc.text(OUT.t, M + tw0 + 3, y + 4);
      var info = [s(u.outLoc) ? "Location / Lokasi: " + B(u.outLoc) : "", s(v.note)].filter(Boolean).join("  |  ");
      if (info) { doc.setTextColor.apply(doc, NAVY); doc.setFont("helvetica", "bold"); doc.text(doc.splitTextToSize(info, CW - tw0 - 40)[0], W - M, y + 4, { align: "right" }); }
      y += 6.5;
      for (var i = 0; i < pics.length; i += 2) picRow(pics.slice(i, i + 2));
    }
    if (insp) {
      section("3.  INSPECTION & PHOTOS  /  PEMERIKSAAN & GAMBAR");
      units.forEach(function (u, ui) {
        need(60);
        doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
        doc.text("Unit " + (ui + 1) + "  –  " + (locOf(u) || "Unit"), M, y + 4);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
        var ul = unitLabel(u); if (ul) doc.text(ul, M, y + 8.5);
        y += 11;
        var q = u.insp || {};
        table(["Item", "Result"], [
          ["Symptoms reported\nSimptom dilaporkan", blist(u.symptoms) || "-"],
          ["Checks done\nSemakan dibuat", blist(u.checks) || "-"],
          ["Cause / findings\nPunca / penemuan", blist(u.findings) || "-"],
          ["Recommended action\nTindakan dicadang", blist(u.actions) || "-"],
          ["Priority\nKeutamaan", B(u.urgency) || "-"],
          ["Technician note\nCatatan juruteknik", s(q.note) || "-"]
        ], { 0: { cellWidth: 44, fontStyle: "bold", textColor: NAVY, fillColor: LIGHT } },
          { showHead: "never", didParseCell: function (d) { if (d.section === "body" && d.row.index === 4 && d.column.index === 1 && d.cell.raw === B("Segera")) { d.cell.styles.textColor = [194, 38, 29]; d.cell.styles.fontStyle = "bold"; } } });
        var pics = (q.photos || []).map(function (p, i) { return { data: p ? img(p) : null, label: P(INSP.slots[i] || ""), tag: [ui, "insp", i] }; }).filter(function (p) { return p.data; });
        if (pics.length) picRow(pics);
        outBlock(u, ui);
        y += 2;
      });
    } else {
    section("3.  WORK DONE & PHOTOS  /  KERJA DIBUAT & GAMBAR");
    units.forEach(function (u, ui) {
      need(72);
      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor.apply(doc, NAVY);
      doc.text("Unit " + (ui + 1) + "  –  " + (locOf(u) || "Unit"), M, y + 4);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, GREY);
      var ul = unitLabel(u); if (ul) doc.text(ul, M, y + 8.5);
      y += 11;
      var steps = u.steps || {};
      var rows = SS.map(function (st) {
        var v = steps[st.k] || {};
        return [st.en + "\n" + st.t, v.done ? "Done\nDibuat" : "-", s(v.note)];
      });
      table(["Step\nLangkah", "Status", "Note\nCatatan"], rows, { 0: { cellWidth: 56 }, 1: { cellWidth: 18 } },
        { didParseCell: function (d) { if (d.section === "body" && d.column.index === 1 && d.cell.raw === "Done\nDibuat") { d.cell.styles.textColor = [22, 128, 61]; d.cell.styles.fontStyle = "bold"; } } });
      SS.forEach(function (st) {
        var v = steps[st.k] || {};
        var pics = (v.photos || []).map(function (p, i) { return { data: p ? img(p) : null, label: P(st.slots[i] || ""), tag: [ui, st.k, i] }; }).filter(function (p) { return p.data; });
        if (!pics.length) return;
        var bw = (CW - 6) / 2, bh = bw * 0.62;
        need(bh + 12);
        doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor.apply(doc, INK);
        doc.text(st.en, M, y + 4);
        var tw0 = doc.getTextWidth(st.en);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor.apply(doc, GREY);
        doc.text(st.t, M + tw0 + 3, y + 4);
        var extra = "";
        if ((st.k === "gas" || st.k === "ujian") && (u.psiB || u.psiA)) extra = "Before " + (s(u.psiB) || "-") + " psi, after " + (s(u.psiA) || "-") + " psi" + (u.topup === "ya" ? ", gas topped up" : u.topup === "tidak" ? ", no gas added" : "");
        if ((st.k === "suhu" || st.k === "ujian") && u.temp) extra = (extra ? extra + ", air out " : "Air out temperature: ") + s(u.temp) + " °C";
        if (extra) { doc.setTextColor.apply(doc, NAVY); doc.setFont("helvetica", "bold"); doc.text(extra, W - M, y + 4, { align: "right" }); }
        y += 6.5;
        pics.forEach(function (p, i) { photo(p.data, p.label, M + i * (bw + 6), y, bw, bh, p.tag); });
        y += bh + 6;
      });
      outBlock(u, ui);
      y += 2;
    });
    }

    section(insp ? "4.  SUMMARY  /  RUMUSAN PEMERIKSAAN" : "4.  FINDINGS  /  PENEMUAN");
    para(r.issues);

    var parts = (r.parts || []).filter(function (p) { return s(p.item).trim(); });
    section("5.  PARTS & MATERIALS  /  ALAT GANTI & BAHAN");
    if (parts.length) table(["Item", "Quantity\nKuantiti"], parts.map(function (p) { return [B(p.item), s(p.qty)]; }), { 1: { cellWidth: 30 } });
    else para("No parts used. / Tiada alat ganti digunakan.");

    section("6.  RECOMMENDATIONS  /  CADANGAN");
    para(r.recs);
    table(["", ""], [
      ["Next service (recommended)\nServis seterusnya (dicadang)", s(r.next)],
      ["Work warranty\nWaranti kerja", B(r.warranty) || "-"]
    ], { 0: { fontStyle: "bold", textColor: NAVY, fillColor: LIGHT, cellWidth: 55 } }, { showHead: "never" });

    need(10);
    doc.setDrawColor.apply(doc, NAVY); doc.setLineWidth(0.35); doc.rect(M, y, 3.6, 3.6);
    if (r.mediaOk) { doc.setLineWidth(0.6); doc.line(M + 0.7, y + 1.9, M + 1.5, y + 2.9); doc.line(M + 1.5, y + 2.9, M + 3.1, y + 0.6); }
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); doc.setTextColor.apply(doc, NAVY);
    doc.text("Customer allows work photos (with no premises name or patient details) to be shared on Levchill social media.", M + 5.5, y + 3);
    doc.setTextColor.apply(doc, GREY); doc.setFontSize(7.5);
    doc.text("Pelanggan membenarkan gambar kerja (tanpa nama premis atau maklumat pesakit) dikongsi di media sosial Levchill.", M + 5.5, y + 6.8);
    y += 12;

    need(58);
    section("7.  ACKNOWLEDGEMENT  /  PENGESAHAN");
    var half = (CW - 6) / 2, bx = M + half + 6, top = y;
    doc.setDrawColor(185, 199, 221); doc.setLineWidth(0.2);
    doc.rect(M, top, half, 42); doc.rect(bx, top, half, 42);
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor.apply(doc, NAVY);
    doc.text("Prepared by (" + brand + ")  /  Disediakan oleh", M + 2.5, top + 5);
    doc.text("Received by customer  /  Diterima oleh pelanggan", bx + 2.5, top + 5);
    doc.setFont("helvetica", "normal"); doc.setTextColor.apply(doc, INK);
    var tsig = r.techSignImg ? img(r.techSignImg) : null;
    if (tsig) { var tf = fit(tsig, half - 10, 24); if (tf) { doc.addImage(tsig, tf.fmt, M + 5, top + 7.5, tf.w, tf.h); seq.push("sig"); } }
    else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(7.5); doc.text("Not signed yet / Belum ditandatangani", M + half / 2, top + 20, { align: "center" }); doc.setTextColor.apply(doc, INK); doc.setFontSize(8.5); }
    doc.text("Name / Nama: " + s(r.tech), M + 2.5, top + 36);
    doc.text(r.techSignedAt ? "Signed / Ditandatangani: " + s(r.techSignedAt) : "Date / Tarikh: " + s(r.date), M + 2.5, top + 40);
    var sig = r.signImg ? img(r.signImg) : null;
    if (sig) { var f = fit(sig, half - 10, 24); if (f) { doc.addImage(sig, f.fmt, bx + 5, top + 7.5, f.w, f.h); seq.push("sig"); } }
    else { doc.setTextColor.apply(doc, GREY); doc.setFontSize(7.5); doc.text("Not signed yet / Belum ditandatangani", bx + half / 2, top + 20, { align: "center" }); doc.setTextColor.apply(doc, INK); doc.setFontSize(8.5); }
    doc.text("Name / Nama: " + s(r.signName), bx + 2.5, top + 36);
    doc.text("Signed / Ditandatangani: " + s(r.signedAt), bx + 2.5, top + 40);
    y = top + 46;

    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) {
      doc.setPage(i);
      if (opts.draft) {
        try { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.12 })); } catch (e) {}
        doc.setFont("helvetica", "bold"); doc.setFontSize(110); doc.setTextColor(194, 38, 29);
        doc.text("DRAFT", W / 2, H / 2 + 20, { align: "center", angle: 35 });
        try { doc.restoreGraphicsState(); } catch (e) {}
      }
      doc.setDrawColor(185, 199, 221); doc.setLineWidth(0.2); doc.line(M, H - 12, W - M, H - 12);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor.apply(doc, GREY);
      doc.text(brand + "  ·  Aircond service for homes, clinics & offices  ·  " + CONTACT, M, H - 8);
      doc.text("Page " + i + " of " + n, W - M, H - 8, { align: "right" });
    }

    /* v3: machine-readable summary for the "laporan jadi post" flow. No customer name, phone or address. */
    try {
      var post = {
        v: 1, no: s(r.no), date: s(r.date), mode: insp ? "periksa" : relo ? "pindah" : "servis", draft: !!opts.draft,
        mediaOk: !!r.mediaOk, jobs: r.jobs || [],
        units: units.map(function (u) {
          var st = u.steps || {};
          return { brand: brandOf(u), hp: s(u.hp), type: s(u.type), refrig: s(u.refrig), condB: s(u.condB), condA: s(u.condA),
            psiB: s(u.psiB), psiA: s(u.psiA), topup: s(u.topup), temp: s(u.temp),
            done: SS.filter(function (x) { return (st[x.k] || {}).done; }).map(function (x) { return x.k; }),
            findings: u.findings || [], actions: u.actions || [] };
        }),
        imgs: seq
      };
      var js = JSON.stringify(post), b64 = (typeof btoa === "function") ? btoa(unescape(encodeURIComponent(js))) : Buffer.from(js, "utf8").toString("base64");
      doc.setProperties({ title: (insp ? "Laporan pemeriksaan " : relo ? "Laporan pindah unit " : "Laporan servis ") + s(r.no), subject: "Levchill", creator: "Levchill laporan v8", keywords: "LVPOST1:" + b64 });
    } catch (e) {}
    return doc;
  }

  g.LVPDF = { build: build, STEPS: STEPS, RELO: RELO, OUT: OUT, stepsFor: stepsFor, JOBS: JOBS, INSP: INSP, CONDS: CONDS, brandOf: brandOf };
})(typeof window !== "undefined" ? window : globalThis);
