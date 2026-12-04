# Hợp đồng dữ liệu dùng chung

Mô phỏng ghi các dữ liệu dưới đây. Phần hiển thị chỉ đọc, không ghi.

## Bản đồ hub (`js/hub.js`)
```js
HUB = {
  w: 1920, h: 2240,
  solids: [[x, y, w, h, kind]],   // va chạm; kind ví dụ "wall", "pillar", "hedge", "fountain", "shelf"
  zones: [{id, name, x, y, w, h, area: "castle"|"garden"}],
  props: [{id, kind, x, y, rot}],  // vật trang trí; phần hình chọn sprite/khối theo kind
  interact: [{id, kind, x, y, r, label}],
  heroSpots: [[x, y]],             // 3 anh hùng đứng trên thảm đỏ
  spawn: [x, y],                   // Lối vào
  portalSpawn: [x, y]              // nơi đứng khi quay về từ dungeon
}
```
- Các giá trị `kind` của vật tương tác: `hero`, `throne`, `anvil`, `upgrade`, `book`, `chest`, `quest`, `portal`, `herb`, `pet`, `dummy`, `pond`, `bench`.
- `interactTarget`: biến toàn cục, giữ vật tương tác gần nhất hoặc `null`.
- Nhãn `"E: …"` hiện ở `#hero-prompt`.

## Trạng thái hub (`js/systems.js`)
```js
hubState = {
  time01,                      // 0..1, chu kỳ ngày đêm; 0 = nửa đêm, .5 = trưa
  npcs: [{id, kind, x, y, dir, talking}],
  pet: {kind, x, y, dir} | null,
  herbs: [{id, x, y, stage: 0..3, readyAt}],
  fish: [{x, y, a}],
  dummies: [{id, x, y, hitAt, lastDmg}]
}
save = {coins, inventory: {herb, fish, ore}, equipment: {weapon}, upgrades: {hp, mana, flies}, pet, hero, best}
```
- `save` được ghi vào `localStorage["hdd_save"]`.

## Vùng dungeon
Đã có sẵn: `floor`, `cellOf`, `roomBiome`, `doorTarget`, `hazards`, `skillFx`, `mana`, `manaOrbs`, `e.state`, `e.timer`, `e.a`.

## Hiển thị
- `roomPos(n)` trả `[ox, oz]`.
- Khi ở hub (`room === 0`), camera đi theo người chơi và giới hạn trong `HUB.w × HUB.h`.

## Đom đóm riêng và VFX từng anh hùng (chỉ phần hình)
- **Hồ sơ hình:** bảng `HFX[id]` trong `js/three-view.js`. Mỗi anh hùng gồm:
  - `c[3]`: màu quầng theo 3 trạng thái của đóm: cạnh mình / chờ ở xa / đang lao về;
  - `trail`: màu vệt bay;
  - `hit`, `hitSize`: màu và cỡ tia khi trúng;
  - `swirl`: vệt bay xoáy hay không;
  - `move`: kiểu bay, gồm `circle`, `spin`, `spiral`, `steady`, `formation`, `flicker`, `natural`, `ghost`, `bounce`, `arc`;
  - `ff`: tên sprite.
- **Sprite (AGY):** `ff_<id>_a` và `ff_<id>_b` là 2 khung vỗ cánh, `ff_<id>_fx` là hạt hiệu ứng. Cỡ 16×16, lọc nearest.
- **Sự kiện gameplay mà phần hình đọc, không ghi:**
  - `flies[].state` (`orbit`, `out`, `wait`, `back`);
  - `e.hitAt`;
  - `skillFx[]`;
  - `mana` tăng;
  - đổi `selectedHero`;
  - `hubState.heroes[].state`.
- **Giới hạn hiệu năng:**
  - tối đa 120 hạt `fx` dùng chung một bể (pool);
  - không thêm đèn điểm mới;
  - mỗi anh hùng sống trong sảnh có 3 đom đóm trang trí, không gây sát thương.
- **Không đổi:** số đóm, sát thương, tốc độ, mana, hồi chiêu.
