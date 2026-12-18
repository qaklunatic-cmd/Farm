# Danh sách âm thanh của Little Island

Đây là danh sách tên file và chỗ cắm cho toàn bộ âm thanh trong game (112 âm thanh).

## Cách cắm file

1. Xuất file dạng **.mp3** (mono hoặc stereo, 44,1 kHz hoặc 48 kHz, 128 đến 192 kbps là đủ).
2. Đặt tên **đúng y như cột "Tên file"** bên dưới, chữ thường, không dấu. Ví dụ: `chop.mp3`.
3. Bỏ file vào thư mục **`sounds`** nằm cạnh `index.html` (thư mục này đã có sẵn).
4. Mở game và tải lại trang. Game tự tìm và dùng file của bạn. File nào chưa có thì game dùng âm thanh tạm như hiện tại.
5. Kiểm tra trong game: **Cài đặt → Xem danh sách âm thanh**. Thẻ có dấu ✓ là đã nạp file của bạn. Có nút phát thử ngẫu nhiên.

### Biến thể
Âm có ghi "3 biến thể" được phép có thêm bản thứ 2 và thứ 3, ví dụ `chop.mp3`, `chop_2.mp3`, `chop_3.mp3`. Mỗi lần phát, game chọn ngẫu nhiên một bản và tự đổi cao độ rất nhẹ cho đỡ lặp.

### Âm phát lặp
Nhạc nền, âm nền khu vực và tiếng máy chạy được phát lặp liên tục. Hãy cắt sao cho điểm cuối nối liền điểm đầu (không có khoảng lặng, không bị "tách" khi lặp). Game tự chuyển qua lại giữa các bản lặp với độ mờ dần khoảng 2,5 giây.

### Nhạc cụ "gió hát"
Âm ghi "thu ở nốt D4" phải được thu ở nốt **Rê (D4, 293,66 Hz)**. Game sẽ tự đổi cao độ để chơi theo giai điệu ngũ cung khi gió quét qua ruộng. Các nhạc cụ không cần cao độ thì phát nguyên bản.

### Luật dự phòng
- Thiếu `music_night` thì ban đêm dùng `music_day`; thiếu cả hai thì dùng `music`.
- Thiếu `amb_farm_night` thì dùng `amb_farm_day`.
- Một số âm mới, khi chưa có file, mượn âm tạm của âm khác (ghi ở cột "Khi chưa có file").

### Thử khi mở file trên máy
Mở `index.html` trực tiếp từ thư mục vẫn nghe được file của bạn, nhưng không có hiệu ứng trái phải và vang. Trên GitHub Pages thì có đủ hiệu ứng.


## Nhạc nền

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `music_day.mp3` | Đảo Nhà ban ngày (6 giờ tới 18 giờ theo đồng hồ máy) | 1–3 phút | Phát lặp | Im lặng |
| `music_night.mp3` | Đảo Nhà ban đêm trong game (khoảng 18h30 tới 5h30) | 1–3 phút | Phát lặp | Im lặng |
| `music_desert.mp3` | Đảo Cát Hoàng Hôn | 1–3 phút | Phát lặp | Im lặng |
| `music_cave.mp3` | Trong Hang Pha Lê, Đền Cổ và Kim Tự Tháp | 1–2 phút | Phát lặp | Im lặng |
| `music_flight.mp3` | Lúc bay khinh khí cầu giữa hai đảo | 30–60 giây | Phát lặp | Im lặng |
| `music.mp3` | Nhạc dự phòng, dùng khi chưa có bản nhạc riêng cho chỗ đó | 1–3 phút | Phát lặp | Âm tổng hợp sẵn |

## Âm nền khu vực

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `amb_farm_day.mp3` | Đồng Cỏ Nhà Mình ban ngày: chim, gió nhẹ, côn trùng | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_farm_night.mp3` | Đồng Cỏ Nhà Mình ban đêm: dế, ếch, gió đêm | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_forest.mp3` | Rừng Sồi Gió | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_jungle.mp3` | Rừng Rậm Rêu Xanh | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_snow.mp3` | Dãy Núi Tuyết | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_lake.mp3` | Hồ Gương | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_cave.mp3` | Hang Pha Lê: giọt nước, tiếng vọng | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_temple.mp3` | Đền Cổ Rêu Phong | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_oasis.mp3` | Ốc Đảo Chà Là | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_canyon.mp3` | Hẻm Núi Đỏ | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_dune.mp3` | Đồi Cát Gió | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_pyramid.mp3` | Kim Tự Tháp Cát | 30–90 giây | Phát lặp | Âm tổng hợp sẵn |
| `amb_sky.mp3` | Mép đảo, trên mây và lúc bay | 30–60 giây | Phát lặp | Âm tổng hợp sẵn |
| `mill_loop.mp3` | Máy xay đang chạy (nghe khi đứng gần, nhỏ dần khi đi xa) | 3–10 giây | Phát lặp | Im lặng |
| `ws_loop.mp3` | Xưởng chế biến đang làm món (nghe khi đứng gần) | 3–10 giây | Phát lặp | Im lặng |

## Bước chân

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `step_grass.mp3` | Đi trên cỏ | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_dirt.mp3` | Đi trên lối mòn, đất, ruộng | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_sand.mp3` | Đi trên cát | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_stone.mp3` | Đi trên đá, quặng, gạch | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_wood.mp3` | Đi trên ván gỗ, sàn công trình | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_snow.mp3` | Đi trên tuyết | 0,1–0,3 giây | 3 biến thể | Âm tổng hợp sẵn |
| `step_water.mp3` | Lội và bơi trong nước | 0,2–0,4 giây | 3 biến thể | Âm tổng hợp sẵn |
| `splash_in.mp3` | Nhảy hoặc lội xuống chỗ nước sâu, bắt đầu bơi | 0,4–0,8 giây |  | Mượn âm tạm của `plop` |
| `swim_stroke.mp3` | Mỗi nhịp sải tay khi bơi | 0,3–0,6 giây | 3 biến thể | Mượn âm tạm của `water` |
| `jump.mp3` | Nhảy lên | 0,2 giây |  | Âm tổng hợp sẵn |
| `land.mp3` | Rơi từ cao xuống đất | 0,3 giây |  | Âm tổng hợp sẵn |

## Làm việc

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `chop.mp3` | Rìu chặt vào thân cây | 0,2–0,4 giây | 3 biến thể | Âm tổng hợp sẵn |
| `fell.mp3` | Cây đổ | 0,8–1,5 giây |  | Âm tổng hợp sẵn |
| `mine.mp3` | Cuốc chim đập đá, quặng | 0,2–0,4 giây | 3 biến thể | Âm tổng hợp sẵn |
| `break.mp3` | Khối vỡ hoặc gỡ khối đã đặt | 0,3 giây |  | Âm tổng hợp sẵn |
| `crystal.mp3` | Đào được pha lê, chạm đá mặt trời | 0,5–1 giây |  | Âm tổng hợp sẵn |
| `dig.mp3` | Cuốc đất, cào đất ruộng | 0,2–0,4 giây | 3 biến thể | Âm tổng hợp sẵn |
| `soil.mp3` | Gieo hạt xuống đất | 0,2–0,4 giây |  | Âm tổng hợp sẵn |
| `water.mp3` | Tưới nước cho cây | 0,6–1 giây |  | Âm tổng hợp sẵn |
| `harvest.mp3` | Thu hoạch cây cao (ngô, cà chua, táo) | 0,3–0,6 giây |  | Âm tổng hợp sẵn |
| `harvest_low.mp3` | Thu hoạch cây thấp (lúa mì, cà rốt, đậu nành, bí, dâu) | 0,3–0,6 giây |  | Mượn âm tạm của `harvest` |
| `wither.mp3` | Thu dọn cây héo | 0,3–0,6 giây |  | Mượn âm tạm của `dig` |
| `forage.mp3` | Hái hoa, nấm, quả dại | 0,2–0,4 giây |  | Mượn âm tạm của `harvest` |
| `firefly_catch.mp3` | Bắt được một con đom đóm | 0,3–0,6 giây |  | Mượn âm tạm của `forage` |
| `xmas_place.mp3` | Đặt cây thông Noel xuống | 1–2 giây |  | Mượn âm tạm của `build_done` |
| `place.mp3` | Đặt một khối ở chế độ Xây | 0,1–0,2 giây |  | Âm tổng hợp sẵn |

## Đào và mở rộng

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `dig_soil.mp3` | Đào một khối đất hoặc cỏ (chế độ Đào) | 0,2–0,4 giây | 3 biến thể | Mượn âm tạm của `dig` |
| `dig_sand.mp3` | Đào một khối cát | 0,2–0,4 giây | 2 biến thể | Mượn âm tạm của `dig` |
| `grass_sow.mp3` | Gieo cỏ lên đất trống | 0,3–0,6 giây |  | Mượn âm tạm của `soil` |
| `island_grow.mp3` | Đảo mọc thêm một ô đất ở mép | 0,8–1,5 giây |  | Mượn âm tạm của `place` |
| `fall_void.mp3` | Rơi khỏi đảo, mây đỡ về chỗ xuất phát | 1–2 giây |  | Mượn âm tạm của `land` |

## Thời tiết

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `wx_rain.mp3` | Tiếng mưa rơi, phát lặp khi trời mưa (to hơn khi mưa giông) | 30–60 giây | Phát lặp | Tiếng mưa tổng hợp sẵn |
| `rain_start.mp3` | Lúc trời bắt đầu đổ mưa | 1–3 giây |  | Mượn âm tạm của `water` |
| `thunder.mp3` | Sấm khi có mưa giông | 2–5 giây | 3 biến thể | Âm tổng hợp sẵn |

## Câu cá

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `cast.mp3` | Quăng cần câu | 0,4 giây |  | Âm tổng hợp sẵn |
| `plop.mp3` | Phao rơi xuống nước | 0,2 giây |  | Âm tổng hợp sẵn |
| `bite.mp3` | Cá cắn câu (tín hiệu báo giật cần) | 0,2–0,4 giây |  | Âm tổng hợp sẵn |
| `catch.mp3` | Kéo được cá lên | 0,5–1 giây |  | Âm tổng hợp sẵn |
| `fish_escape.mp3` | Cá chạy mất | 0,3–0,6 giây |  | Mượn âm tạm của `plop` |

## Chăn nuôi

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `feed.mp3` | Cho vật nuôi hoặc cá ăn | 0,3–0,6 giây |  | Âm tổng hợp sẵn |
| `pet.mp3` | Chơi với vật nuôi | 0,3–0,8 giây |  | Mượn âm tạm của `feed` |
| `collect.mp3` | Thu trứng, len, sữa; lấy hàng ở máy xay, xưởng | 0,3–0,6 giây |  | Mượn âm tạm của `harvest` |
| `pond_stock.mp3` | Thả cá giống xuống ao | 0,3–0,5 giây |  | Mượn âm tạm của `plop` |
| `cluck.mp3` | Tiếng gà | 0,3–0,8 giây | 3 biến thể | Âm tổng hợp sẵn |
| `quack.mp3` | Tiếng vịt | 0,3–0,8 giây | 3 biến thể | Âm tổng hợp sẵn |
| `baa.mp3` | Tiếng cừu | 0,5–1 giây | 3 biến thể | Âm tổng hợp sẵn |
| `moo.mp3` | Tiếng bò | 0,8–1,5 giây | 3 biến thể | Âm tổng hợp sẵn |
| `owl.mp3` | Tiếng cú mèo kêu trên ngọn cây ban đêm | 0,8–1,5 giây | 3 biến thể | Âm tổng hợp sẵn |
| `oink.mp3` | Tiếng heo | 0,3–0,8 giây | 3 biến thể | Âm tổng hợp sẵn |

## Công trình

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `gate_open.mp3` | Mở cổng hàng rào | 0,3–0,8 giây |  | Mượn âm tạm của `place` |
| `gate_close.mp3` | Đóng cổng hàng rào | 0,3–0,8 giây |  | Mượn âm tạm của `place` |
| `build_done.mp3` | Xây xong hoặc dựng lại công trình | 1–2 giây |  | Mượn âm tạm của `levelup` |
| `knock.mp3` | Đập vào tường công trình | 0,2–0,4 giây | 3 biến thể | Mượn âm tạm của `mine` |
| `pack.mp3` | Dỡ công trình cất vào kho | 0,8–1,5 giây |  | Mượn âm tạm của `break` |
| `mill_start.mp3` | Bỏ nông sản vào máy xay | 0,3–0,8 giây |  | Mượn âm tạm của `soil` |
| `ws_start.mp3` | Bắt đầu làm một món ở xưởng | 0,3–0,8 giây |  | Mượn âm tạm của `soil` |
| `forge.mp3` | Rèn nâng cấp dụng cụ ở lò rèn | 1–2 giây |  | Mượn âm tạm của `levelup` |

## Kho báu

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `chest.mp3` | Mở rương | 0,8–1,5 giây |  | Âm tổng hợp sẵn |
| `treasure.mp3` | Đào trúng điểm lấp lánh | 0,5–1 giây |  | Mượn âm tạm của `chest` |
| `sunstone.mp3` | Thắp sáng đá mặt trời | 1–2 giây |  | Mượn âm tạm của `crystal` |

## Mua bán và giao diện

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `coin.mp3` | Mua đồ, trả tiền | 0,2–0,4 giây |  | Âm tổng hợp sẵn |
| `sell.mp3` | Bán hàng, nhận tiền | 0,3–0,6 giây |  | Mượn âm tạm của `coin` |
| `pip.mp3` | Pip chào khi mở cửa hàng | 0,3–0,8 giây | 3 biến thể | Im lặng |
| `levelup.mp3` | Lên cấp nghề | 1–2 giây |  | Âm tổng hợp sẵn |
| `err.mp3` | Báo không làm được (thiếu tiền, bị vướng…) | 0,2–0,3 giây |  | Âm tổng hợp sẵn |
| `ui_open.mp3` | Mở bảng (túi đồ, cửa hàng, cài đặt…) | 0,1–0,3 giây |  | Im lặng |
| `ui_close.mp3` | Đóng bảng | 0,1–0,3 giây |  | Im lặng |
| `ui_click.mp3` | Bấm nút trong bảng | 0,05–0,15 giây |  | Im lặng |
| `char_select.mp3` | Chọn nhân vật Nam hoặc Nữ ở màn tạo nhân vật | 0,3–0,6 giây |  | Mượn âm tạm của `place` |

## Khinh khí cầu

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `balloon_fire.mp3` | Đốt lửa, khinh khí cầu cất cánh | 1–2 giây |  | Im lặng |
| `balloon_land.mp3` | Khinh khí cầu hạ cánh | 1–2 giây |  | Im lặng |

## Gió hát

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `wind_gust.mp3` | Cơn gió quét qua ruộng (game tự lia trái phải) | 3–6 giây |  | Âm tổng hợp sẵn |
| `chime.mp3` | Chuông gió lấp lánh ở Đồng Cỏ | 1–2 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_wheat.mp3` | Nhạc cụ của lúa mì (có giai điệu) | 0,5–1 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_soy.mp3` | Nhạc cụ của đậu nành (có giai điệu) | 1–1,5 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_carrot.mp3` | Nhạc cụ của cà rốt (có giai điệu, tiếng trầm) | 0,5–1 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_tomato.mp3` | Nhạc cụ của cà chua (có giai điệu) | 0,5–1 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_apple.mp3` | Nhạc cụ của cây táo (có giai điệu) | 0,5–1,5 giây | Thu ở nốt D4 | Âm tổng hợp sẵn |
| `inst_straw.mp3` | Tiếng gõ của dâu tây (không cần cao độ) | 0,1–0,2 giây |  | Âm tổng hợp sẵn |
| `inst_corn.mp3` | Tiếng xào xạc của ngô (không cần cao độ) | 0,1–0,3 giây |  | Âm tổng hợp sẵn |
| `inst_pumpkin.mp3` | Tiếng trống của bí ngô (không cần cao độ) | 0,3–0,5 giây |  | Âm tổng hợp sẵn |

## Nhân vật

| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `emote_wave.mp3` | Biểu cảm vẫy tay | 0,5–1,5 giây |  | Im lặng |
| `emote_happy.mp3` | Biểu cảm vui | 0,5–1,5 giây |  | Im lặng |
| `emote_clap.mp3` | Biểu cảm vỗ tay | 0,5–1,5 giây |  | Im lặng |
| `emote_sad.mp3` | Biểu cảm buồn | 0,5–1,5 giây |  | Im lặng |
| `emote_angry.mp3` | Biểu cảm giận | 0,5–1,5 giây |  | Im lặng |
| `emote_surprised.mp3` | Biểu cảm ngạc nhiên | 0,5–1,5 giây |  | Im lặng |
| `emote_think.mp3` | Biểu cảm suy nghĩ | 0,5–1,5 giây |  | Im lặng |
| `emote_tired.mp3` | Biểu cảm mệt | 0,5–1,5 giây |  | Im lặng |

## Co-op
| Tên file | Dùng khi | Độ dài gợi ý | Ghi chú | Khi chưa có file |
|---|---|---|---|---|
| `player_join.mp3` | Có bạn vào đảo | 0,5–1 giây |  | Mượn âm tạm của `coin` |
| `player_leave.mp3` | Có bạn rời đảo | 0,5–1 giây |  | Mượn âm tạm của `plop` |
