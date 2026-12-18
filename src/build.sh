#!/bin/sh
# Ghép các phần mã nguồn thành index.html (chạy trong thư mục src)
cd "$(dirname "$0")"
cat a_head.html b_world.js c1_game.js unknown-rig.js c5_char.js c2_game.js c4_game.js c6_ranch.js c7_build.js c8_props_data.js c8_props.js c9_sky.js c10_night.js c11_coop.js c3_game.js z_tail.html > ../index.html
echo "Đã tạo ../index.html"
