# 🚀 Vercel Deployment Guide - InvestPro Platform

## 📦 Prerequisites
- GitHub account
- Vercel account (sign up at vercel.com)
- MongoDB Atlas account (for database)

---

## 🔧 Part 1: Backend Deployment

### Step 1: Push Backend to GitHub
```bash
cd backend
git init
git add .
git commit -m "Initial backend commit"
git branch -M main
git remote add origin <your-backend-repo-url>
git push -u origin main
```

### Step 2: Deploy Backend on Vercel

1. **Go to Vercel Dashboard** → Click "Add New" → "Project"
2. **Import your backend repository**
3. **Configure Project:**
   - Framework Preset: **Other**
   - Root Directory: **Leave as is** (or select `backend` if in monorepo)
   - Build Command: **Leave empty**
   - Output Directory: **Leave empty**

4. **Add Environment Variables** (Click "Environment Variables"):

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/investpro?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.vercel.app
PORT=5000
```

**Important Environment Variables Explained:**

- **MONGO_URI**: Your MongoDB Atlas connection string
  - Get from MongoDB Atlas → Database → Connect → Connect your application
  - Replace `<username>`, `<password>`, and `<database_name>`
  
- **JWT_SECRET**: A secure random string (minimum 32 characters)
  - Generate using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
  
- **NODE_ENV**: Set to `production` for deployment
  
- **FRONTEND_URL**: Your frontend Vercel URL (add after frontend deployment)
  - Format: `https://your-app-name.vercel.app`
  
- **PORT**: Keep as `5000` (Vercel handles this automatically)

5. **Click "Deploy"**

6. **Note your backend URL**: `https://your-backend-name.vercel.app`

---

## 🎨 Part 2: Frontend Deployment

### Step 1: Create Frontend .env file

Create `.env` file in frontend directory:

```env
VITE_API_URL=https://your-backend-name.vercel.app
```

**Replace** `your-backend-name` with your actual backend Vercel URL from Part 1.

### Step 2: Push Frontend to GitHub

```bash
cd frontend
git init
git add .
git commit -m "Initial frontend commit"
git branch -M main
git remote add origin <your-frontend-repo-url>
git push -u origin main
```

### Step 3: Deploy Frontend on Vercel

1. **Go to Vercel Dashboard** → Click "Add New" → "Project"
2. **Import your frontend repository**
3. **Configure Project:**
   - Framework Preset: **Vite**
   - Root Directory: **Leave as is** (or select `frontend` if in monorepo)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `dist` (auto-detected)

4. **Add Environment Variables:**

```env
VITE_API_URL=https://your-backend-name.vercel.app
```

5. **Click "Deploy"**

6. **Note your frontend URL**: `https://your-frontend-name.vercel.app`

---

## 🔄 Part 3: Update Backend CORS

After frontend deployment, update backend environment variables:

1. Go to **Backend Project** in Vercel
2. **Settings** → **Environment Variables**
3. **Update** `FRONTEND_URL` to your actual frontend URL:
   ```
   FRONTEND_URL=https://your-frontend-name.vercel.app
   ```
4. **Redeploy** backend (Deployments → Click "..." → Redeploy)

---

## ✅ Part 4: Verification

### Test Backend:
Visit: `https://your-backend-name.vercel.app/`
Should show: "Investment Platform API is running..."

### Test Frontend:
Visit: `https://your-frontend-name.vercel.app/`
Should load the login page

### Test API Connection:
1. Open frontend
2. Try to login/register
3. Check browser console for errors

---

## 🔐 MongoDB Atlas Setup (If not done)

1. **Create Account** at mongodb.com/cloud/atlas
2. **Create Cluster** (Free tier is fine)
3. **Database Access:**
   - Create database user
   - Note username and password
4. **Network Access:**
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
5. **Get Connection String:**
   - Click "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<database>` with `investpro`

---

## 📝 Environment Variables Summary

### Backend (.env on Vercel):
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/investpro?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
NODE_ENV=production
FRONTEND_URL=https://your-frontend-name.vercel.app
PORT=5000
```

### Frontend (.env on Vercel):
```env
VITE_API_URL=https://your-backend-name.vercel.app
```

---

## 🐛 Troubleshooting

### CORS Errors:
- Ensure `FRONTEND_URL` in backend matches your actual frontend URL
- Redeploy backend after updating environment variables

### API Not Connecting:
- Check `VITE_API_URL` in frontend environment variables
- Ensure backend is deployed and running
- Check browser console for exact error

### Database Connection Failed:
- Verify `MONGO_URI` is correct
- Check MongoDB Atlas network access allows all IPs
- Verify database user credentials

### Build Failures:
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Test build locally: `npm run build`

---

## 🔄 Redeployment

### Auto-deployment:
Vercel automatically redeploys when you push to GitHub:
```bash
git add .
git commit -m "Update message"
git push
```

### Manual deployment:
1. Go to Vercel Dashboard
2. Select your project
3. Deployments → Click "..." → Redeploy

---

## 📱 Custom Domain (Optional)

1. **Vercel Dashboard** → Your Project → **Settings** → **Domains**
2. Add your custom domain
3. Update DNS records as instructed
4. Update `FRONTEND_URL` in backend if using custom domain

---

## ✨ Done!

Your InvestPro platform is now live on Vercel! 🎉

**Backend URL**: `https://your-backend-name.vercel.app`
**Frontend URL**: `https://your-frontend-name.vercel.app`

---

## 📞 Need Help?

- Check Vercel logs: Project → Deployments → Click deployment → View logs
- MongoDB Atlas logs: Atlas Dashboard → Activity Feed
- Browser console: F12 → Console tab
