# 🚀 Frontend Deployment Guide - Fix "Page Not Found"

## Problem
`https://morsli-sport-shop.com/admin/login` shows "Page Not Found"

## Solution: Deploy Frontend Correctly

### Step 1: Build the Frontend Locally

```bash
cd Frontend
npm run build
```

This creates a `dist/` folder with all static files.

---

### Step 2: Upload to cPanel

**IMPORTANT:** Upload ALL contents of the `dist/` folder to `public_html/`

1. **Go to cPanel → File Manager**
2. **Navigate to `public_html/`**
3. **Delete old files** (or backup first):
   - Delete everything in `public_html/` EXCEPT:
     - `.htaccess` (we'll replace it)
     - Any important config files
4. **Upload ALL files from `Frontend/dist/`**:
   - `index.html`
   - `assets/` folder (with all JS/CSS files)
   - `images/` folder (if exists)
   - `.htaccess` (MUST be included!)

---

### Step 3: Verify `.htaccess` is in `public_html/`

**CRITICAL:** The `.htaccess` file MUST be in the root of `public_html/`

1. **Check in File Manager:**
   - Go to `public_html/`
   - You should see `.htaccess` file
   - If not, upload it from `Frontend/dist/.htaccess`

2. **Verify file permissions:**
   - Right-click `.htaccess` → Change Permissions
   - Set to `644` (readable by Apache)

---

### Step 4: Check File Structure

Your `public_html/` should look like this:

```
public_html/
├── .htaccess          ← MUST BE HERE!
├── index.html         ← React app entry point
├── assets/
│   ├── js/
│   │   ├── index-[hash].js
│   │   ├── vendor-react-[hash].js
│   │   └── ...
│   └── css/
│       └── index-[hash].css
└── images/            (if you have images)
    └── ...
```

---

### Step 5: Test

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Visit:**
   - `https://morsli-sport-shop.com` → Should show homepage
   - `https://morsli-sport-shop.com/admin/login` → Should show admin login
   - `https://morsli-sport-shop.com/admin` → Should redirect to products

---

## 🔍 Troubleshooting

### Still getting "Page Not Found"?

1. **Check if `.htaccess` exists:**
   - In cPanel File Manager, go to `public_html/`
   - Make sure `.htaccess` is visible (it might be hidden)
   - Enable "Show Hidden Files" in File Manager settings

2. **Check `mod_rewrite` is enabled:**
   - Contact your hosting provider
   - Most cPanel hosts have it enabled by default

3. **Check file permissions:**
   - `.htaccess` should be `644`
   - `index.html` should be `644`
   - Folders should be `755`

4. **Test `.htaccess` directly:**
   - Try accessing: `https://morsli-sport-shop.com/test123`
   - Should redirect to homepage (not 404)

5. **Check Apache error logs:**
   - In cPanel → Errors → Error Log
   - Look for `.htaccess` related errors

---

## ✅ Success Checklist

- [ ] Built frontend with `npm run build`
- [ ] Uploaded ALL files from `dist/` to `public_html/`
- [ ] `.htaccess` is in `public_html/` root
- [ ] File permissions are correct (644 for files, 755 for folders)
- [ ] Cleared browser cache
- [ ] `https://morsli-sport-shop.com` works
- [ ] `https://morsli-sport-shop.com/admin/login` works

---

## 🚨 Common Mistakes

1. **Uploading `dist/` folder itself** instead of its contents
   - ❌ Wrong: `public_html/dist/index.html`
   - ✅ Correct: `public_html/index.html`

2. **Missing `.htaccess` file**
   - The `.htaccess` MUST be in `public_html/` root

3. **Old files still in `public_html/`**
   - Delete old files before uploading new build

4. **Browser cache**
   - Always clear cache or use incognito mode

