# Web Chúc Mừng Sinh Nhật Bạn Thân

Trang web tương tác phong cách poster (`loud-flat-poster`), chạy trực tiếp không cần cài đặt hay build.

## 1. Cách chạy thử ngay
Mở trực tiếp file `index.html` bằng trình duyệt (Chrome, Edge, Safari...).

## 2. Cách tùy chỉnh nội dung (chỉ cần sửa 1 file)
Mở file `config.js` và đổi các thông tin:
- `friendName`, `heroLine1`, `heroLine2`, `age`, `birthdayDate`, `senderName`: tên bạn thân, 2 dòng tiêu đề lớn ở Hero và thông tin người gửi.
- `heroSubtitle`: câu chúc mở đầu dưới tiêu đề chính.
- `candleCount`: số ngọn nến trên bánh kem (từ 1 đến 7).
- `showcasePhoto` & `footerPhoto`: đường dẫn ảnh nền khu vực thổi nến và ảnh nửa trái cuối trang.
- `vouchers`: 6 phiếu quà tặng dọc mép dưới khu vực bánh kem; phiếu cuối có `secret: true` sẽ tự động mở khóa và đổi màu vàng nổi bật khi thổi tắt hết nến.
- `dossier`: danh sách hồ sơ/thành tích bạn thân (bấm vào từng dòng để mở ghi chú bí mật).
- `galleryTiles`: lưới 12 ô gồm ảnh kỷ niệm (`type: "photo"`) xen kẽ ô chữ khổ lớn (`type: "word"`). Để dùng ảnh thật của bạn, tạo thư mục `assets/` cùng cấp với `index.html`, chép ảnh vào và điền đường dẫn như `image: "assets/anh1.jpg"`.
- `musicUrl`: để trống `""` thì web tự phát giai điệu *Happy Birthday*; nếu muốn dùng nhạc riêng, bỏ file `.mp3` vào `assets/` rồi điền `musicUrl: "assets/nhac.mp3"`.

## 3. Cách gửi link online miễn phí cho bạn
- **Netlify Drop (nhanh nhất, 30 giây):** vào [app.netlify.com/drop](https://app.netlify.com/drop) và kéo thả cả thư mục `happy-birthday-web` vào là có link gửi ngay.
- **GitHub Pages:** đẩy thư mục lên một repo GitHub công khai, vào **Settings → Pages**, chọn branch `main` và lưu.
