# Deploy to Vercel

## Method 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy from your project directory**:
   ```bash
   vercel
   ```

4. **Follow the prompts**:
   - Set up and deploy? **Yes**
   - Which scope? **Your account**
   - Link to existing project? **No**
   - Project name: **power-cursor** (or your preferred name)
   - Directory: **./** (current directory)
   - Override settings? **No**

5. **Your app will be deployed!** Vercel will give you a URL like `https://power-cursor-xxx.vercel.app`

## Method 2: Deploy via GitHub (Alternative)

1. **Push your code to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Go to [vercel.com](https://vercel.com)** and sign in

3. **Click "New Project"**

4. **Import your GitHub repository**

5. **Configure the project**:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

6. **Click "Deploy"**

## Method 3: Deploy via Vercel Dashboard

1. **Go to [vercel.com](https://vercel.com)** and sign in

2. **Click "New Project"**

3. **Drag and drop your project folder** or click "Browse" to select it

4. **Vercel will auto-detect Vite** and configure everything

5. **Click "Deploy"**

## Environment Variables (Optional)

If you want to use a different Gemini API key in production:

1. **In Vercel Dashboard**, go to your project
2. **Go to Settings → Environment Variables**
3. **Add**: `VITE_GEMINI_API_KEY` = `your-api-key-here`

## Features Included

✅ **AI-Powered Notes App**
✅ **Rich Text Editor** (Bold, Italic, Underline, Alignment)
✅ **Note Encryption** with passwords
✅ **AI Features** (Summarization, Tagging, Grammar Check)
✅ **Local Storage** (IndexedDB)
✅ **Responsive Design**

## Post-Deployment

After deployment, your app will be available at a Vercel URL. You can:

- **Share the URL** with others
- **Set up custom domain** in Vercel settings
- **Monitor performance** in Vercel dashboard
- **View deployment logs** for debugging

## Troubleshooting

If deployment fails:

1. **Check build logs** in Vercel dashboard
2. **Ensure all dependencies** are in package.json
3. **Verify build command** works locally: `npm run build`
4. **Check for any console errors** in the deployed app

Your app is ready to deploy! 🚀

