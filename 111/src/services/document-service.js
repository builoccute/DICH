import { translateTextInMemory } from './ai-translator.js';

const MAX_DOC_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXT = ['.txt', '.csv', '.md'];

export async function handleDocumentTranslation(env, request) {
  const contentType = request.headers.get('content-type') || '';
  let fileName = 'document.txt';
  let textContent = '';
  let sourceLang = 'vi';
  let targetLang = 'en';
  let domain = 'general';
  let style = 'standard';
  let glossary = '';

  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file.text !== 'function') {
      return { status: 400, body: { error: 'Vui lòng chọn tệp tài liệu hợp lệ.' } };
    }
    fileName = file.name || 'document.txt';
    const lower = fileName.toLowerCase();
    if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
      return { status: 400, body: { error: 'Định dạng tài liệu không được hỗ trợ.' } };
    }
    if (file.size > MAX_DOC_BYTES) {
      return { status: 413, body: { error: 'Tệp vượt quá giới hạn 20 megabyte.' } };
    }
    textContent = (await file.text()).slice(0, 15000);
    sourceLang = String(form.get('sourceLang') || 'vi');
    targetLang = String(form.get('targetLang') || 'en');
    domain = String(form.get('domain') || 'general');
    style = String(form.get('style') || 'standard');
    glossary = String(form.get('glossary') || '');
  } else {
    const data = await request.json();
    fileName = String(data.fileName || 'document.txt');
    textContent = String(data.text || '').slice(0, 15000);
    sourceLang = String(data.sourceLang || 'vi');
    targetLang = String(data.targetLang || 'en');
    domain = String(data.domain || 'general');
    style = String(data.style || 'standard');
    glossary = String(data.glossary || '');
  }

  const result = await translateTextInMemory(env, {
    text: textContent,
    sourceLang,
    targetLang,
    domain,
    style,
    glossary
  });

  return {
    status: 200,
    body: {
      fileName,
      translatedText: result.translatedText,
      paragraphs: result.paragraphs
    }
  };
}
