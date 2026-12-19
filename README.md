# Laporan servis Levchill (ujian)

Versi ujian borang laporan servis Levchill tanpa login. Laporan disimpan pada telefon pengguna sahaja; PDF dikongsi melalui WhatsApp.

## Dashboard (v6, 19 Dec 2026)

`dashboard.html`: boss and subcontractor dashboards. Sign in with a PIN. Data is read live from FM Master through Apps Script (URL in `config.js`), so no customer data is stored in this repo. Without a URL the dashboard opens in sample mode (`dashboard.html?contoh=boss` or `?contoh=subkon`).

## Dashboard live (v7, 19 Dec 2026)

The dashboard is now connected to FM Master through the Levchill Dashboard Apps Script (owned by levchill.plt). Sign in with a PIN: boss PIN in FM Master > Config > dash_boss_pin, subcontractor PINs in FM Master > Subcons > dashboard_pin. Sample mode is still at `dashboard.html?contoh=boss` or `?contoh=subkon`.

## Bilingual report (v8, 19 Dec 2026)

The service report form and its PDF now show English first with Malay underneath. Saved report data keeps its Malay values, so old drafts and the report-to-post flow keep working. Wording lives in `i18n.js`.

## Relocation report (v9, 19 Dec 2026)

New report type: Relocation (Pindah unit), with its own work steps and before/after photos: old location, pump down, dismantle, new location & bracket, piping & insulation, vacuum, leak test, test run, site clean-up. Each unit has an old and a new location. A dashboard job whose type says Relocation opens the form straight in this mode. Relocation reports are not turned into social posts.
