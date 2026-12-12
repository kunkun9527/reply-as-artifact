// An actual deployed base is opt-in. Local builds must not invent a canonical host.
export function siteUrl(value = process.env.AM_SITE_URL) {
  if (!value) return '';
  let url;
  try { url = new URL(value); } catch {}
  if (url?.protocol !== 'https:' || url.username || url.password || /[?#]/.test(url.href)) {
    throw new Error('AM_SITE_URL must be an HTTPS base URL without credentials, a query, or a fragment');
  }
  return url.href.replace(/\/?$/, '/');
}
