# Dịch thuật Word Bridge

Nền tảng dịch thuật đa ngôn ngữ miễn phí 100% thuộc hệ sinh thái Word Bridge, vận hành trên bộ nhớ tạm theo cam kết không lưu dữ liệu người dùng.

## Cấu trúc dự án

- `public/index.html`: Giao diện dịch thuật kính mờ chiều sâu 3 chiều, chế độ sáng/tối, chân trang 4 cột và 4 trang pháp lý đầy đủ trên 1.000 từ mỗi trang.
- `src/worker.js`: Bộ định tuyến chính, cung cấp cổng dịch văn bản, tài liệu, trang web, hình ảnh, phản hồi và các trang lỗi 403/404/500/503 chuẩn thương hiệu.
- `src/services/`: Các mô-đun xử lý dịch thuật trực tiếp trên bộ nhớ tạm, bảo vệ chống truy cập mạng nội bộ và gửi thư phản hồi có logo chính thức.
- `scripts/verify-build.mjs`: Kiểm tra tính toàn vẹn tệp tin và cú pháp khi chạy `npm run build`.

## Triển khai

1. Cài đặt gói phụ thuộc: `npm install`
2. Kiểm tra bản dựng: `npm run build`
3. Chạy thử cục bộ: `npm run dev`
4. Xuất bản lên hệ thống vận hành: `npm run deploy`
5. Tùy chọn: thiết lập biến bí mật `RESEND_API_KEY` để kích hoạt gửi thư phản hồi trực tiếp tới `wordbridge.education@gmail.com`.
