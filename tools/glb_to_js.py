"""Đổi file nhân vật GLB (xuất từ Animation Lab / Blender) sang file .js mà game đọc.
Chạy ở thư mục gốc:  python tools/glb_to_js.py
Đọc models/Island_male_anim.glb và models/Island_female_anim.glb, ghi ra file .js cùng tên."""
import base64, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for k in ('Island_male_anim', 'Island_female_anim'):
    src = os.path.join(ROOT, 'models', k + '.glb')
    if not os.path.exists(src):
        print('Không thấy', src); continue
    d = base64.b64encode(open(src, 'rb').read()).decode()
    open(os.path.join(ROOT, 'models', k + '.js'), 'w').write(
        f'/* Little Island: {k}.glb (từ Animation Lab) ở dạng game đọc được. Tạo lại bằng tools/glb_to_js.py */\n'
        f'(window.LI_GLB=window.LI_GLB||{{}})["{k}"]="{d}";\n')
    print('Đã ghi models/' + k + '.js')
