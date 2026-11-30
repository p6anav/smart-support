import { AngularNodeAppEngine, createNodeRequestHandler, isMainModule, writeResponseToNodeResponse } from '@angular/ssr/node';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const browserDistFolder = resolve(dirname(fileURLToPath(import.meta.url)), '../browser');
const app = express();
const angularApp = new AngularNodeAppEngine();
// Same-origin browser API requests are forwarded to the configured backend.
app.use('/api', express.raw({ type: 'application/json', limit: '64kb' }), async (req, res) => {
    try {
        const backend = (process.env['API_URL'] || 'http://127.0.0.1:3100/api').replace(/\/$/, '');
        const response = await fetch(backend + req.originalUrl.slice(4), {
            method: req.method,
            headers: { 'Content-Type': 'application/json' },
            body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
            signal: AbortSignal.timeout(15000),
        });
        res.status(response.status);
        res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
        res.send(Buffer.from(await response.arrayBuffer()));
    }
    catch {
        res.status(502).json({ message: 'The support API is unavailable. Please try again.' });
    }
});
app.use(express.static(browserDistFolder, { maxAge: '1y', index: false, redirect: false }));
app.use((req, res, next) => { angularApp.handle(req).then(response => response ? writeResponseToNodeResponse(response, res) : next()).catch(next); });
if (isMainModule(import.meta.url))
    app.listen(process.env['PORT'] || 4000, () => console.log('SupportDesk SSR: http://localhost:4000'));
export const reqHandler = createNodeRequestHandler(app);
