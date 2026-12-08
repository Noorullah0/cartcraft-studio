# CartCraft Studio v2 — Setup Guide (Roman Urdu)

Is zip mein poori website (naya premium design + animations) + naya Admin Panel hai. Neeche steps ko **isi order** mein follow karo.

## 0. Computer par chalana (pehli dafa)
1. Node.js 18+ install karo.
2. Project folder mein terminal kholo:
   - `npm install`
   - `.env.example` ki copy banao, naam `.env` rakho, aur apni Supabase `URL` aur `anon key` daalo (Supabase → Project Settings → API). **service_role key kabhi mat daalna.**
   - `npm run dev` → website `http://localhost:5173`, admin `http://localhost:5173/admin`

## 1. Backup (zaroori)
Agar Supabase mein pehle se data hai: purane admin se ya Supabase → Table Editor → Export se backup le lo.

## 2. Database update (ek dafa)
Supabase → SQL Editor → `supabase/migration_v2.sql` ka poora text paste → Run.
Ye sirf cheezein **add** karta hai (columns/tables/functions). Kuch delete nahi karta, RLS band nahi karta. Dobara run karna safe hai.

## 3. Admin login
Supabase → Authentication → Users mein apna user banao. Phir `admin_users` table mein usi email ki row hona zaroori hai (purana setup already ho to kuch nahi karna).
`/admin` par login karo.

## 4. Pehli dafa content load + Publish
1. Admin → **Pages & Sections** → agar list khali ho to **Load default pages & sections** dabao.
2. Admin → **Media Library** → **Import old uploads** (purani images list mein aa jayengi).
3. Upar **Preview draft** se check karo, phir **Publish** dabao. (Publish ke baad hi visitors ko changes dikhte hain.)

## 5. Security step (Publish ke BAAD, ek dafa)
`supabase/migration_v2_security.sql` run karo. Ye public ko raw draft tables parhne se rokta hai aur forms par length/email checks lagata hai. Agar kuch ghalat lage to file ke andar rollback notes hain.
Phir Supabase → SQL Editor mein ye **read-only** check chalao aur result dekho:
```sql
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where schemaname in ('public','storage') order by tablename, policyname;
```
(Purani database ki asli policies maine nahi dekhi, isliye ye audit zaroor karo.)

## 6. Deploy (Netlify Free)
1. Project GitHub par daalo (`.env` mat daalna).
2. Netlify → Add new site → Import from Git. Build command: `npm run build`, Publish directory: `dist`.
3. Site settings → Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
4. Domain: Netlify → Domain management → Add custom domain; apne domain provider mein Netlify ke diye DNS records daalo. SSL automatic.
5. `public/_redirects` file already hai (page refresh par 404 nahi aayega).

## Roz ka kaam
- Text/images/sections badlo → **Preview draft** → **Publish**.
- Galti ho jaye → Settings & Backup → **Publish history** → purana version dobara live.
- Har hafte **Settings → Backup → Download full backup** (Supabase Free mein auto backup nahi hota; 7 din inactivity par project pause bhi ho sakta hai, usay Supabase dashboard se Restore karo).

## Admin mein kya hai
Dashboard · Pages & Sections (18 section types, hide/duplicate/reorder, per-section colors/spacing/mobile-hide) · Portfolio (multi-image gallery, mobile screenshot, Demo badge) · Media Library · Blog · Reviews (sirf approved dikhte hain) · Theme & Colors · Header & Footer (menu dropdown, announcement bar, social) · Custom Code (CSS + sanitized HTML) · Leads (3 tables, search, notes, follow-up, board, CSV) · SEO · Settings & Backup.

## Honest limits
- Code editor sirf CSS + safe HTML ke liye hai; React source files admin se edit nahi hote.
- Public `/blog` pages abhi nahi hain (posts save hote hain).
- New lead par email notification ke liye Edge Function + email service chahiye (abhi nahi).
- Strong bot protection (captcha) abhi nahi.
- Reordering up/down arrows se hai (drag-and-drop nahi).
- Fake reviews/clients/stats kabhi mat daalo; Portfolio mein sample designs ko "Demo Concept" mark karo.

## Naya public design (v2.1)
- Dark premium hero (animated glow + word-by-word headline), scrolling ticker, scroll-reveal animations, hover spotlight cards, dark "Process" aur "Architecture" sections, animated CTA banner, glass header, scroll progress bar, page transitions, count-up numbers.
- Rang/fonts abhi bhi Admin → Theme & Colors se control hote hain. Extra CSS ke liye Custom Code use karo.
- Design file: `src/styles/premium.css` (motion band karna ho to is file ko `main.jsx` se hata do). Animations "Reduce motion" setting wale visitors ke liye automatically band hoti hain.
