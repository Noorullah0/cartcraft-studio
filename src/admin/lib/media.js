import { sb, slugify } from './api';

export const BUCKET = 'cms-media';
export const FOLDERS = ['general', 'portfolio', 'hero', 'blog', 'logos'];

// Shrinks big photos in the browser (max 1920px, WebP) so the site stays fast.
export async function compressImage(file, maxSide = 1920, quality = 0.84) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 150 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
  } catch {
    return file;
  }
}

const ALLOWED = /^image\/(jpeg|png|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon)$/;

export async function uploadImage(file, folder = 'general') {
  if (!ALLOWED.test(file.type)) throw new Error(`"${file.name}" is not an allowed image type (JPG, PNG, WebP, GIF, SVG, ICO).`);
  if (file.size > 12 * 1024 * 1024) throw new Error(`"${file.name}" is bigger than 12 MB.`);
  const f = file.type === 'image/svg+xml' || file.type === 'image/gif' ? file : await compressImage(file);
  const base = slugify(f.name.replace(/\.\w+$/, '')) || 'image';
  const ext = (f.name.match(/\.(\w+)$/) || [, 'jpg'])[1].toLowerCase();
  const path = `${folder}/${Date.now().toString(36)}-${base}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, f, { cacheControl: '31536000', upsert: false, contentType: f.type });
  if (error) throw error;
  const url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  const row = { path, url, name: f.name, folder, size_bytes: f.size, mime: f.type };
  const { data, error: e2 } = await sb.from('media_assets').insert(row).select().single();
  if (e2) throw e2;
  return data;
}

export async function listAssets() {
  const { data, error } = await sb.from('media_assets').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

// Registers files already inside the bucket (uploaded with the old admin) so they show in the library.
export async function importExisting() {
  const known = new Set((await listAssets()).map((a) => a.path));
  let added = 0;
  const walk = async (prefix) => {
    const { data } = await sb.storage.from(BUCKET).list(prefix, { limit: 500 });
    for (const item of data || []) {
      const p = prefix ? `${prefix}/${item.name}` : item.name;
      if (!item.id) { await walk(p); continue; }
      if (known.has(p) || !/\.(jpe?g|png|webp|gif|svg|ico)$/i.test(p)) continue;
      const url = sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;
      const { error } = await sb.from('media_assets').insert({ path: p, url, name: item.name, folder: prefix.split('/')[0] || 'general', size_bytes: item.metadata?.size || 0, mime: item.metadata?.mimetype || '' });
      if (!error) added += 1;
    }
  };
  await walk('');
  return added;
}

// Finds where an image URL is used so we never delete something that is live.
export async function findUsage(url) {
  const used = [];
  const has = (v) => JSON.stringify(v || '').includes(url);
  const [s, secs, ports, blog] = await Promise.all([
    sb.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
    sb.from('site_sections').select('id,page_slug,title,section_type,content'),
    sb.from('portfolio_projects').select('title,image_url,mobile_image_url,gallery'),
    sb.from('blog_posts').select('title,cover_image')
  ]);
  if (s.data && has(s.data)) used.push('Site settings (logo/favicon/footer)');
  (secs.data || []).forEach((x) => has(x.content) && used.push(`Page "${x.page_slug}" → ${x.title || x.section_type}`));
  (ports.data || []).forEach((x) => has(x) && used.push(`Portfolio → ${x.title}`));
  (blog.data || []).forEach((x) => has(x) && used.push(`Blog → ${x.title}`));
  return used;
}

export async function deleteAsset(asset) {
  const used = await findUsage(asset.url);
  if (used.length) {
    const err = new Error(`This image is still used in:\n• ${used.slice(0, 6).join('\n• ')}\nRemove it there first.`);
    err.inUse = true;
    throw err;
  }
  await sb.storage.from(BUCKET).remove([asset.path]);
  const { error } = await sb.from('media_assets').delete().eq('id', asset.id);
  if (error) throw error;
}

export function bytes(n) {
  if (!n) return '';
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}
