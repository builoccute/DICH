const LOGO_SVG = `<svg viewBox="0 0 104 66" width="54" height="34" role="img" aria-label="Word Bridge Logo">
  <g transform="translate(2, 2)">
    <path d="M8 38 C24 6, 76 6, 92 38" fill="none" stroke="#C92F1C" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="33" y1="18" x2="33" y2="38" stroke="#C92F1C" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="50" y1="13" x2="50" y2="38" stroke="#C92F1C" stroke-width="5" stroke-linecap="round"/>
    <line x1="67" y1="18" x2="67" y2="38" stroke="#C92F1C" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M4 42 Q27 33 50 43 Q73 33 96 42 L92 52 Q71 43 50 53 Q29 43 8 52 Z" fill="#5AABA9"/>
    <path d="M2 53 Q26 45 50 55 Q74 45 98 53 L95 59 Q73 50 50 60 Q27 50 5 59 Z" fill="#146466"/>
  </g>
</svg>`;

const ERROR_META = {
  403: {
    title: 'Không có quyền truy cập',
    message: 'Yêu cầu của bạn bị từ chối bởi lớp bảo vệ an toàn hệ thống. Vui lòng quay lại trang chủ để tiếp tục sử dụng dịch vụ.'
  },
  404: {
    title: 'Không tìm thấy trang yêu cầu',
    message: 'Đường dẫn bạn vừa truy cập không tồn tại hoặc đã được di chuyển. Hãy trở về giao diện dịch thuật chính của Word Bridge.'
  },
  500: {
    title: 'Hệ thống đang tạm gián đoạn',
    message: 'Đã xảy ra sự cố xử lý tạm thời. Nội dung của bạn không bị lưu lại; vui lòng thử tải lại trang sau ít giây.'
  },
  503: {
    title: 'Dịch vụ tạm thời bận',
    message: 'Cổng xử lý ngôn ngữ đang tiếp nhận lượng truy cập cao hoặc đang bảo trì ngắn. Xin vui lòng thử lại sau giây lát.'
  }
};

export function renderErrorPage(statusCode = 500) {
  const code = ERROR_META[statusCode] ? statusCode : 500;
  const info = ERROR_META[code];
  const body = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <title>${code} — ${info.title} | Dịch thuật Word Bridge</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
      padding: 24px; color: #f3f7f9;
      font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      background:
        radial-gradient(ellipse 65% 55% at 15% 15%, rgba(20, 100, 102, 0.34), transparent 65%),
        radial-gradient(ellipse 55% 45% at 85% 20%, rgba(201, 47, 28, 0.2), transparent 65%),
        linear-gradient(160deg, #050d14 0%, #071520 55%, #091d2b 100%);
    }
    .card {
      max-width: 520px; width: 100%; padding: 40px 34px; border-radius: 22px; text-align: center;
      background: rgba(11, 27, 39, 0.78); backdrop-filter: blur(20px);
      border: 1px solid rgba(125, 211, 208, 0.28);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    .code {
      font-family: 'Times New Roman', Times, serif; font-size: 64px; font-weight: 700;
      margin: 12px 0 4px; color: #7dd3d0; line-height: 1;
    }
    h1 {
      font-family: 'Times New Roman', Times, serif; font-size: 26px; margin: 0 0 12px; color: #ffffff;
    }
    p { margin: 0 0 26px; font-size: 14.5px; line-height: 1.7; color: #9db7c4; }
    .actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    a.btn {
      display: inline-flex; align-items: center; justify-content: center; padding: 11px 22px;
      border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;
      color: #ffffff; background: linear-gradient(135deg, #146466, #5aaba9);
      border: 1px solid rgba(125, 211, 208, 0.35);
    }
    a.btn-ghost {
      background: rgba(16, 39, 54, 0.55); color: #d6e6ee;
      border: 1px solid rgba(125, 211, 208, 0.22);
    }
  </style>
</head>
<body>
  <main class="card">
    ${LOGO_SVG}
    <div class="code">${code}</div>
    <h1>${info.title}</h1>
    <p>${info.message}</p>
    <div class="actions">
      <a class="btn" href="/">Về trang dịch thuật</a>
      <a class="btn btn-ghost" href="mailto:wordbridge.education@gmail.com">Liên hệ hỗ trợ</a>
    </div>
  </main>
</body>
</html>`;

  return new Response(body, {
    status: code,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
