// Runs ONLY for .mp4 files (see run_worker_first in wrangler.jsonc).
// Cloudflare's static hosting ignores Range requests, and iPhones/Safari need them to play video.
export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const headers = new Headers(request.headers);
    headers.delete('Range');
    const asset = await env.ASSETS.fetch(new Request(request, { headers }));
    if (asset.status !== 200) return asset;

    const out = new Headers(asset.headers);
    out.set('Accept-Ranges', 'bytes');
    const match = /^bytes=(\d*)-(\d*)$/.exec(range || '');
    if (request.method !== 'GET' || !match || (!match[1] && !match[2])) {
      return new Response(asset.body, { status: 200, headers: out });
    }

    const data = await asset.arrayBuffer();
    const size = data.byteLength;
    let start, end;
    if (match[1]) {
      start = Number(match[1]);
      end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    } else {
      start = Math.max(size - Number(match[2]), 0);
      end = size - 1;
    }
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    out.set('Content-Range', `bytes ${start}-${end}/${size}`);
    out.set('Content-Length', String(end - start + 1));
    return new Response(data.slice(start, end + 1), { status: 206, headers: out });
  },
};
