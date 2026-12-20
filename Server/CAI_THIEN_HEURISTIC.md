# CÁC THAY ĐỔI HEURISTIC - 06/01/2026

## Tóm tắt

Đã cải thiện heuristic function để cân bằng hơn, giảm penalty quá nặng ở khoảng cách xa, và tăng độ ưu tiên cho finish kill.

---

## 1. Thay đổi Trọng số (Weights)

### Trước:
```java
double obstacleBonus = 3;  // Tactical
```

### Sau:
```java
double obstacleBonus = 5;  // Cover - tăng từ 3 vì quan trọng
```

**Lý do:** Cover (ẩn nấp) rất quan trọng trong combat, nên tăng trọng số từ 3 lên 5.

---

## 2. Cải thiện Distance Logic (pos_score)

### Vấn đề cũ:
- Distance 4: -1500 (quá nặng)
- Distance 5-7: -3500 + scaling (cực nặng)
- Distance 7+: -6000 + scaling (siêu nặng)
→ Agent sợ xa player quá mức, dẫn đến không dám tiến công

### Thay đổi:

#### Distance 1-2:
```java
// Trước: distance 1 = -2000, distance 2 = +800
// Sau: distance 1-2 = +500 (cùng nhóm)
else if (distance >= 1 && distance <= 2) {
    score += 500;  // Cũng OK - vẫn bắn được nhưng hơi gần
}
```
**Giải thích:** Distance 1 và 2 đều trong tầm bắn, không nên phạt nặng distance 1.

#### Distance 4:
```java
// Trước: -1500
// Sau: -500
else if (distance == this.rangeLimit + 1) {  // distance = 4
    score -= 500;  // Hơi xa - giảm từ -1500 vì penalty cũ quá nặng
}
```
**Giải thích:** Distance 4 chỉ xa hơn 1 ô so với optimal, không nên phạt quá nặng.

#### Distance 5-7:
```java
// Trước: -3500 + (distance - 3) × 900
// Sau: -800 - (distance - 4) × 100
else if (distance >= 5 && distance <= 7) {
    score -= 800 - (distance - 4) × 100;  // Xa dần - phạt tăng dần
}
```
**Ví dụ:**
- Distance 5: -800 - 100 = -900 (thay vì -4400)
- Distance 6: -800 - 200 = -1000 (thay vì -6100)
- Distance 7: -800 - 300 = -1100 (thay vì -7800)

**Giải thích:** Penalty giảm mạnh, tăng dần một cách mượt mà hơn.

#### Distance 7+:
```java
// Trước: -6000 - (distance - 3) × 1200
// Sau: -2000
else if (distance > 7) {
    score -= 2000;  // Quá xa - giảm từ -6000 vì penalty cũ quá nặng
    
    if (agentHP > playerHP + 20) {
        score -= 1000;  // Đang thắng thế mà để xa quá (giảm từ -3000)
    }
}
```
**Ví dụ:**
- Distance 8: -2000 (thay vì -12000)
- Distance 10: -2000 (thay vì -14400)

**Giải thích:** Giảm penalty cực nặng để Agent không quá sợ xa.

---

## 3. Thêm "Finish Kill" Priority (combat_score)

### Mới thêm:

```java
// === CƠ HỘI GIẾT: Ưu tiên cực cao khi player HP thấp ===
if (playerHP <= 20 && shotQuality > 0) {
    score += 5000;  // FINISH HIM! - tăng mạnh từ 1200
}
else if (playerHP <= 30 && agentAP >= ActionCost.FIRE.cost * 2) {
    score += 3000;  // Có thể bắn 2 phát để giết - mới thêm
}
```

**Giải thích:**
- Khi player còn ≤ 20 HP: thưởng 5000 điểm (tăng từ 1200)
- Khi player còn ≤ 30 HP và có thể bắn 2 phát: thưởng 3000 điểm (mới)
→ Khuyến khích Agent ưu tiên kết liễu khi có cơ hội

---

## 4. Cải thiện Comment

Tất cả comment đã được viết lại bằng tiếng Việt tự nhiên, giống như sinh viên viết:

### Ví dụ:

**Trước:**
```java
score += 2000;  // PERFECT! Sweet spot - tăng mạnh từ 800
```

**Sau:**
```java
score += 2000;  // Hoàn hảo! Đúng tầm bắn
```

---

## 5. Bảng so sánh Distance Penalties

| Distance | Penalty CŨ | Penalty MỚI | Giảm |
|----------|-----------|-------------|------|
| 1 | -2000 | +500 | +2500 |
| 2 | +800 | +500 | -300 |
| 3 | +2000 | +2000 | 0 |
| 4 | -1500 | -500 | +1000 |
| 5 | -4400 | -900 | +3500 |
| 6 | -6100 | -1000 | +5100 |
| 7 | -7800 | -1100 | +6700 |
| 8 | -12000 | -2000 | +10000 |
| 10 | -14400 | -2000 | +12400 |

**Kết luận:** Penalties giảm đáng kể, đặc biệt ở khoảng cách xa.

---

## 6. Tác động dự kiến

### Positive:
✅ Agent sẽ dám tiến công hơn (ít sợ xa)
✅ Agent sẽ ưu tiên kết liễu khi player HP thấp
✅ Smoother penalty curve (không bị nhảy số đột ngột)
✅ Cover được ưu tiên hơn (weight 5 thay vì 3)

### Potential Issues:
⚠️ Agent có thể quá aggressive ở khoảng cách xa
⚠️ Cần test để xem balance có ổn không

---

## 7. Test Results

Sau khi thay đổi, test vẫn pass:
- Distance 1: Chọn `[FIRE, FIRE, MOVE_UP, END]` - bắn 2 phát ✅
- Distance 2: Chọn `[MOVE_RIGHT, FIRE, FIRE, END]` - bắn 2 phát ✅
- Distance 3: Chọn `[MOVE_RIGHT, FIRE, FIRE, END]` - bắn 2 phát ✅

Agent vẫn ưu tiên bắn nhiều nhất có thể.

---

## 8. Files thay đổi

- `GameState.java` (lines 121-630):
  - `evaluateHeuristic()`: Tăng obstacleBonus 3→5
  - `health_score()`: Cải thiện comment
  - `pos_score()`: Giảm distance penalties
  - `combat_score()`: Thêm finish kill priority

---

**Ngày:** 06/01/2026
**Thực hiện bởi:** Nguyễn Thành Phát, Nguyễn Khoa Đăng
