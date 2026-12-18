# Little Island v1.0.0.2

Game nông trại và khám phá trên đảo bay, đồ hoạ khối (voxel), chơi ngay trên trình duyệt.

## Chơi
- Trên máy: mở file `index.html` bằng Chrome. Không cần mạng.
- Trên mạng: bật GitHub Pages cho repo này (Settings → Pages → nhánh `main`, thư mục `/ (root)`).

## Các thư mục
| Đường dẫn | Là gì |
|---|---|
| `index.html` | Game (file chính) |
| `models/Island_male_anim.js`, `models/Island_female_anim.js` | Nhân vật Nam/Nữ kèm toàn bộ động tác |
| `vendor/` | Three.js và thư viện Firebase (chỉ tải khi chơi co-op) |
| `firebase/database.rules.json` | Luật bảo vệ của Realtime Database (dán vào tab Rules) |
| `sounds/` | Bỏ file .mp3 của bạn vào đây. Tên file và chỗ cắm: `sounds/DANH_SACH_AM_THANH.md` |
| `src/` | Mã nguồn chia phần. Chạy `src/build.sh` để ghép lại thành `index.html` |
| `CHANGELOG.md` | Nhật ký thay đổi |

Bản này chỉ chứa những gì game dùng. File làm việc (Blender, GLB gốc, Animation Lab, công cụ chuyển đổi) vẫn nằm ở thư mục `Little Island` cũ và repo cũ.

Thư viện Three.js cần cho game được đặt sẵn trong `vendor/` để chạy cả khi không có mạng.

## Chơi co-op (tối đa 4 người một đảo)
1. Cần một lần: tạo project Firebase, bật **Authentication → Anonymous**, tạo **Realtime Database**, dán nội dung `firebase/database.rules.json` vào tab **Rules** rồi bấm Publish. Cấu hình Firebase nằm ở đầu file `src/c11_coop.js`.
2. Mở game bằng link GitHub Pages (không phải khung xem thử). Bấm nút hình hai người ở cột bên phải, chọn **Tạo đảo co-op**. Game tạo mã đảo 6 ký tự.
3. Gửi **mã** hoặc **link mời** (`...?dao=MÃ`) cho bạn bè. Họ bấm vào link, hoặc bấm nút co-op rồi nhập mã.
4. Dùng chung: đất và khối, ruộng, vật nuôi, công trình, cây thông Noel, ngày đêm và thời tiết. Riêng từng người: túi đồ, lá, kinh nghiệm, công cụ.

## Deploy lên Firebase Hosting
Chạy file `deploy_firebase.bat` (nhấp đúp). Link chơi: https://little-island-fc90e.web.app
Lần đầu cần cài `npm install -g firebase-tools` và chạy `firebase login`.
