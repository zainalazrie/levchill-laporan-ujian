(function (g) {
  function P(k) { return k ? { demo: k } : null; }
  g.LV_DEMO = function () {
    return {
      id: "contoh", demo: true, no: "LV-261215-01", date: "15/12/2026",
      client: "Klinik Contoh Sdn Bhd (data contoh)", premises: "Tingkat bawah, Sentul, KL", contact: "Cik Aina (penyelia klinik)", phone: "012-000 0000",
      tech: "Ahmad (Levchill)", arrive: "9:30 pagi", finish: "12:45 tgh", jobs: ["Cleaning and service - top overhaul", "Gas topup"],
      units: [
        { id: "u1", loc: "Ruang menunggu", brand: "Daikin", model: "FTKF25", hp: "1.0", type: "Dinding", refrig: "R32",
          psiB: "118", psiA: "132", topup: "ya", temp: "13", amp: "4.2", condB: "Filter berhabuk, kurang sejuk", condA: "Bersih, sejuk normal",
          steps: {
            lantai: { done: true, photos: [P("lantai_b")] },
            gas: { done: true, photos: [P("gas_b"), P("gas_a")], note: "Tambah gas R32" },
            filter: { done: true, photos: [P("filter_b"), P("filter_a")] },
            coil: { done: true, photos: [P("coil_b"), P("coil_a")], note: "Chemical wash" },
            blower: { done: true, photos: [] },
            drain: { done: true, photos: [], note: "Flush salur air" },
            luar: { done: true, photos: [P("luar_b"), P("luar_a")] },
            suhu: { done: true, photos: [P("suhu_a")] }
          } },
        { id: "u2", loc: "Bilik doktor 1", brand: "Panasonic", model: "CS-PU12", hp: "1.5", type: "Dinding", refrig: "R32",
          psiB: "135", psiA: "135", topup: "tidak", temp: "12", amp: "5.6", condB: "Bunyi bising sedikit", condA: "Bersih, bunyi normal",
          steps: { lantai: { done: true, photos: [] }, gas: { done: true, photos: [] }, filter: { done: true, photos: [] }, coil: { done: true, photos: [] },
            blower: { done: true, photos: [] }, drain: { done: true, photos: [] }, luar: { done: false, photos: [], note: "Unit luar di bumbung, tiada akses" }, suhu: { done: true, photos: [] } } }
      ],
      issues: "1. Unit 1: tekanan gas rendah (118 psi). Gas R32 ditambah hingga 132 psi. Tiada kebocoran ketara semasa pemeriksaan.\n2. Unit 2: unit luar di bumbung tidak dapat diakses hari ini.",
      parts: [{ item: "Gas R32", qty: "0.5 kg" }, { item: "Cecair chemical wash", qty: "1 botol" }],
      recs: "1. Servis setiap 3 bulan kerana unit klinik dipakai lebih 10 jam sehari.\n2. Sediakan akses ke bumbung untuk servis unit luar Unit 2 pada lawatan seterusnya.",
      next: "15/03/2027", warranty: "", mediaOk: true,
      techSignImg: P("sig_t"), techSignedAt: "15/12/2026, 12:44 tgh", signName: "Aina binti Contoh", signImg: P("sig"), signedAt: "15/12/2026, 12:47 tgh"
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
