# Little Island

Game nông trại và khám phá trên đảo bay, đồ hoạ khối (voxel), chơi ngay trên trình duyệt.

## Chơi
- Trên mạng: bật GitHub Pages cho repo này, rồi mở `https://qaklunatic-cmd.github.io/Farm/`.
- Trên máy: mở file `index.html` bằng Chrome. Máy cần có mạng để tải thư viện 3D.

## Các thư mục
| Đường dẫn | Là gì |
|---|---|
| `index.html` | Game (file chính) |
| `models/characters.js` | Model nhân vật Nam/Nữ mà game dùng |
| `models/Main_boy.glb`, `models/Main_girl.glb` | Model đã gắn xương, mở được bằng Blender |
| `models/goc/` | Model gốc |
| `src/` | Mã nguồn chia phần. Chạy `src/build.sh` để ghép lại thành `index.html` |
| `tools/export.py` | Tạo lại các file model từ `models/goc/` (cần Python, numpy, Pillow) |
| `CHANGELOG.md` | Nhật ký thay đổi |

## Đổi model nhân vật
1. Thay file trong `models/goc/`, giữ đúng tên `Main_boy.glb` và `Main_girl.obj`. Model đứng tư thế chữ T, cao khoảng 1 đơn vị và quay mặt về trục +Z.
2. Chạy `python tools/export.py` ở thư mục gốc.
3. Đưa các file mới trong `models/` lên GitHub.
