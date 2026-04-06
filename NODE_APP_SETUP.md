# Node.js App Setup Guide for cPanel

## ⚠️ IMPORTANT: Only ONE Node.js App Needed!

### ✅ Backend Node.js App Configuration

**In cPanel Node.js App settings:**

1. **Application Root**: `/home/username/backend` (or wherever your Backend folder is)
2. **Application URL**: `api.morsli-sport-shop.com`
3. **Application Startup File**: `src/index.js`
4. **Node.js Version**: 24.6.0 (or latest available)
5. **Application Mode**: Production

**Environment Variables** (set in cPanel):
```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://toufik1200:toufik1200@morslidb.crsc2ik.mongodb.net/
JWT_SECRET=2IlXuG1HH7t2rbfL4u0M-Re40hbA2MxzA4FDW7xIH3mR4QO9mhsYarOJemPNtqBd
JWT_EXPIRE=7d
ADMIN_EMAIL=morslisport97@gmail.com
ADMIN_PASSWORD=MorsliSport99@T
CLOUDINARY_NAME=dfcgrzmwi
CLOUDINARY_KEY=126439983297122
CLOUDINARY_SECRET=Hs0VY34dnggG5op-VVc0heAkOkQ
FRONTEND_URL=https://morsli-sport-shop.com
MAX_FILE_SIZE=5242880
```

**After configuration:**
- Click "Start App" in cPanel
- Test: `https://api.morsli-sport-shop.com/api/health` should return JSON

---

### ❌ Frontend: NO Node.js App!

**The frontend is STATIC FILES, not a Node.js app!**

1. **Build the frontend locally:**
   ```bash
   cd Frontend
   npm run build
   ```

2. **Upload to cPanel:**
   - Upload ALL contents of `Frontend/dist/` folder
   - Upload to `public_html/` directory
   - Make sure `.htaccess` is in `public_html/`

3. **Access:**
   - `https://morsli-sport-shop.com` → Homepage
   - `https://morsli-sport-shop.com/admin/login` → Admin login

---

## 🔍 Troubleshooting "It works! NodeJS 24.6.0"

If you see this page, it means:

1. **Wrong URL**: You're accessing a Node.js app URL instead of the frontend
   - ❌ `https://api.morsli-sport-shop.com/admin` (wrong - admin is frontend)
   - ✅ `https://morsli-sport-shop.com/admin` (correct)

2. **Frontend set as Node.js app**: You accidentally created a Node.js app for the frontend
   - **Solution**: Delete that Node.js app. Frontend should be static files only.

3. **Backend not configured**: The backend Node.js app isn't pointing to the right file
   - **Solution**: Check that "Application Startup File" is `src/index.js`

---

## ✅ Correct Setup Summary

| Component | Type | URL | Location |
|-----------|------|-----|----------|
| Frontend | Static Files | `morsli-sport-shop.com` | `public_html/` |
| Backend | Node.js App | `api.morsli-sport-shop.com` | Node.js App in cPanel |

