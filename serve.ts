import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('./game', import.meta.url));
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

export async function resolveGameRequest(url: string) {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return { status: 400 } as const;
  }
  const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + sep)) {
    return { status: 403 } as const;
  }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) {
    return { status: 404 } as const;
  }
  return { status: 200, file, size: info.size, contentType: mime[extname(file)] ?? 'application/octet-stream' } as const;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const portArgument = process.argv.indexOf('--port');
  const port = portArgument < 0 ? 8080 : Number(process.argv[portArgument + 1]);
  const server = createServer(async (request, response) => {
    const result = await resolveGameRequest(request.url ?? '/');
    if (result.status !== 200) {
      response.writeHead(result.status).end();
      return;
    }
    response.writeHead(result.status, {
      'content-type': result.contentType,
      'content-length': result.size,
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(result.file).on('error', () => response.destroy()).pipe(response);
  });
  server.listen(port, '127.0.0.1', () => {
    const address = server.address();
    console.log(`Lanternfield at http://127.0.0.1:${typeof address === 'object' ? address?.port : port}`);
  });
}
