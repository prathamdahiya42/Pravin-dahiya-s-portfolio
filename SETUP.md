# Mobile Admin Panel & Deployment Setup Guide

This site includes a mobile-friendly Admin Panel at `/admin/` allowing Pravin Kumar Dahiya to post blog articles, upload photos directly from his phone camera or gallery, update experience timeline entries, and edit contact details without touching any code.

---

## 🔑 Environment Variables Required

Add these environment variables in your **Netlify Dashboard** (*Site Configuration → Environment Variables*) or **Vercel Dashboard** (*Project Settings → Environment Variables*):

| Variable | Description | Example |
|---|---|---|
| `GITHUB_TOKEN` | GitHub Personal Access Token (PAT) with `repo` scope | `ghp_xxxxxxxxxxxxxxxxxxxx` |
| `GITHUB_REPO` | Owner and repository name | `prathamdahiya42/Pravin-dahiya-s-portfolio` |
| `GITHUB_BRANCH` | Default git branch (defaults to `main`) | `main` |
| `ADMIN_PIN` | Secret PIN or passcode for login | `1234` or any custom PIN |

---

## 🛠️ Step-by-Step: How to Generate GITHUB_TOKEN

1. Log in to [GitHub.com](https://github.com).
2. Go to **Settings** → Scroll to bottom of left menu → Click **Developer Settings**.
3. Click **Personal access tokens** → **Tokens (classic)**.
4. Click **Generate new token (classic)**.
5. In **Note**, enter `Pravin Portfolio Admin`.
6. Set expiration to **No expiration** (or your preference).
7. Check the **`repo`** scope checkbox (Full control of repositories).
8. Click **Generate token** and copy the resulting string (`ghp_...`).
9. Paste it into your **Netlify** or **Vercel** environment variables as `GITHUB_TOKEN`.

---

## 📱 How the Mobile Admin Panel Works

1. **Accessing Admin**: Open `https://your-domain.com/admin/` on any smartphone or desktop browser.
2. **Login**: Enter the PIN configured in `ADMIN_PIN` (defaults to `1234`).
3. **Features Available**:
   - **Blog Tab**: Write, publish, and delete articles with cover photos.
   - **Gallery Tab**: Take photos or pick images directly from phone camera/gallery with captions.
   - **Experience Tab**: Add and manage teaching and sports roles.
   - **Site Info Tab**: Update hero text, contact numbers, email, and YouTube link.
4. **Instant Image Optimization**: Photos taken from modern phone cameras (which are often 8MB–15MB) are automatically compressed and resized in the browser to ~200KB before upload, ensuring lightning-fast uploads that never time out.
5. **Auto-Deploy**: Every save action creates a direct commit to GitHub. Netlify & Vercel automatically detect the commit and deploy the live site in 1 to 2 minutes.
