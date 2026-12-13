# Little Island

Game nông trại và khám phá trên đảo bay, đồ hoạ khối (voxel), chơi ngay trên trình duyệt.

## Chơi
- Trên mạng: bật GitHub Pages cho repo này, rồi mở `https://qaklunatic-cmd.github.io/Farm/`.
- Trên máy: mở file `index.html` bằng Chrome. Máy cần có mạng để tải thư viện 3D.

## Các thư mục
| Đường dẫn | Là gì |
|---|---|
| `index.html` | Game (file chính) |
| `models/Island_male_anim.glb`, `models/Island_female_anim.glb` | Nhân vật Nam/Nữ kèm động tác, xuất từ Animation Lab |
| `models/Island_male_anim.js`, `models/Island_female_anim.js` | Hai file trên ở dạng game đọc |
| `models/goc/` | Model gốc ban đầu, chưa có động tác |
| `src/` | Mã nguồn chia phần. Chạy `src/build.sh` để ghép lại thành `index.html` |
| `tools/glb_to_js.py` | Tạo lại file .js của nhân vật từ file .glb |
| `CHANGELOG.md` | Nhật ký thay đổi |

## Cập nhật nhân vật
1. Xuất lại `Island_male_anim.glb` hoặc `Island_female_anim.glb` từ Animation Lab, rồi chép vào `models/`.
2. Chạy `python tools/glb_to_js.py` ở thư mục gốc.
3. Đưa cả file `.glb` và `.js` mới lên GitHub.

Tên động tác game đang dùng: idle, walk, run, jump, chop, dig, plant, harvest, build, pickup và 8 emote_*. Nếu đổi tên một động tác, game sẽ bỏ qua động tác đó.
