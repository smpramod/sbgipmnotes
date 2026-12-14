# SBGI Diploma Notes Portal

A clean, responsive, frontend-only academic notes portal for **SBGI Institute (Diploma College)** where students can browse, search, view, and download semester-wise PDF notes without registration.

## Folder Structure

```text
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   ├── notes-data.js
│   │   └── viewer.js
│   ├── notes/
│   │   └── computer/
│   │       ├── first-year/
│   │       │   ├── 312303-PROGRAMMING IN C.pdf
│   │       │   └── Programming in C Final.pdf
│   │       ├── second-year/
│   │       │   ├── 314317-JAVA PROGRAMMING.pdf
│   │       │   └── Final Java Programming (314317) - Complete Study Notes  Added Content Final pdf.pdf
│   │       └── final-year/
│   │           ├── 314318-DATA COMMUNICATION AND COMPUTER NETWORK.pdf
│   │           └── Data Communication and Computer Network (314318) - Complete Study Notes.pdf
│   ├── index.html
│   └── viewer.html
├── vercel.json
└── README.md
```

## Local Preview

Run any static file server pointing at `public/`:

```powershell
npx serve public
```

## Deploy to Vercel

### Option 1: Using Vercel CLI

1. Install the Vercel CLI (if not already installed):
   ```powershell
   npm install -g vercel
   ```
2. Log in to your Vercel account:
   ```powershell
   vercel login
   ```
3. From the project root (`D:\SBGI Notes`), run:
   ```powershell
   vercel --prod
   ```
4. `vercel.json` is already configured with `"outputDirectory": "public"`, so Vercel deploys the static site and all PDFs in `public/notes/` directly with zero backend configuration.

### Option 2: Using GitHub + Vercel Dashboard

1. Push this repository (including `public/` and `vercel.json`) to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Leave the **Framework Preset** as **Other** (no build command needed).
4. Click **Deploy** — Vercel will automatically use `vercel.json` (`outputDirectory: "public"`) and publish your portal.

