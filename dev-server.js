const WebSocket = require('ws');

const fs = require('node:fs');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { extname, join, resolve, sep } = require('node:path');

const root = resolve('.');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
    try {
        const { pathname } = new URL(req.url, 'http://localhost');
        const path = join(root, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
        if (!path.startsWith(root + sep)) throw new Error('Forbidden');

        const content = await readFile(path);
        res.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' });
        res.end(content);
    } catch {
        res.writeHead(404);
        res.end('Not found');
    }
});

const wss = new WebSocket.Server({ server });
fs.watch('./src', { recursive: true }, (_event, filename) => {
    wss.clients.forEach(client => {
        client.send(JSON.stringify({ file: filename }));
    });
});

server.listen(8080, '127.0.0.1', () => console.log('HMR server running on ws://localhost:8080'));