const BRAND_LOGO = `<svg viewBox="0 0 104 66" width="52" height="33" role="img" aria-label="Word Bridge Logo">
  <g transform="translate(2, 2)">
    <path d="M8 38 C24 6, 76 6, 92 38" fill="none" stroke="#C92F1C" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="33" y1="18" x2="33" y2="38" stroke="#C92F1C" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="50" y1="13" x2="50" y2="38" stroke="#C92F1C" stroke-width="5" stroke-linecap="round"/>
    <line x1="67" y1="18" x2="67" y2="38" stroke="#C92F1C" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M4 42 Q27 33 50 43 Q73 33 96 42 L92 52 Q71 43 50 53 Q29 43 8 52 Z" fill="#5AABA9"/>
    <path d="M2 53 Q26 45 50 55 Q74 45 98 53 L95 59 Q73 50 50 60 Q27 50 5 59 Z" fill="#146466"/>
  </g>
</svg>`;

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBrandedEmailDocument({ heading, intro, rows }) {
  const rowMarkup = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 12px;border-bottom:1px solid #e4ecec;color:#4a6369;font-size:13px;width:150px;vertical-align:top;"><strong>${escapeXml(label)}</strong></td><td style="padding:10px 12px;border-bottom:1px solid #e4ecec;color:#12252d;font-size:14px;line-height:1.6;">${escapeXml(value)}</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="vi">
<body style="margin:0;padding:24px;background:#f5f3ee;font-family:'Times New Roman',Georgia,serif;color:#12252d;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #d5e2e2;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background:linear-gradient(135deg,#071520,#146466);color:#ffffff;">
        ${BRAND_LOGO}
        <h1 style="margin:10px 0 0;font-size:22px;font-weight:700;color:#ffffff;">Dịch thuật Word Bridge</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <h2 style="margin:0 0 10px;font-size:20px;color:#146466;">${escapeXml(heading)}</h2>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#385159;">${escapeXml(intro)}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background:#f9fbfb;border-radius:10px;">
          ${rowMarkup}
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background:#f2f6f6;font-size:12px;color:#556e75;text-align:center;">
        Hệ sinh thái Word Bridge · Hỗ trợ chính thức: wordbridge.education@gmail.com
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function handleFeedbackSubmission(env, payload) {
  const category = String(payload.category || '').trim().slice(0, 100);
  const email = String(payload.email || '').trim().slice(0, 140);
  const subject = String(payload.subject || '').trim().slice(0, 160);
  const message = String(payload.message || '').trim().slice(0, 4000);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 400, body: { error: 'Địa chỉ thư điện tử không hợp lệ.' } };
  }
  if (!subject || message.length < 10) {
    return { status: 400, body: { error: 'Vui lòng nhập đầy đủ tiêu đề và nội dung tối thiểu 10 ký tự.' } };
  }

  const supportEmail = env?.SUPPORT_EMAIL || 'wordbridge.education@gmail.com';
  const adminMarkup = buildBrandedEmailDocument({
    heading: `Phản hồi mới: ${subject}`,
    intro: 'Hệ thống Dịch thuật Word Bridge vừa tiếp nhận một ý kiến phản hồi mới từ người sử dụng.',
    rows: [
      ['Phân loại', category || 'Chung'],
      ['Người gửi', email],
      ['Tiêu đề', subject],
      ['Nội dung', message]
    ]
  });

  if (env && env.RESEND_API_KEY) {
    const fromAddr = env.RESEND_FROM || 'Dịch thuật Word Bridge <no-reply@wordbridge.io.vn>';
    const sendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [supportEmail],
        reply_to: email,
        subject: `[Dịch thuật Word Bridge] ${subject}`,
        html: adminMarkup
      })
    });
    if (!sendRes.ok) {
      return { status: 502, body: { error: 'Không thể chuyển thư phản hồi lúc này.' } };
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      deliveredTo: supportEmail
    }
  };
}
