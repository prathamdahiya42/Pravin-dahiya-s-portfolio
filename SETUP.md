# Netlify CMS Setup Guide

> **Who this is for:** You have just deployed this site to Netlify for the first
> time and need to enable the blog admin panel. This guide assumes zero prior
> Netlify experience. Follow every step in order.

---

## Prerequisites

- Your site is deployed on Netlify (free tier is fine).
- Your site's source code lives in a GitHub repository.
- You know the email address you want to use to log in to the blog admin.

---

## Step 1 — Enable Netlify Identity

Netlify Identity is the free authentication service that lets you log in to
the `/admin` panel without building your own login system.

1. Open [app.netlify.com](https://app.netlify.com) and click your site.
2. In the top navigation click **"Site configuration"** (or **"Site settings"**).
3. In the left sidebar, scroll down to **"Identity"** and click it.
4. Click the **"Enable Identity"** button.

You should now see an Identity section with a green "Identity enabled" badge.

---

## Step 2 — Set Registration to Invite-Only

This prevents strangers from signing up to your admin panel.

1. Still on the Identity page, find **"Registration preferences"**.
2. Change it from *"Open"* to **"Invite only"**.
3. Click **"Save"**.

---

## Step 3 — Invite Your Email Address

1. Still on the Identity page, click the **"Invite users"** button.
2. Type in your email address and click **"Send"**.
3. Check your inbox — you will receive an email from Netlify with the subject
   **"You've been invited to join [your site name]"**.
4. Click the **"Accept the invite"** link in that email.
5. You will be taken to your live site. A popup will ask you to **set a
   password**. Choose a strong password and confirm.
6. After saving the password, you will be redirected to `/admin` automatically.

> **Tip:** If the popup does not appear, go directly to your live site URL —
> the Netlify Identity widget on the homepage will handle the redirect.

---

## Step 4 — Enable Git Gateway

Git Gateway is the Netlify proxy that allows the CMS to commit changes to your
GitHub repository on your behalf — no personal access tokens needed.

1. Back in the Netlify dashboard, go to **"Site configuration" → "Identity"**.
2. Scroll down to the **"Services"** section.
3. Click **"Enable Git Gateway"**.
4. Netlify will ask you to authorize GitHub. Click **"Authorize"** and log in
   with the GitHub account that owns the repository.

That's it. The connection between Netlify, GitHub, and the CMS is now live.

---

## Step 5 — Test the Admin Panel

1. Go to `https://your-site-name.netlify.app/admin/`
   *(replace `your-site-name` with your actual Netlify subdomain)*.
2. The Decap CMS login screen will appear. Click **"Login with Netlify
   Identity"**.
3. Enter the email and password you set in Step 3.
4. You should see the CMS dashboard with a **"Blog Posts"** collection.
5. Click **"Blog Posts"** → **"All Blog Posts"** to see the three existing posts.
6. Click **"Add posts +"** to write a new blog post, fill in the fields, toggle
   **"Published"** on, and click **"Publish"**.
7. Netlify will commit the updated `content/posts.json` to your GitHub repo and
   trigger an automatic redeploy (usually ~30 seconds).
8. Once the deploy finishes, visit your homepage — the new post will appear in
   the Blog section.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `/admin/` shows a blank page or console error | Check that the `admin/config.yml` branch name (`main` or `master`) matches your repo's default branch |
| Login popup never appears | Make sure both the Netlify Identity widget script tags are in `index.html` and `admin/index.html` |
| "Git Gateway Error" after login | Go back to Step 4 and make sure Git Gateway is enabled and GitHub is authorized |
| New post does not appear after publish | Wait ~60 seconds for Netlify to redeploy; check the "Deploys" tab in your Netlify dashboard for errors |
| Images not showing after upload | Confirm the `Photos/blog/` folder exists in your repo (even as an empty folder with a `.gitkeep` file) |

---

## Summary of What Was Set Up For You

| File | Purpose |
|---|---|
| `admin/index.html` | The CMS admin page — loads Decap CMS from CDN |
| `admin/config.yml` | Tells the CMS which backend to use and how posts are structured |
| `content/posts.json` | The single source of truth for all blog posts |
| `script.js` | Fetches `posts.json` at page load and renders blog cards dynamically |
| `index.html` | Had hardcoded blog cards replaced with a dynamic `#blog-grid` container |

**No backend server, no database, no paid services.** Everything runs on
Netlify's free tier.
