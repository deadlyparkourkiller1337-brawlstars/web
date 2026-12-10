import { createServer } from 'node:http';

const hostname = '127.0.0.1';
const port = 3000;

const server = createServer((req, res) => {
    const url = req.url;
    const method = req.method;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    const menu = `
        <a href="/">Главная</a>
        <a href="/contacts">Контакты</a>
    `;

    if (url === '/' && method === 'GET') {
        return res.end(menu + '<h1>Главная страница</h1>');
    }

    if (url === '/contacts' && method === 'GET') {
        return res.end(menu + '<h1>Контакты</h1>');
    }

    if (url === '/' && method === 'POST') {
        return res.end('<div class="test">POST</div>');
    }

    res.statusCode = 404;
    res.end(menu + '<h1>404 Страница не найдена</h1>');
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});



cd "C:\Users\nark\Desktop\Back"
& "C:\Program Files\nodejs\node.exe" index.js
node index.js

