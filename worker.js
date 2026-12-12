// Serves video byte ranges (206) so iPhone Safari will play the clips.
// Workers static assets answer Range requests with a full 200, which Safari refuses for <video>.
export default {
  async fetch(req, env) {
    const res = await env.ASSETS.fetch(req);
    const range = req.headers.get('Range');
    if (!range || res.status !== 200) return res;
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (!m) return res;
    const buf = await res.arrayBuffer(), size = buf.byteLength;
    let start = m[1] === '' ? size - +m[2] : +m[1];
    let end = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    const h = new Headers(res.headers);
    h.set('Content-Range', `bytes ${start}-${end}/${size}`); h.set('Content-Length', String(end - start + 1)); h.set('Accept-Ranges', 'bytes');
    return new Response(buf.slice(start, end + 1), { status: 206, headers: h });
  },
};
