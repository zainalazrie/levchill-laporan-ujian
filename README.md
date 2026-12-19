# Laporan servis Levchill (ujian)

Versi ujian borang laporan servis Levchill tanpa login. Laporan disimpan pada telefon pengguna sahaja; PDF dikongsi melalui WhatsApp.

## Papan (v4, 19 Dis 2026)

`dashboard.html`: papan boss dan subkon. Masuk dengan PIN. Data dibaca terus dari FM Master melalui Apps Script (URL dalam `config.js`), jadi tiada data pelanggan disimpan dalam repo ini. Tanpa URL, papan buka dalam mod contoh (`dashboard.html?contoh=boss` atau `?contoh=subkon`).
