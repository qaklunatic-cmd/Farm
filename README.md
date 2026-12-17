# Little Island v1.0.0.1

Game nông trại và khám phá trên đảo bay, đồ hoạ khối (voxel), chơi ngay trên trình duyệt.

## Chơi
- Trên máy: mở file `index.html` bằng Chrome. Không cần mạng.
- Trên mạng: bật GitHub Pages cho repo này (Settings → Pages → nhánh `main`, thư mục `/ (root)`).

## Các thư mục
| Đường dẫn | Là gì |
|---|---|
| `index.html` | Game (file chính) |
| `models/Island_male_anim.js`, `models/Island_female_anim.js` | Nhân vật Nam/Nữ kèm toàn bộ động tác |
| `sounds/` | Bỏ file .mp3 của bạn vào đây. Tên file và chỗ cắm: `sounds/DANH_SACH_AM_THANH.md` |
| `src/` | Mã nguồn chia phần. Chạy `src/build.sh` để ghép lại thành `index.html` |
| `CHANGELOG.md` | Nhật ký thay đổi |

Bản này chỉ chứa những gì game dùng. File làm việc (Blender, GLB gốc, Animation Lab, công cụ chuyển đổi) vẫn nằm ở thư mục `Little Island` cũ và repo cũ.

Thư viện Three.js cần cho game được đặt sẵn trong `vendor/` để chạy cả khi không có mạng.
