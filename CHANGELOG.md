# Nhật ký thay đổi: Little Island

Từ bản phát hành, số phiên bản có dạng **v1.x.x.x** (ví dụ v1.0.0.2).

Bản mới nhất ở trên cùng.

## v1.0.0.2 (18/12/2026): Chơi co-op 4 người và bơi lội

### Chơi co-op (Firebase)
- Nút **hình hai người** ở cột bên phải (và mục trong Cài đặt) mở bảng **Chơi cùng bạn bè**:
  - **Tạo đảo co-op từ đảo hiện tại**: game tạo mã đảo 6 ký tự, đưa đảo của bạn lên mạng, rồi bạn vào đảo đó.
  - **Vào đảo của bạn bè**: nhập mã, hoặc mở link mời dạng `...?dao=MÃ`.
- **Mỗi đảo tối đa 4 người.** Đủ 4 người thì người thứ 5 nhận thông báo "đã đủ 4 người". Ai thoát hoặc mất mạng thì chỗ tự trống lại.
- Thấy nhau trên đảo: nhân vật Nam, Nữ hoặc Unknown của từng người, kèm bảng tên, động tác (đi, chạy, bơi, cuốc, chặt cây, biểu cảm…) và chấm màu trên bản đồ nhỏ.
- **Dùng chung:** đất và khối (đào, xây, mở rộng đảo), ruộng và cây trồng, cây bị chặt, vật nuôi và cá trong ao, công trình, cây thông Noel, ngày đêm và thời tiết (người ở chỗ nhỏ số nhất quyết định thời tiết).
- **Riêng từng người:** túi đồ, lá, kinh nghiệm, công cụ, đồ nhặt trên đường. Vào đảo co-op lần đầu nhận bộ quà khởi đầu như người mới. Tiến trình co-op lưu riêng theo mã đảo, không đụng vào đảo chơi một mình.
- Khinh khí cầu chưa bay được khi chơi co-op (đảo co-op là đảo nhà). Về đảo của mình bằng nút "Về đảo của mình" trong bảng co-op.
- Thư viện Firebase đặt sẵn trong `vendor/` và chỉ tải khi chơi co-op. Luật bảo vệ database nằm ở `firebase/database.rules.json`.

### Bơi lội
- **Hai animation mới cho nhân vật Nam và Nữ:** `swim` (bơi sải khi di chuyển) và `tread` (đạp nước tại chỗ). Nhân vật Unknown có bản bơi tự tạo.
- Chỗ nước sâu từ khoảng 1,7 ô trở lên: nhân vật **nổi trên mặt nước**. Đứng yên thì đạp nước (đầu ló lên), đi thì nằm ngang bơi sải, chạy (Shift) thì bơi nhanh hơn. Nhảy hoặc bơi tới bờ để leo lên.
- Chỗ nước nông vẫn là lội bộ như trước.

**Âm thanh:** 4 chỗ cắm mới: `splash_in` (xuống nước sâu), `swim_stroke` (mỗi nhịp sải tay), `player_join` và `player_leave` (bạn vào hoặc rời đảo).

## v1.0.0.1 (18/12/2026): Ngày đêm, thời tiết, đêm có ý nghĩa và cây thông Noel

### Đêm có ý nghĩa và cây thông Noel

**Ban đêm**
- **Pip đóng sạp từ 20 giờ tới 6 giờ sáng** (giờ trong game). Ban đêm Pip đi ngủ, trên quầy treo biển "zzz".
- **Đom đóm** bay trên bãi cỏ ban đêm (trừ lúc mưa và trên Đảo Sa Mạc). Lại gần rồi bấm E để bắt.
- **Đèn đom đóm**: khối mới trong chế độ Xây (1 đom đóm + 2 lá), tự phát sáng. Gỡ ra thì nhận lại đom đóm.
- **Cú mèo** đậu trên ngọn cây quanh nhà, mắt vàng sáng, thỉnh thoảng kêu.
- **Cá đèn lồng** (bán 70 lá): chỉ cắn câu lúc nửa đêm, từ 20 giờ tới 4 giờ sáng.

**Cây thông Noel**
- Mỗi người chơi được tặng 1 cây thông trong túi (nhóm mới "Đồ trang trí").
- Cao khoảng 3 lần nhân vật, có đèn nhấp nháy (ban đêm sáng hơn), ngôi sao xoay trên đỉnh và hộp quà dưới gốc.
- Đặt cây: vào chế độ Xây, chọn "Cây thông Noel", đứng trước chỗ đất trống cao 5 ô (không đặt trong chuồng trại được).
- **Không đập thành từng khối được.** Bấm vào cây ở chế độ Làm việc để **Dời chỗ** hoặc **Cất vào túi**.

**Âm thanh**: 3 chỗ cắm mới: `owl` (cú mèo), `firefly_catch` (bắt đom đóm), `xmas_place` (dựng cây thông).

### Ngày đêm và thời tiết

**Ngày và đêm**
- Trong game giờ có giờ riêng, hiện ở góc trên: ví dụ "☀️ 09:30 · Ngày 3 · Nắng".
- Ban ngày (6 giờ tới 18 giờ trong game) kéo dài khoảng **30 phút** chơi thật, ban đêm khoảng **10 phút**, rồi trời lại sáng. Giờ vẫn chạy khi đóng game, giống như cây trồng.
- Mặt trời đi từ đông sang tây nên bóng đổ dài ngắn theo giờ. Bình minh và hoàng hôn có ánh cam. Ban đêm trời tối, có sao và trăng, quanh nhân vật có ánh đèn lồng nhỏ.
- Cá bình minh, cá trăng và nhạc ban đêm giờ theo giờ trong game (trước đây theo đồng hồ máy).

**Thời tiết** (đổi sau khoảng 4–9 phút)
- Nắng, Nhiều mây, Mưa, Mưa giông, Sương mù. Đảo Sa Mạc không có mưa và sương mù.
- **Mưa tưới giúp ruộng**: khi mưa, các ô ruộng trên Đảo Nhà đã gieo mà chưa tưới sẽ được tưới tự động.
- Mưa giông có chớp sáng và sấm. Sương mù làm nhìn không xa được.
- 3 chỗ cắm âm thanh mới, nhóm "Thời tiết": `wx_rain` (tiếng mưa, phát lặp), `rain_start`, `thunder`. Chưa có file thì game dùng tiếng mưa và sấm có sẵn.

**Khác**
- Thư viện Three.js nằm sẵn trong `vendor/`, game chạy được khi không có mạng.

## v1.0.0.0 (17/12/2026): Bản phát hành đầu tiên

- Đóng gói bản v4.3.1 thành Little Island v1.0, chỉ giữ những file game dùng: `index.html`, 2 file nhân vật `.js`, thư mục `sounds`, mã nguồn `src`.
- Các mục bên dưới (v2 tới v4.3.1) là lịch sử phát triển trước khi phát hành.

## v4.3.1 (17/12/2026): Sửa nhân vật bị nhỏ đi

- Sau khi nén model ở v4.3, nhân vật hiện nhỏ còn một nửa (thấp hơn cả hàng rào). Nguyên nhân: game đo chiều cao nhân vật bằng toạ độ lưới thô, mà bản nén lưu kích thước thật trong xương. Giờ game đo theo dáng thật của nhân vật nên cao đúng 1,6 khối như trước, file nén vẫn nhẹ.

## v4.3 (17/12/2026): Lấp hố khi rơi, heo, thêm giống cá, hạt giống vào túi, model nhẹ hơn

**Rơi khỏi đảo**
- Khi đào thủng đáy và rơi, các hố đã đào bằng chế độ Đào được lấp lại như cũ. Quặng đã đào thì lấp lại bằng đá thường; khối do bạn tự đặt rồi gỡ đi thì không quay lại.

**Nuôi heo**
- Chuồng heo mới ở phía nam chuồng cừu. Heo giá 140 lá, nuôi tối đa 3 con, cho ăn thì ra **Nấm cục** (Pip mua 60 lá) sau khoảng 6 phút.
- Chỗ cắm âm thanh mới: `oink` (tiếng heo, 3 biến thể).

**Thêm giống cá cho ao**
- Ngoài cá rô, cá chép, cá vàng mây, có thêm: **Cá rô phi** (6 lá), **Tôm càng** (10 lá), **Cá trê** (12 lá), **Cá koi** (60 lá, bán 85 lá).

**Hạt giống và cá giống vào túi**
- Mua hạt và giống trước (nút Mua 1 / Mua 5), đồ vào túi trong nhóm "Hạt giống và cá giống". Lúc nào muốn thì gieo hoặc thả, mỗi ô ruộng dùng 1 hạt.
- Hết hạt thì dòng gợi ý báo đỏ, bấm "Đổi" ở góc dưới để mua thêm.
- Ai đang chơi dở được tặng 6 hạt lúa mì, 3 hạt ngô và 3 giống cá rô để bắt đầu.

**Model nhẹ hơn**
- File nhân vật trong game giảm khoảng 38%: nam 6,9 → 4,3 MB, nữ 7,0 → 4,5 MB (file .js game tải: 9,3 → 5,9 MB). Hình ảnh trông y như cũ.
- Cách làm: bỏ dữ liệu thừa, gộp phần trùng, bỏ khung hình động tác thừa và kênh động tác không bao giờ làm xương di chuyển, nén nhẹ toạ độ lưới. Công cụ: `tools/retarget/optimize_glb.mjs`.
- File trong thư mục `Animation` (bản bạn sửa bằng Blender / Animation Lab) giữ nguyên, không bị nén.

## v4.2 (17/12/2026): Cuốc đất làm lại, chế độ Đào, mở rộng đảo

**Động tác cuốc đất (clip `dig`)**
- Làm lại từ đầu cho cả nhân vật nam và nữ: tay phải cầm gần lưỡi cuốc, tay trái nắm đuôi cán, hai tay không còn đan chéo.
- Nhịp cuốc: cầm cuốc trước người → nâng cuốc lên trước mặt → bổ xuống đất cách chân khoảng nửa ô, người cúi theo → kéo nhẹ về.
- File `models/Island_*_anim.glb` và bản trong thư mục `Animation` trên máy đã được thay clip `dig`. Bản cũ cất trong `Animation\_truoc_v4.2`. Công cụ làm clip: `tools/retarget/dig_hoe.mjs`.

**Chế độ Đào (phím 4)**
- Đập được hầu hết mọi khối: cỏ, đất, cát, lối mòn, đá, quặng, khối đã đặt, tường nhà… Đất và cỏ cho **Đất**, cát cho **Cát**, đá cho **Đá**.
- Đào xuống tận đáy đảo được. Đào thủng đáy thì nhân vật rơi, một đám mây đỡ và đưa về chỗ xuất phát.
- Không đào được: sạp Pip, lò rèn, khinh khí cầu, rương, đá mặt trời, khu chuồng trại và ao, khối đang đỡ công trình, cây, hàng rào hay ô ruộng ở trên.

**Gieo cỏ**
- Ở chế độ Cuốc đất, bấm vào ô đất trống (không có cỏ) để gieo cỏ, 2 lá một ô.

**Xây thêm khối và mở rộng đảo**
- Khối mới trong chế độ Xây: Khối đất, Khối cát, Khối đá (1 lá + 1 vật liệu).
- **Mở rộng đảo**: đứng ở mép đảo, quay mặt ra ngoài, đảo mọc thêm một cột đất (cỏ trên, đất, đá bên dưới). Tốn 6 Đất, 4 Đá và 20 lá mỗi ô. Mở rộng tiếp từ ô mới được.
- Rơi xuống hố sâu: ở chế độ Xây, bấm đặt khối để kê một khối dưới chân và leo lên từng bậc.
- Đất và Cát không bán được (để tránh đào đất kiếm tiền), Mồi câu cũng vậy.

**Âm thanh**
- 5 chỗ cắm mới, nhóm "Đào và mở rộng": `dig_soil`, `dig_sand`, `grass_sow`, `island_grow`, `fall_void`. Chưa có file thì game dùng tiếng có sẵn.

**Sửa lỗi**
- Khối cát bị trùng tên với phần âm thanh nên công trình không đặt được trên cát và bước trên cát không ra tiếng cát. Đã sửa.

## v4.1.1 (17/12/2026): Sửa hàng rào ở góc, màu gỗ dịu hơn

- Hàng rào ở góc, ngã ba hay chạy chéo kiểu bậc thang không còn hai thanh đan chéo nhau. Mỗi ô góc giờ vẽ nửa đoạn hàng rào hướng về từng ô bên cạnh, nối thành góc chữ L gọn gàng.
- Hai đoạn hàng rào nằm cạnh nhau dùng chung một cột ở chỗ nối (trước đây có hai cột đứng sát nhau).
- Màu gỗ của hàng rào và cổng bớt rực: kéo về màu xám 40% và tối đi một chút.

## v4.1 (17/12/2026): Đi bộ thật, GLB mới nhất, hàng rào và cổng bằng model

**Đi bộ và chạy**
- Bấm W (hoặc phím mũi tên) là **đi bộ** (1,8 khối/giây), giữ **Shift** là **chạy** (3,8 khối/giây). Trước đây đi thường cũng phát động tác chạy.
- Tốc độ phát động tác vẫn theo tốc độ thật nên chân không bị trượt.

**File nhân vật**
- Game chuyển sang dùng bản GLB mới nhất của bạn trong thư mục `Animation` (31 clip, có xương tóc). Bản này đã được thêm 3 clip `walk` và `run` mới cùng `dance`, tổng cộng 32 clip.
- File `Animation\Island_male_anim.glb` và `Animation\Island_female_anim.glb` trên máy đã được cập nhật, mở trong Animation Lab sẽ thấy đủ 3 clip. Bản trước khi sửa được cất trong `Animation\_truoc_v4.1`.
- Các clip mới trong bản này (`cow_milking`, `pick_fruit_high/med/low`, `watering`, `dig_and_plant_seeds`, `pull_plant`…) chưa được gắn vào game.

**Hàng rào và cổng hàng rào**
- Dùng model `wooden_fence.glb` và `wooden_door.glb` của bạn, giảm từ khoảng 4 triệu đỉnh xuống vài trăm tam giác. Màu gỗ lấy từ texture gốc.
- Hàng rào tự xoay theo hàng rào bên cạnh, góc nối hai hướng.
- 4 chuồng trại có cổng thật: bấm vào cổng để mở hoặc đóng, cổng xoay quanh bản lề. Đang đứng giữa cổng thì không đóng được.
- Chế độ Xây có thêm khối **Cổng hàng rào** (6 lá, 1 gỗ). Gỡ cổng: chế độ Cuốc đất, bấm vào cổng.
- Âm mới: `gate_open.mp3`, `gate_close.mp3` (nhóm Công trình).
- Mã nguồn: thêm `src/c8_props_data.js` (dữ liệu model đã giảm) và `src/c8_props.js`.
- File model gốc (185 MB và 200 MB) quá lớn cho GitHub (giới hạn 100 MB một file) nên không đưa lên.

## v4.0 (17/12/2026): Đi bộ, chạy mới và điệu nhảy khi đứng yên

- Thay động tác `walk` và `run` của cả nhân vật Nam và Nữ bằng 2 clip Mixamo mới (`Walking.fbx`, `Run.fbx`).
- Thêm clip `dance` (`Rumba_Dancing.fbx`): đứng yên 20 giây là nhân vật tự nhảy, kèm mặt vui. Đi, làm việc hay dùng biểu cảm là dừng nhảy ngay.
- Các clip được chuyển theo hướng xoay thật của từng xương (tư thế gốc của file FBX và GLB khác nhau), co theo chiều cao hông của nhân vật chibi, và bỏ phần tiến về phía trước trong clip để game tự điều khiển di chuyển.
- Bước chân tự đo lại theo clip mới để không bị trượt: đi bộ khoảng 1,0 khối/giây, chạy khoảng 1,9 khối/giây (nhân vật Nam).
- File GLB trong `models/` đã có 3 clip mới, mở được trong Animation Lab. File gốc FBX lưu ở `models/fbx/`.
- Công cụ chuyển clip: `tools/retarget/retarget.mjs` (dùng lại khi có clip Mixamo mới).

## v3.9 (17/12/2026): Hệ thống âm thanh cắm file

- Thả file `.mp3` đúng tên vào thư mục `sounds/` cạnh `index.html`, game tự nạp. File nào chưa có thì game dùng âm tạm như cũ.
- 94 chỗ cắm âm thanh: nhạc nền (ngày, đêm, đảo cát, hang, lúc bay), âm nền 13 khu vực, bước chân theo 7 loại mặt đất, làm việc, câu cá, chăn nuôi, công trình, kho báu, mua bán, giao diện, khinh khí cầu, gió hát, 8 biểu cảm.
- Danh sách đầy đủ (tên file, lúc dùng, độ dài gợi ý): `sounds/DANH_SACH_AM_THANH.md`.
- Biến thể: `chop.mp3`, `chop_2.mp3`, `chop_3.mp3`, phát ngẫu nhiên và lệch cao độ nhẹ.
- Nhạc nền và âm nền khu vực phát lặp, tự chuyển mờ dần 2,5 giây khi đổi chỗ hoặc đổi giờ.
- Máy xay và xưởng có tiếng máy chạy lặp, to dần khi lại gần.
- Nhạc cụ "gió hát" và chuông gió: thu một nốt D4, game tự đổi cao độ theo giai điệu.
- Âm mới đã gắn vào game: thu hoạch cây thấp, dọn cây héo, hái lượm, cá chạy mất, chơi với vật nuôi, thu sản phẩm, thả cá giống, xây xong, đập tường, dỡ công trình, bắt đầu xay hoặc chế biến, rèn, đào kho báu, đá mặt trời, bán hàng, Pip chào, mở và đóng bảng, bấm nút, chọn nhân vật, khinh khí cầu cất cánh và hạ cánh, 8 biểu cảm.
- Cài đặt → "Xem danh sách âm thanh": xem file nào đã nạp, có nút phát thử.
- Mở `index.html` trực tiếp từ thư mục cũng nghe được file (không có hiệu ứng trái phải và vang).

## v3.8 (17/12/2026): Công trình đập dỡ được và dời đi chỗ khác

- Máy xay thức ăn, xưởng chế biến và sạp thu mua giờ đặt được ở bất kỳ chỗ đất phẳng nào trên Đảo Nhà, không chỉ ở lô gợi ý.
- **Xây hoặc đặt:** chế độ Xây → bấm thẻ khối ở góc dưới → mục **Công trình** → chọn công trình. Quay mặt về chỗ muốn xây: khung xanh là đặt được, khung đỏ là bị vướng (có ghi lý do). Bấm E để đặt. Quầy luôn quay về phía bạn.
- **Dỡ đi:** ở chế độ Làm việc, đập vào tường hoặc mái 4 nhát, hoặc bấm nút "Dỡ … để dời đi chỗ khác" trong bảng của công trình. Công trình được cất vào kho, mặt đất trở lại như cũ.
- **Đặt lại** từ kho miễn phí, chỉ trả tiền lần xây đầu tiên. Mẻ đang xay hoặc đang chế biến vẫn được giữ và tiếp tục chạy.
- Tấm bảng ở 3 lô gợi ý vẫn còn cho lần xây đầu tiên.
- Save v3.7 có công trình đã xây được tự chuyển sang hệ thống mới.

## v3.7 (17/12/2026): Máy xay thức ăn, xưởng chế biến, sạp thu mua

Ba công trình mới. Mỗi lô đất có một tấm bảng, bấm vào để xem giá rồi bỏ tiền xây. Tường và mái của công trình không đập được.

**Máy xay thức ăn** (phía đông chuồng trại) · 60 lá, 6 gỗ, 6 đá
- Xay lúa mì (2 phần), ngô (3 phần), đậu nành (4 phần) thành thức ăn chăn nuôi. Mỗi nông sản mất 5 giây.
- Chạy 2 mẻ cùng lúc, mỗi mẻ tối đa 10 nông sản. Có cánh quạt xoay trên mái.
- Việc xay thức ăn chuyển từ sạp Pip sang máy xay.

**Xưởng chế biến** (phía đông chuồng trại, dưới máy xay) · 400 lá, 20 gỗ, 20 đá, 6 quặng đồng
- Làm 3 món cùng lúc. Món đang làm vẫn chạy khi bạn rời game.
- 10 thành phẩm: Bánh mì, Bỏng ngô, Đậu phụ, Bánh cà rốt, Sốt cà chua, Nước táo, Mứt dâu, Vải len, Phô mai, Bánh bí ngô.
- Thành phẩm bán được giá cao hơn tổng nguyên liệu khoảng 1,3 đến 1,6 lần.

**Sạp thu mua** (phía bắc nhà, cạnh Pip) · 150 lá, 12 gỗ
- Mua mọi món cao hơn Pip 20%, có các đơn hàng giá hời, và là nơi duy nhất mua thành phẩm.
- Khi đã xây sạp, đơn hàng giá hời chuyển từ Pip sang sạp. Pip trở thành cửa hàng: bán hạt giống, mồi câu, vật nuôi, cá giống, và vẫn mua đồ thô giá thường.

Khi một mẻ xong, phía trên quầy hiện khối màu của sản phẩm. Bấm vào quầy là lấy hết các mẻ đã xong.
Mã nguồn: thêm `src/c7_build.js`.

## v3.6 (17/12/2026): Cân bằng kinh tế, mồi câu, cây trồng cao

**Câu cá**
- Mỗi lần thả câu tốn 1 mồi câu. Mua mồi ở sạp Pip: 4 lá một mồi (gói 10 hoặc 30).
- Cá cắn câu sau 6 đến 60 giây, ngẫu nhiên (trước đây 1,6 đến 5 giây).
- Game mới tặng 10 mồi câu. Save cũ cũng được tặng một lần.

**Ao cá**
- Cá giống cá vàng mây tăng từ 28 lên 40 lá (trước đây lời gấp 3 lần mọi cách kiếm tiền khác).

**Xây dựng tốn tiền**
- Cuốc cỏ thành đất ruộng: 5 lá một ô.
- Đặt khối trong chế độ Xây: ván gỗ 2 lá, gạch đá 2 lá, hàng rào 3 lá, đèn pha lê 6 lá (cộng thêm vật liệu như trước).
- Thêm khối Hàng rào vào chế độ Xây (tốn 1 gỗ).
- Gieo hạt vẫn tốn tiền mua hạt như trước.

**Thức ăn chăn nuôi làm từ nông sản**
- Không mua thức ăn bằng lá nữa. Xay ở sạp Pip: 1 lúa mì = 2 phần, 1 ngô = 3 phần, 1 đậu nành = 4 phần.

**Cây trồng thấp và cao, animation thu hoạch khác nhau**
- Cây thấp (lúa mì, cà rốt, đậu nành, bí ngô, dâu tây): thu hoạch bằng động tác cúi nhặt (`pickup`).
- Cây cao (ngô, cà chua, táo): thu hoạch bằng động tác với tay (`harvest`). Cây héo cũng dùng động tác theo độ cao của cây.
- Cây mới: **Cà chua** (giàn cao, 6 phút 30 giây) và **Táo** (cây ăn quả lâu năm, 10 phút, thu 3 quả). Hái táo xong cây vẫn giữ lại, tưới nước là sau khoảng 5 phút lại ra quả, không cần cào và gieo lại.

## v3.5 (16/12/2026): Quy trình trồng cây mới, chuồng trại và ao cá

**Quy trình ruộng (mỗi bước có animation riêng của nhân vật)**
- Đất ruộng khô (màu nâu nhạt) → cào đất (animation `dig`) → gieo hạt (`plant`) → tưới nước (`water`) → chờ lớn → thu hoạch (`harvest`).
- Cây chỉ bắt đầu lớn sau khi được tưới. Hạt chưa tưới hiện trên nền đất sáng, tưới xong nền đất sẫm lại.
- Cây héo cũng thu dọn bằng animation `harvest`.
- Thu hoạch hoặc dọn cây héo xong, ô ruộng trở lại đất ruộng khô, phải cào đất trước khi gieo vụ mới.
- Chế độ Cuốc đất: cỏ thành đất ruộng khô (chưa phải đất đã cào). Hàng ruộng thứ hai cạnh nhà bắt đầu ở dạng đất khô.
- Save cũ vẫn dùng được: cây đang trồng giữ nguyên và coi như đã tưới.

**Chuồng trại (phía nam nhà, có hàng rào và cổng)**
- 4 chuồng: Gà (trứng gà), Vịt (trứng vịt), Cừu (len), Bò (sữa). Mỗi chuồng nuôi tối đa 4, 4, 3, 3 con.
- Mua vật nuôi và thức ăn chăn nuôi ở sạp Pip (nút "Vật nuôi, thức ăn và cá giống").
- Đứng cạnh con vật, bấm E: cho ăn (animation `feed`), chơi cùng (`pet_play`, sản phẩm ra nhanh hơn 25%), thu sản phẩm (`pickup`).
- Dấu hiệu trên đầu: vạch cam là đang đói, khối màu là sản phẩm đã sẵn sàng.
- Game mới tặng 2 con gà và 5 thức ăn. Save cũ cũng được tặng một lần.

**Ao cá (phía bắc ruộng)**
- Thả cá giống (rô, chép, vàng), cho ăn một lần cả ao cùng lớn, rồi thu hoạch. Ao nuôi tối đa 6 con.

**Nghề mới "Chăn nuôi"**: cấp 3 thu sản phẩm đôi khi gấp đôi, cấp 5 lớn nhanh hơn 15%.
**Âm thanh mới** (có thể thay bằng file của bạn trong `SOUND_FILES`): `water`, `feed`, `cluck`, `quack`, `baa`, `moo`.
**Mã nguồn**: thêm `src/c6_ranch.js`, thứ tự ghép trong `src/build.sh` đã cập nhật.

## v3.4.1 (15/12/2026): Chỉnh nhân vật về cỡ 1,6 khối

- Bản v3.4 làm nhân vật cao 2,1 khối, nhìn to hơn một ô ruộng (1 khối). Giờ chỉnh còn 1,6 khối.
- Hộp va chạm, tầm với, camera và khung tạo nhân vật đổi theo cho khớp.

## v3.4 (13/12/2026): Nhân vật to hơn 1,5 lần

- Nhân vật cao 2,1 khối (trước đây 1,4 khối), tức to gấp 1,5 lần.
- Hộp va chạm cũng lớn theo: cao 1,95 khối (vẫn đi lọt cửa cao 2 khối), rộng thêm một chút.
- Tầm với tăng nhẹ (4,6 → 5,4 khối) để khớp với cánh tay dài hơn.
- Camera nhìn cao hơn và màn hình tạo nhân vật lùi ra xa hơn để nhân vật vẫn nằm gọn trong khung.
- Bước chân tự khớp lại: game tự đo theo kích thước mới nên chân không bị trượt.

## v3.3.2 (13/12/2026): Chân bước khớp tốc độ di chuyển

- Sửa lỗi ở bản v3.3.1: game đo sai tốc độ bàn chân trong động tác `run` (đo thấp hơn thật khoảng 25%). Vì vậy chân chạy quá nhanh so với người.
- Giờ game chỉ đo lúc bàn chân thật sự chạm đất. Kết quả khớp với số đo trực tiếp từ file: bạn Nam chạy khoảng 2,1 khối/giây, bạn Nữ khoảng 1,8 khối/giây ở tốc độ gốc.
- Kiểm tra trong game: lúc chạm đất, bàn chân gần như đứng yên trên mặt đất cả khi đi thường lẫn khi giữ Shift.
- Tốc độ di chuyển giữ như v3.3.1.

## v3.3.1 (13/12/2026): Sửa nhân vật bị trượt khi đi/chạy

- **Nguyên nhân:** bước chân trong động tác `walk`/`run` ngắn so với tốc độ di chuyển trong game. Ví dụ bạn Nam đi 4,9 khối/giây, nhưng chân trong `walk` chỉ đạp đất khoảng 0,8 khối/giây, nên người lướt đi nhanh hơn chân bước gần 6 lần.
- Game giờ tự đo tốc độ bàn chân trong từng động tác khi tải nhân vật. Tốc độ phát động tác được chỉnh theo tốc độ di chuyển thật, để chân bám đất.
- Di chuyển bình thường dùng động tác `run` (chạy lúp xúp). Động tác `walk` dùng khi đẩy joystick nhẹ và khi bơi.
- Tốc độ di chuyển giảm cho khớp với chân: đi thường 3,3 khối/giây (trước 4,9), giữ Shift 4,3 khối/giây (trước 7,6).
- Lúc chạy nhanh (giữ Shift), bạn Nữ vẫn trượt nhẹ khoảng 15%. Nếu làm động tác `run` trong Animation Lab với bước dài hơn, game sẽ tự đo lại và hết trượt.

## v3.3 (13/12/2026): Nhân vật Nam/Nữ mới từ Animation Lab

**Thay đổi**
- Thay hai nhân vật bằng `Island_male_anim.glb` và `Island_female_anim.glb`: bản đã có sẵn 22 động tác và các lớp biểu cảm khuôn mặt (đã kiểm tra trong Animation Lab).
- Game không còn tự tạo động tác cho tay chân. Mọi chuyển động giờ lấy từ file:
  - Đứng yên `idle`, đi `walk`, chạy `run` (giữ Shift), nhảy `jump`. Khi bơi, game dùng `walk` chậm lại.
  - Chặt cây `chop`, cuốc đất và đào kho báu `dig`, gieo hạt `plant`, thu hoạch `harvest`.
  - Đặt khối, gỡ khối và đập đá khi đào mỏ dùng `build`.
  - Nhặt đồ, mở rương và thắp đá mặt trời dùng `pickup`. Câu được cá thì nhân vật vui `emote_happy`.
  - Rìu, cuốc, búa… hiện trong tay theo từng động tác, và khuôn mặt đổi theo từng động tác như trong Lab.
- Khi chọn Nam/Nữ ở màn Tạo nhân vật, nhân vật vẫy tay chào.
- Khi chuyển giữa hai động tác, khuôn mặt và dụng cụ đổi ngay lập tức, không mờ dần, để không bị hai mặt chồng lên nhau.

**Mới**
- Bảng **Biểu cảm** gồm 8 cái: Vẫy tay, Vui, Vỗ tay, Ngạc nhiên, Suy nghĩ, Buồn, Giận, Mệt. Mở bằng nút mặt cười bên phải hoặc phím **T**. Đi lại sẽ dừng biểu cảm.
- Chưa dùng trong game, chờ có tính năng: `water` (tưới), `feed` (cho ăn), `pet_play` (chơi với thú cưng), `hold_item` (ôm đồ).

**File**
- Mới: `models/Island_male_anim.glb`, `models/Island_female_anim.glb` (bản gốc từ Animation Lab).
- Mới: `models/Island_male_anim.js`, `models/Island_female_anim.js` (bản game đọc).
- Mới: `tools/glb_to_js.py`. Sau khi xuất lại GLB từ Lab, chạy script này để cập nhật file .js.
- Bỏ: `models/characters.js`, `models/Main_boy.glb`, `models/Main_girl.glb` và các script ghép xương cũ trong `tools/`.
- Game chỉ tải nhân vật đang dùng, mỗi nhân vật khoảng 5 MB.

## v3.2 (10/12/2026): Chọn nhân vật Nam/Nữ và đặt tên

**Mới**
- Màn **Tạo nhân vật** xuất hiện khi vào game lần đầu: chọn **Nữ** (cô bé nông dân) hoặc **Nam** (cậu bé nông dân), rồi đặt tên (tối đa 16 ký tự).
  - Camera quay cận nhân vật ngay trên đảo. Bấm Nữ/Nam để đổi model trực tiếp, và kéo màn hình để xem quanh nhân vật.
  - Người đang có tiến trình cũ (chưa chọn nhân vật) cũng gặp màn này một lần khi bấm "Chơi tiếp". Tiến trình được giữ nguyên.
- Khi đang tạo nhân vật, các nút của game tạm ẩn cho gọn màn hình.
- Nút **Đổi nhân vật hoặc tên** trong Cài đặt (nút ☰). Có nút Huỷ, hoặc bấm phím Esc để giữ như cũ.
- Tên người chơi thay cho "Momo" trong các câu thông báo (chào mừng trở lại, rơi khỏi đảo, mở cửa đền). Tên còn hiện ở góc trên bên trái.
- Hai model 3D thay cho chú thỏ Momo:
  - Nam: dùng khung xương Mixamo có sẵn. Ảnh màu được giảm từ 4096 xuống 1024 để tải nhanh và nhẹ cho điện thoại.
  - Nữ: model gốc chưa có xương, nên được mượn xương của Nam. Tóc tết, mũ và nơ gắn theo đầu để không bị kéo méo.
  - Có hoạt ảnh: đi, chạy, đứng thở, nhảy, bơi, vung công cụ khi chặt/đào/cuốc, cầm cần câu khi câu cá. Công cụ nằm trong tay phải.
  - Nếu không tải được model, game tạm dùng lại chú thỏ Momo.

**File mới**
- `models/characters.js`: hai model ở dạng game đọc được (mở trực tiếp file index.html trên máy vẫn chạy).
- `models/Main_boy.glb`, `models/Main_girl.glb`: hai model đã gắn xương, mở được bằng Blender.
- `models/goc/`: file gốc bạn gửi (Main_boy.glb, Main_girl.obj).
- `src/`: mã nguồn chia phần, và `src/build.sh` để ghép lại thành index.html.
- `tools/export.py`: script tạo lại các file model từ `models/goc/`.

**Lưu game**
- File lưu có thêm mục `pc` (giới tính, tên). Các file lưu cũ vẫn đọc được.

## v3.1.1 (09/12/2026)
- Trả lá cây về kiểu khối thường như trước v3.1. Phần còn lại giữ nguyên.

## v3.1 (09/12/2026)
- Thử ghép lá cây từ các khối nhỏ 1/5 trong vòng 30 khối quanh nhân vật. Sau đó đã bỏ ở v3.1.1.

## v3
- Lò rèn: nâng rìu, cuốc chim và cần câu qua các bậc đồng, sắt, pha lê, vàng.
- Cây lớn trong 3–8 phút, đủ cho một chuyến đi khám phá. Cây héo nếu chín quá khoảng 2 tiếng mà chưa thu hoạch.
- Mỗi vùng thay đổi một chút 3–5 phút sau khi rời đi: đồ hái lượm, quặng, rương nhỏ và lấp lánh mới.
- Đảo thứ hai: Đảo Cát Hoàng Hôn (ốc đảo, hẻm núi, đụn cát, kim tự tháp có cửa đá mặt trời). Đi bằng khinh khí cầu, và game tải đảo mới trong lúc bay.
- Cá theo giờ thật: cá bình minh (5–11 giờ) và cá trăng (18–5 giờ). Đảo cát có cá ốc đảo.
- Vùng xa được vẽ dạng khối thô để game chạy nhẹ hơn.

## v2 và trước đó
- Bản đồ đảo voxel lớn 192×192 kiểu Luma Island: rừng, rừng rậm, núi tuyết, hồ, hang pha lê, đền cổ.
- Các nghề: nông dân, tiều phu, thợ mỏ, ngư dân, săn kho báu. Có cấp độ cho từng nghề.
- Trồng trọt quanh nhà, sạp hàng của Pip, gió hát, câu cá, rương báu, chế độ Xây.
