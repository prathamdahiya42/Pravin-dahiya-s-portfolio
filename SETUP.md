# Mobile Admin Panel & Deployment Setup Guide

This site includes a mobile-friendly Admin Panel at `/admin/` allowing the non-technical site owner (Pravin Kumar Dahiya) to edit blog posts, upload photos from his phone gallery, update experience timeline entries, and change contact details without touching GitHub or code.

---

## 🔑 Environment Variables Required

Add these environment variables in your **Netlify Dashboard** (*Site Configuration → Environment Variables*) or **Vercel Dashboard** (*Project Settings → Environment Variables*):

| Variable | Description | Example |
|---|---|---|
| `ADMIN_PIN` | Secret PIN or password for login | `1234` or your secret passcode |
| `GITHUB_TOKEN` | GitHub Personal Access Token (PAT) with `repo` scope | `github_pat_11A...` |
| `GITHUB_REPO` | Owner and repository name | `prathamdahiya42/Pravin-dahiya-s-portfolio` |
| `GITHUB_BRANCH` | Default git branch (optional, defaults to `main`) | `main` |

---

## 📱 How the Mobile Admin Panel Works

1. **Accessing Admin**: Go to `https://your-site-domain.com/admin/` on any phone or desktop browser.
2. **Login**: Enter the PIN set in `ADMIN_PIN`.
3. **Features Available**:
   - **Blog Tab**: Add, edit, or delete articles.
   - **Gallery Tab**: Upload photos directly from phone camera/gallery with captions and dates.
   - **Experience Tab**: Add or remove job experience entries.
   - **Site Info Tab**: Edit hero text, career objective, phone, email, and YouTube link.
4. **Auto-Deploy**: Every save action creates a direct commit to GitHub. Netlify / Vercel automatically detects the commit and updates the live site in 1 to 2 minutes.

---

## 🛠️ Data File Locations

All content is stored as clean JSON files inside the repository:
- `data/blog-posts.json` — All blog articles
- `data/instagram-posts.json` — Photo gallery updates
- `data/site-content.json` — Hero, About, Experience, Education, Skills, and Contact details
- `Photos/` — Uploaded images stored directly in repository
