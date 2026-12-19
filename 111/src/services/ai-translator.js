const LANGUAGE_NAMES = {
  vi: 'Vietnamese', en: 'English', 'zh-CN': 'Simplified Chinese', 'zh-TW': 'Traditional Chinese',
  ja: 'Japanese', ko: 'Korean', fr: 'French', de: 'German', es: 'Spanish',
  ru: 'Russian', th: 'Thai', id: 'Indonesian', it: 'Italian', pt: 'Portuguese',
  ar: 'Arabic', hi: 'Hindi'
};

const M2M_MAP = {
  'zh-CN': 'zh', 'zh-TW': 'zh'
};

const STYLE_PROMPTS = {
  standard: 'clear, natural, and accurate standard prose',
  academic: 'formal academic and scholarly prose',
  formal: 'official administrative and diplomatic prose',
  club: 'warm, engaging, and accessible community communication'
};

function protectGlossary(text, glossaryInput) {
  const terms = String(glossaryInput || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 40)
    .sort((a, b) => b.length - a.length);

  let protectedText = text;
  const tokens = [];
  terms.forEach((term, index) => {
    const key = `WBTERM${index}LOCK`;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    if (regex.test(protectedText)) {
      protectedText = protectedText.replace(regex, key);
      tokens.push({ key, value: term });
    }
  });
  return { protectedText, tokens };
}

function restoreGlossary(text, tokens) {
  let out = text;
  for (const token of tokens) {
    out = out.split(token.key).join(token.value);
  }
  return out;
}

async function translateSegmentWithAI(env, segment, sourceLang, targetLang, domain, style) {
  const srcName = LANGUAGE_NAMES[sourceLang] || sourceLang;
  const tgtName = LANGUAGE_NAMES[targetLang] || targetLang;
  const toneDesc = STYLE_PROMPTS[style] || STYLE_PROMPTS.standard;

  if (env && env.AI) {
    try {
      const llmRes = await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fast', {
        messages: [
          {
            role: 'system',
            content:
              `You are an expert translator for Word Bridge Translation. Translate from ${srcName} to ${tgtName} ` +
              `in the "${domain || 'general'}" domain using ${toneDesc}. ` +
              `Preserve any placeholder tokens like WBTERM0LOCK verbatim. ` +
              `Output ONLY the translated text with zero explanations, notes, or quotes.`
          },
          { role: 'user', content: segment }
        ],
        temperature: 0.15,
        max_tokens: 1500
      });
      const out = (llmRes?.response || '').trim();
      if (out) return out;
    } catch (_) {
      /* Fall back to M2M100 below */
    }

    try {
      const m2mRes = await env.AI.run('@cf/meta/m2m100-1.2b', {
        text: segment,
        source_lang: M2M_MAP[sourceLang] || sourceLang,
        target_lang: M2M_MAP[targetLang] || targetLang
      });
      const out = (m2mRes?.translated_text || '').trim();
      if (out) return out;
    } catch (_) {
      /* Fall back to public endpoint below */
    }
  }

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(segment)}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(targetLang)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Translation upstream unavailable');
  const data = await res.json();
  const translated = data?.responseData?.translatedText;
  if (!translated) throw new Error('Empty translation response');
  return translated;
}

export async function translateTextInMemory(env, options) {
  const rawText = String(options.text || '');
  const sourceLang = String(options.sourceLang || 'vi');
  const targetLang = String(options.targetLang || 'en');
  const domain = String(options.domain || 'general');
  const style = String(options.style || 'standard');
  const glossary = String(options.glossary || '');

  if (!rawText.trim()) {
    throw new Error('Nội dung văn bản không được để trống.');
  }
  if (rawText.length > 15000) {
    throw new Error('Văn bản vượt quá giới hạn 15.000 ký tự mỗi lượt.');
  }
  if (sourceLang === targetLang) {
    return { translatedText: rawText, paragraphs: rawText.split(/\n+/).length };
  }

  const { protectedText, tokens } = protectGlossary(rawText, glossary);
  const paragraphs = protectedText.split(/\n+/);
  const translatedParagraphs = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      translatedParagraphs.push('');
      continue;
    }
    const chunks = para.match(/.{1,900}(\s|$)/g) || [para];
    const parts = [];
    for (const chunk of chunks) {
      parts.push(await translateSegmentWithAI(env, chunk.trim(), sourceLang, targetLang, domain, style));
    }
    translatedParagraphs.push(parts.join(' '));
  }

  const translatedText = restoreGlossary(translatedParagraphs.join('\n\n'), tokens);
  return { translatedText, paragraphs: translatedParagraphs.length };
}
