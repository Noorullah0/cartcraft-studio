# CartCraft Studio — Project Setup Guide

## 1. Open in VS Code & Install Dependencies
1. Extract the `.zip` archive into a folder (for example `F:\cartcraft-studio-fresh`).
2. Open the folder in **VS Code**.
3. Open the terminal and run:
   ```bash
   npm install
   ```

## 2. Configure Environment Variables
1. Copy `.env.example` to a new file named `.env`.
2. Fill in your **Supabase Project URL** and **Supabase Anon Key** (never put a service-role key in `.env` or frontend code):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

## 3. Set Up Supabase Database & Storage
1. Open your Supabase project -> **SQL Editor**.
2. Paste and run `supabase/schema.sql`.
3. Create an Auth user under **Authentication -> Users** (your admin email & password).
4. Insert your admin email into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (email, role)
   VALUES ('your-admin-email@example.com', 'admin');
   ```

## 4. Run Locally & Build
```bash
npm run dev
```
Visit `/admin` in your browser to sign in and edit pages, sections, portfolio items, media, and settings.

To create a production build:
```bash
npm run build
```
