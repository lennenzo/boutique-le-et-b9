export const MAX_MEDIA = 8;
export const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
export const IMAGE_TYPES = ['image/png','image/jpeg','image/webp','image/gif'];
export const VIDEO_TYPES = ['video/mp4','video/webm'];

export const isImage = f => IMAGE_TYPES.includes(f.type);
export const isMedia = f => isImage(f) || VIDEO_TYPES.includes(f.type);
export const isVideoUrl = url => /\.(mp4|webm)(?:[?#]|$)/i.test(url);
export function pastedImage(data) {
  const items = Array.from(data?.items || []);
  for (const item of items) {
    if (item.kind === 'file' && IMAGE_TYPES.includes(item.type)) {
      const file = item.getAsFile();
      if (file && isImage(file)) return file;
    }
  }
  return Array.from(data?.files || []).find(isImage) || null;
}
export function namedImage(blob, name = Date.now().toString()) {
  const ext = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[blob.type];
  if (!ext) throw new Error('Format accepté : PNG, JPEG, WebP ou GIF.');
  return new File([blob], `miniature-${name}.${ext}`, {type:blob.type});
}
export function setCover(images, url) {
  const existing = images.filter(u=>u!==url);
  return [url, ...(existing.length >= MAX_MEDIA ? existing.slice(1) : existing)].slice(0,MAX_MEDIA);
}
