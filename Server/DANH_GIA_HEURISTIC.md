# ĐÁNH GIÁ HEURISTIC FUNCTION - GAME AI

## 1. Tổng quan về Heuristic Function

Heuristic function được sử dụng để đánh giá "tốt xấu" của một trạng thái game khi không thể tìm kiếm đến cuối game (terminal state). Đây là phần cốt lõi của thuật toán Minimax vì nó quyết định Agent sẽ chọn nước đi nào.

### Công thức tổng quát:
```
H = healthBonus × health_score 
  + combatBonus × combat_score 
  + apBonus × ap_score 
  + posBonus × pos_score 
  + obstacleBonus × obstacle_score 
  + comboBonus
```

### Trọng số (weights) hiện tại:
- `healthBonus = 7` - Điểm HP (survival)
- `combatBonus = 12` - Điểm combat (win condition) - **CAO NHẤT**
- `apBonus = 0` - Điểm AP (resource) - **TẮT**
- `posBonus = 6.5` - Điểm vị trí (positioning)
- `obstacleBonus = 3` - Điểm chướng ngại vật (tactical)

---

## 2. Phân tích từng thành phần

### 2.1. Health Score (Trọng số: 7)

**Mục đích:** Đánh giá tình trạng HP của cả Agent và Player.

**Logic:**

#### HP Differential (Chênh lệch HP):
```java
int hpDiff = agentHP - playerHP;
score += 15 × hpDiff;
```
- Mỗi điểm HP chênh lệch = +15 điểm
- VD: Agent 80 HP, Player 60 HP → +15 × 20 = +300 điểm

#### Agent HP Thresholds:
| Điều kiện | Điểm | Ý nghĩa |
|-----------|------|---------|
| HP ≤ 20 | -800 | Critical - sắp chết |
| HP ≤ 30 | -400 | Low HP - nguy hiểm |
| HP ≤ 50 | -100 | Wounded - bị thương |
| HP ≥ 80 | +300 | Healthy - khỏe mạnh |

#### Player HP Thresholds:
| Điều kiện | Điểm | Ý nghĩa |
|-----------|------|---------|
| HP ≤ 20 | +1200 | Kill opportunity! |
| HP ≤ 40 | +600 | Target wounded |
| HP ≤ 60 | +300 | Target weakened |
| HP ≥ 80 | -200 | Target strong |

#### Damage Dealt Bonus:
```java
int damageDone = 100 - playerHP;
score += damageDone × 10;
```
- Mỗi điểm damage = +10 điểm
- VD: Player còn 70 HP → damage = 30 → +300 điểm

#### Special Cases:
- HP advantage ≥ 40: +500 (dominance)
- HP disadvantage ≤ -40: -600 (danger)

**Đánh giá:**
- ✅ **Hợp lý:** Khuyến khích Agent gây damage và tránh bị damage
- ✅ **Cân bằng:** Penalty cho low HP và reward cho damage dealt
- ⚠️ **Có thể cải thiện:** Damage bonus (×10) hơi thấp so với các penalty khác

---

### 2.2. Combat Score (Trọng số: 12) - **QUAN TRỌNG NHẤT**

**Mục đích:** Đánh giá khả năng combat và khuyến khích bắn.

#### Line of Sight + Fire Ready:
```java
if (agentCanShoot && agentAP >= FIRE.cost && lineOfSightClear) {
    score += 2000;  // CAN SHOOT AND LINE CLEAR
    score += shotQuality;
}
```
- Base bonus: +2000 khi có thể bắn
- shotQuality: bonus thêm dựa trên chất lượng shot

#### Multi-Shot Bonus:
```java
if (agentAP <= 1 && playerHP < 100) {
    score += 1500;  // Used almost all AP to shoot
}
else if (agentAP >= FIRE.cost × 2) {
    score += 600;   // Can shoot TWICE
    if (playerHP <= 50) {
        score += 400;  // Double tap opportunity
    }
}
```

#### Line of Sight Blocked:
```java
if (!lineOfSightClear) {
    score -= 2000;  // HEAVY PENALTY - don't shoot walls!
}
```

#### Positioning to Shoot:
```java
if (canPositionToShoot) {
    score += 400;  // Can move + shoot this turn
    if (movesNeeded <= 1) {
        score += 300;  // Very close to shooting position
    }
}
```

#### Mutual Fire Range (cả 2 đều bắn được):
```java
if (agentCanShoot && playerCanShoot) {
    if (hpDiff > 30) score += 500;   // HP advantage - can trade
    else if (hpDiff < -20) score -= 400;  // Don't trade
}
```

**Đánh giá:**
- ✅ **Rất tốt:** Khuyến khích bắn mạnh mẽ (+2000)
- ✅ **Logic:** Phạt khi bắn vào tường (-2000)
- ✅ **Tactical:** Xét HP advantage khi trade
- ⚠️ **Vấn đề:** Có thể quá defensive ở mutual fire range

---

### 2.3. AP Score (Trọng số: 0) - **ĐÃ TẮT**

**Lý do tắt:** AP được xử lý ở level combo selection (getBestComboBasic), không cần xử lý ở heuristic nữa.

**Logic cũ (reference):**
```java
// AP Differential
int apDiff = agentAP - playerAP;
score += apDiff × 40;

// In range but didn't fire
if (agentAP >= FIRE.cost && inFireRange) {
    score -= 1500;  // Should have fired!
}

// Used AP to fire
if (agentAP == 1 && inFireRange) {
    score += 1500;  // Fired until out of AP
}
```

**Đánh giá:**
- ✅ **Quyết định đúng:** Tắt vì đã xử lý ở combo level
- ⚠️ **Lưu ý:** Có thể bật lại nếu cần tinh chỉnh AP usage

---

### 2.4. Position Score (Trọng số: 6.5)

**Mục đích:** Đánh giá vị trí chiến thuật của Agent.

#### Optimal Distance (khoảng cách tối ưu):
```java
if (distance == rangeLimit) {  // distance = 3
    score += 2000;  // PERFECT! Sweet spot
}
else if (distance == rangeLimit - 1) {  // distance = 2
    score += 800;   // OK but a bit close
}
else if (distance == rangeLimit + 1) {  // distance = 4
    score -= 1500;  // A bit far
}
else if (distance == 1) {
    score -= 2000;  // TOO CLOSE - DANGEROUS
}
else if (distance > rangeLimit + 1 && distance <= rangeLimit + 3) {
    score -= 3500;
    score -= (distance - rangeLimit) × 900;
}
else if (distance > rangeLimit + 3) {
    score -= 6000;
    score -= (distance - rangeLimit) × 1200;
}
```

#### Alignment Bonus (cùng trục):
```java
if (onSameAxis && distance == rangeLimit) {
    score += 1000;  // PERFECT POSITION
}
else if (onSameAxis && distance < rangeLimit + 2) {
    score += 400;   // Can shoot
}
```

#### Boundary Penalty (rìa map):
| Khoảng cách đến rìa | Penalty |
|---------------------|---------|
| 0 (sát rìa) | -1500 |
| 1 | -800 |
| 2 | -300 |

#### Center Bonus:
```java
if (distToCenter <= 5) {
    score += 2000;  // Near center = tactical advantage
}
```

#### Low HP Strategy:
```java
if (agentHP < 30) {
    if (distance >= 5 && distance <= 7) score += 800;  // Safe distance
    else if (distance < 4) score -= 500;  // TOO CLOSE
}
```

**Đánh giá:**
- ✅ **Tốt:** Khuyến khích distance = 3 (optimal range)
- ✅ **Tactical:** Bonus cho center position
- ⚠️ **Quá phức tạp:** Có nhiều magic numbers
- ⚠️ **Có thể đơn giản hóa:** Distance penalties tăng quá nhanh

---

### 2.5. Obstacle Score (Trọng số: 3)

**Mục đích:** Đánh giá việc sử dụng cover (ẩn nấp).

#### Using Cover:
```java
if (hasNearbyObstacle && playerCanShoot && agentHP < 60) {
    score += 400;  // Good - using cover when in danger
}
```

#### Exposed:
```java
if (!hasNearbyObstacle && playerCanShoot && agentHP < 50) {
    score -= 300;  // Bad - exposed to fire
}
```

#### Blocking Own Shot:
```java
if (obstacleBlockingShot && agentCanShoot) {
    score -= 500;  // Bad positioning
}
```

**Đánh giá:**
- ✅ **Hợp lý:** Khuyến khích dùng cover khi HP thấp
- ✅ **Phạt đúng:** Penalty khi chặn đường bắn của mình
- ⚠️ **Trọng số thấp:** obstacleBonus = 3 có thể tăng lên 5

---

## 3. Đánh giá tổng thể

### 3.1. Điểm mạnh

✅ **Priority đúng:** Combat (12) > Health (7) > Position (6.5) > Obstacle (3)

✅ **Khuyến khích aggressive:** Bonus cao cho việc bắn (+2000)

✅ **Punishment hợp lý:** Penalty nặng cho việc bắn vào tường (-2000)

✅ **Tactical awareness:** Xét line of sight, cover, positioning

✅ **HP-based strategy:** Defensive khi HP < 30, aggressive khi HP > 60

✅ **Multi-shot reward:** Bonus cho việc bắn 2 phát

---

### 3.2. Điểm yếu

⚠️ **Magic numbers nhiều:** Khó maintain và tune

⚠️ **Distance penalties quá nặng:** 
- Distance 4: -1500
- Distance 5-6: -3500 + scaling
- Distance 7+: -6000 + scaling
→ Agent có thể quá sợ xa player

⚠️ **Không xét turn parity:**
- Không khuyến khích kết thúc turn ở vị trí mà player không bắn được

⚠️ **Multi-shot bonus hơi thấp:**
- fireCount × 30000 ở combo level
- Nhưng heuristic không xét "còn bao nhiêu bullet có thể bắn"

⚠️ **Obstacle score trọng số thấp:**
- obstacleBonus = 3 trong khi combatBonus = 12
- Cover có thể quan trọng hơn

---

## 4. Đề xuất cải thiện

### 4.1. Cải thiện Distance Logic

**Vấn đề hiện tại:**
- Distance 4 đã bị -1500 (quá nặng)
- Distance 7+ bị -6000 (cực nặng)

**Đề xuất:**
```java
// Smoother distance penalty
if (distance == 3) {
    score += 2000;  // Perfect
}
else if (distance >= 1 && distance <= 2) {
    score += 500;   // Close range - can still shoot
}
else if (distance == 4) {
    score -= 500;   // Giảm từ -1500
}
else if (distance >= 5 && distance <= 7) {
    score -= 800 - (distance - 4) × 200;  // Giảm dần
}
else {
    score -= 2000;  // Giảm từ -6000
}
```

---

### 4.2. Thêm Turn Parity Awareness

**Thêm logic:**
```java
// If it's player's turn next and we're in danger
boolean playerTurnNext = !isPlayerTurn;
if (playerTurnNext && playerCanShoot && agentHP < 60) {
    score -= 400;  // Danger - player can shoot us next
    
    // Reward if we can get to cover
    if (canMoveToSafety) {
        score += 300;
    }
}
```

---

### 4.3. Tăng Obstacle Score Weight

**Đề xuất:**
```java
double obstacleBonus = 5;  // Tăng từ 3
```

Cover rất quan trọng trong combat, nên tăng trọng số lên.

---

### 4.4. Thêm "Finish Kill" Priority

**Logic mới:**
```java
// If player is low HP and we can finish them
if (playerHP <= 20 && agentCanShoot && lineOfSightClear) {
    score += 5000;  // EXTREME PRIORITY - finish them!
}
else if (playerHP <= 30 && agentAP >= FIRE.cost × 2) {
    score += 3000;  // Can double-tap to kill
}
```

---

### 4.5. Đơn giản hóa Magic Numbers

**Tạo constants:**
```java
// Distance scoring constants
private static final int PERFECT_DISTANCE_BONUS = 2000;
private static final int CLOSE_RANGE_BONUS = 500;
private static final int FAR_RANGE_PENALTY = 800;
private static final int TOO_FAR_PENALTY = 2000;

// Combat scoring constants
private static final int CAN_SHOOT_BONUS = 2000;
private static final int LINE_BLOCKED_PENALTY = -2000;
private static final int USED_ALL_AP_BONUS = 1500;
```

---

## 5. Kiểm tra Heuristic Quality

### 5.1. Test Cases nên pass:

**Test 1: Shooting Opportunity**
- State: Agent có thể bắn, line clear, 5 AP
- Expected: Điểm cao (combat_score ≈ +2500)

**Test 2: Low HP Defensive**
- State: Agent HP = 25, distance = 6
- Expected: Điểm cao cho defensive (pos_score ≈ +800)

**Test 3: Kill Opportunity**
- State: Player HP = 15, Agent có thể bắn
- Expected: Điểm rất cao (health + combat ≈ +4000)

**Test 4: Bad Position**
- State: Agent ở rìa map, xa player (distance 8)
- Expected: Điểm rất thấp (pos_score ≈ -8000)

---

## 6. Kết luận

### Điểm số tổng thể: **7.5/10**

**Ưu điểm:**
- ✅ Priority rõ ràng (combat > health > position)
- ✅ Logic combat tốt
- ✅ Xét nhiều yếu tố tactical

**Cần cải thiện:**
- Distance penalties quá nặng
- Magic numbers nhiều
- Thiếu turn parity awareness
- Obstacle score weight thấp

**Phù hợp với báo cáo:** Heuristic này đủ phức tạp và có logic rõ ràng để trình bày trong báo cáo. Các thành phần đều có ý nghĩa chiến thuật cụ thể.

---

**Ngày đánh giá:** 06/01/2026
**File:** GameState.java (lines 121-700+)
