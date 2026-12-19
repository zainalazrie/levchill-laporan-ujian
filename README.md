# Laporan servis Levchill (ujian)

Versi ujian borang laporan servis Levchill tanpa login. Laporan disimpan pada telefon pengguna sahaja; PDF dikongsi melalui WhatsApp.

## Dashboard (v6, 19 Dec 2026)

`dashboard.html`: boss and subcontractor dashboards. Sign in with a PIN. Data is read live from FM Master through Apps Script (URL in `config.js`), so no customer data is stored in this repo. Without a URL the dashboard opens in sample mode (`dashboard.html?contoh=boss` or `?contoh=subkon`).
