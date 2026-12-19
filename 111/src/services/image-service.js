const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp'];

export async function handleImageTranslation(env, request) {
  const form = await request.formData();
  const file = form.get('file');
  const targetLang = String(form.get('targetLang') || 'vi');

  if (!file || typeof file.arrayBuffer !== 'function') {
    return { status: 400, body: { error: 'Vui lòng chọn tệp hình ảnh hợp lệ.' } };
  }
  if (!ALLOWED_MIME.includes(file.type)) {
    return { status: 400, body: { error: 'Định dạng hình ảnh không được hỗ trợ.' } };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { status: 413, body: { error: 'Ảnh vượt quá giới hạn 10 megabyte.' } };
  }

  if (!env || !env.AI) {
    return { status: 503, body: { error: 'Dịch vụ nhận diện văn bản từ hình ảnh chưa được kích hoạt trên môi trường này.' } };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const visionRes = await env.AI.run('@cf/meta/llama-3.2-11b-vision-instruct', {
    image: Array.from(bytes),
    prompt: `Extract all visible text from this image accurately, then translate it cleanly into language code "${targetLang}". Return the extracted original text and the translated text clearly.`,
    max_tokens: 1024
  });

  const output = (visionRes?.response || '').trim();
  return {
    status: 200,
    body: {
      translatedText: output || 'Không phát hiện thấy văn bản rõ ràng trong hình ảnh.'
    }
  };
}
