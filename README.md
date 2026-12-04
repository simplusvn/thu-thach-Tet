# Simplus – Tết Trẻ Hay Tết Xưa, Vẫn Là Tết Nhà

Website tĩnh (HTML/CSS/JS), đăng trên GitHub Pages: https://simplusvn.github.io/thu-thach-Tet/

## Các file chính
- `index.html` – 3 tab + các popup (đăng ký, cam kết, kết quả đúng/sai, chia sẻ)
- `config.js` – **sửa ở đây**: số Zalo BTC, 10 sản phẩm & hoạt động, bảng chia quà theo ngày (chế độ demo), link Apps Script
- `phanqua.js` – thuật toán chia quà theo hạng bạn bè + quota ngày (dùng chung với `apps-script/Code.gs`)
- `app.js` – luồng chơi: đăng ký → cam kết → vòng quay → kết quả → chia sẻ Facebook / Instagram / TikTok
- `share-images.js` – vẽ ảnh kết quả / ảnh xem trước Facebook
- `apps-script/` – code máy chủ Google Apps Script + hướng dẫn cập nhật file quản lý data

## Ảnh theo sản phẩm (mã trong config.js)
`sanpham-<mã>.jpg` · `ketqua-<mã>.jpg` · `og-hd-<mã>.jpg` · `chiase-hd-<mã>.html` · `hoatdong-01..10.jpg` · `giai-top-1-noi-chien.jpg`, `giai-top-2-3-may-xay.jpg` · `banner-tet.jpg` · `vongquay-bg.jpg` + `vongquay-kim.png` (vòng quay)
Khi team design gửi ảnh mới: giữ đúng tên file rồi tải đè lên.
