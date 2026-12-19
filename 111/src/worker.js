import { translateTextInMemory } from './services/ai-translator.js';
import { handleDocumentTranslation } from './services/document-service.js';
import { handleWebsiteTranslation } from './services/website-service.js';
import { handleImageTranslation } from './services/image-service.js';
import { handleFeedbackSubmission } from './services/email-service.js';
import { renderErrorPage } from './templates/error-pages.js';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function applySecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

const SPA_ROUTES = new Set([
  '/',
  '/dich-van-ban',
  '/dich-tai-lieu',
  '/dich-trang-web',
  '/dich-hinh-anh',
  '/gioi-thieu',
  '/tro-giup',
  '/phan-hoi',
  '/dieu-khoan-su-dung',
  '/quyen-rieng-tu',
  '/xu-ly-du-lieu',
  '/chinh-sach-bao-mat'
]);

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, '') || '/';

      if (path === '/api/health' && request.method === 'GET') {
        return applySecurityHeaders(
          jsonResponse({ ok: true, service: 'wordbridge-translation', zeroDataStorage: true })
        );
      }

      if (path === '/api/translate/text' && request.method === 'POST') {
        const body = await request.json();
        const result = await translateTextInMemory(env, body);
        return applySecurityHeaders(jsonResponse(result, 200));
      }

      if (path === '/api/translate/document' && request.method === 'POST') {
        const out = await handleDocumentTranslation(env, request);
        return applySecurityHeaders(jsonResponse(out.body, out.status));
      }

      if (path === '/api/translate/website' && request.method === 'POST') {
        const body = await request.json();
        const out = await handleWebsiteTranslation(env, body);
        return applySecurityHeaders(jsonResponse(out.body, out.status));
      }

      if (path === '/api/translate/image' && request.method === 'POST') {
        const out = await handleImageTranslation(env, request);
        return applySecurityHeaders(jsonResponse(out.body, out.status));
      }

      if (path === '/api/feedback' && request.method === 'POST') {
        const body = await request.json();
        const out = await handleFeedbackSubmission(env, body);
        return applySecurityHeaders(jsonResponse(out.body, out.status));
      }

      if (path.startsWith('/api/')) {
        return applySecurityHeaders(jsonResponse({ error: 'Điểm cuối không tồn tại.' }, 404));
      }

      if (env && env.ASSETS) {
        if (SPA_ROUTES.has(path)) {
          const indexUrl = new URL('/index.html', url.origin);
          const assetRes = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));
          if (assetRes.ok) return applySecurityHeaders(assetRes);
        }
        const directRes = await env.ASSETS.fetch(request);
        if (directRes.status !== 404) {
          return applySecurityHeaders(directRes);
        }
      }

      return applySecurityHeaders(renderErrorPage(404));
    } catch (err) {
      return applySecurityHeaders(renderErrorPage(500));
    }
  }
};
