// Static server for the design prototypes: node prototypes/serve.mjs, then http://localhost:4320
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
createServer(async (req, res) => {
	const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	const file = normalize(join(root, path.endsWith('/') ? path + 'index.html' : path));
	try {
		if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) throw 0;
		const body = await readFile(file);
		res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
	} catch {
		res.writeHead(404).end('Not found');
	}
}).listen(4320, 'localhost', () => console.log('http://localhost:4320'));
