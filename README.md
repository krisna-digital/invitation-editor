# invitation-editor — KRISNA DIGITAL INVITATION

```powershell
Copy-Item .env.example .env   # isi nilainya
npm ci
npm run dev
npm run build
```
Deploy otomatis ke GitHub Pages lewat `.github/workflows/deploy.yml` saat push ke `main`.
Instalasi, API, panduan, dan status pengujian: lihat folder `docs` di repository invitation-backend.
