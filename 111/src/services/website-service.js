import { translateTextInMemory } from './ai-translator.js';

function isBlockedHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '::1' || h === '0.0.0.0') return true;
  if (h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.)/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

function stripMarkupToText(raw) {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<(p|div|h1|h2|h3|h4|li|br)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function handleWebsiteTranslation(env, payload) {
  const rawUrl = String(payload.url || '').trim();
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch (_) {
    return { status: 400, body: { error: 'Đường dẫn trang web không hợp lệ.' } };
  }

  if (!['https:', 'http:'].includes(parsed.protocol)) {
    return { status: 400, body: { error: 'Chỉ chấp nhận đường dẫn trang web công khai.' } };
  }
  if (isBlockedHost(parsed.hostname)) {
    return { status: 403, body: { error: 'Đã chặn: Không cho phép truy cập địa chỉ mạng nội bộ.' } };
  }

  const res = await fetch(parsed.toString(), {
    redirect: 'follow',
    headers: { 'User-Agent': 'WordBridgeTranslation/2.0' }
  });
  if (!res.ok) {
    return { status: 502, body: { error: 'Không thể tải nội dung từ trang web đã nhập.' } };
  }

  const rawBody = await res.text();
  const cleanText = stripMarkupToText(rawBody).slice(0, 8000);
  if (!cleanText) {
    return { status: 422, body: { error: 'Trang web không có nội dung văn bản đọc được.' } };
  }

  const translated = await translateTextInMemory(env, {
    text: cleanText,
    sourceLang: payload.sourceLang || 'en',
    targetLang: payload.targetLang || 'vi',
    domain: payload.domain || 'general',
    style: payload.style || 'standard'
  });

  return {
    status: 200,
    body: {
      url: parsed.toString(),
      sourcePreview: cleanText,
      translatedText: translated.translatedText
    }
  };
}
