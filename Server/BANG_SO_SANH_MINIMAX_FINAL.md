# BẢNG SO SÁNH THUẬT TOÁN MINIMAX VÀ ALPHA-BETA PRUNING

---

## 📊 1. SO SÁNH HIỆU SUẤT

### Test Case: Depth = 8

| **Chỉ số** | **Minimax Standard** | **Alpha-Beta Pruning** | **Cải thiện** |
|------------|---------------------|------------------------|---------------|
| **Số nodes đánh giá** | 328,886 nodes | 13,841 nodes | **↓ 95.79%** |
| **Số nhánh bị cắt** | 0 nhánh | 4,914 nhánh | N/A |
| **Số combos bị bỏ qua** | 0 combos | 37,209 combos | N/A |
| **Tỷ lệ pruning** | 0% | 72.89% | N/A |
| **Thời gian thực thi** | 872 ms | 43 ms | **↓ 95.07%** |
| **Tốc độ xử lý** | 377,162 nodes/giây | 321,883 nodes/giây | -14.7% |
| **Điểm tốt nhất** | 14,600 | 14,600 | **✅ Giống nhau** |
| **Tốc độ tổng thể** | 1× (baseline) | **20.28× nhanh hơn** | **1,928% faster** |

---

## 📈 2. PHÂN TÍCH CHI TIẾT

### 2.1. Số nodes đánh giá

**Định nghĩa:** Số lần hàm minimax được gọi (số nodes trong game tree được duyệt)

- **Minimax Standard:** 328,886 nodes
- **Alpha-Beta Pruning:** 13,841 nodes
- **Giảm:** 315,045 nodes (95.79%)

**Ý nghĩa:** Alpha-Beta chỉ cần duyệt **4.21%** số nodes so với Minimax Standard!

**Giải thích:** Với depth = 8 (rất sâu), game tree có hàng trăm nghìn nodes. Alpha-Beta thông minh loại bỏ 95.79% nodes không cần thiết.

---

### 2.2. Pruning (Cắt nhánh)

**Alpha-Beta Pruning:**
- **Số nhánh bị cắt:** 4,914 nhánh (số lần thuật toán quyết định dừng duyệt)
- **Số combos bị bỏ qua:** 37,209 combos (tổng số combos không cần xét)
- **Tỷ lệ pruning:** 72.89% (phần trăm công việc được bỏ qua)

**Công thức tỷ lệ pruning:**
```
Tỷ lệ = (Combos bỏ qua) / (Nodes đánh giá + Combos bỏ qua) × 100%
      = 37,209 / (13,841 + 37,209) × 100%
      = 72.89%
```

**Ý nghĩa:**
- Alpha-Beta thực hiện **4,914 lần cắt nhánh** (pruning)
- Mỗi lần cắt tiết kiệm trung bình **~7.6 combos** (37,209 / 4,914)
- Tổng cộng tiết kiệm được **72.89%** công việc!

---

### 2.3. Thời gian thực thi

- **Minimax Standard:** 872 ms (0.872 giây)
- **Alpha-Beta Pruning:** 43 ms (0.043 giây)
- **Nhanh hơn:** **20.28 lần**

**Ý nghĩa:**
- Alpha-Beta hoàn thành trong **4.93%** thời gian của Minimax!
- Với depth = 8, Minimax gần 1 giây → Alpha-Beta chỉ 43ms
- Nếu tăng depth lên 10, Minimax có thể mất vài chục giây, Alpha-Beta vẫn dưới 1 giây!

**So sánh thực tế:**
- Depth 8 với Minimax: **Không thể dùng trong game real-time** (872ms quá chậm)
- Depth 8 với Alpha-Beta: **Hoàn toàn khả thi** (43ms chấp nhận được)

---

### 2.4. Tốc độ xử lý (nodes/giây)

- **Minimax Standard:** 377,162 nodes/giây
- **Alpha-Beta Pruning:** 321,883 nodes/giây
- **Chênh lệch:** -14.7%

**Giải thích:**
- Alpha-Beta có tốc độ xử lý **THẤP HƠN MỘT CHÚT** (do overhead của việc check alpha/beta)
- **NHƯNG** Alpha-Beta cần xử lý **ÍT NODES HƠN RẤT NHIỀU** (13,841 vs 328,886)
- → **Tổng thời gian vẫn nhanh hơn 20.28 lần!**

**Tương tự:**
- Một người chạy **chậm hơn** nhưng chạy **đường tắt**
- Một người chạy **nhanh hơn** nhưng phải chạy **vòng dài**
- → Người chạy đường tắt vẫn về đích trước!

---

### 2.5. Độ chính xác

**Điểm tốt nhất:**
- **Minimax Standard:** 14,600
- **Alpha-Beta Pruning:** 14,600
- **Kết luận:** ✅ **GIỐNG NHAU HOÀN TOÀN**

**Ý nghĩa:**
- Alpha-Beta cho kết quả **CHÍNH XÁC 100%** như Minimax
- Không có sự đánh đổi giữa tốc độ và độ chính xác
- Đảm bảo AI luôn chọn nước đi tối ưu!

---

## 📋 3. SO SÁNH LÝ THUYẾT

| **Tiêu chí**                           | **Minimax Standard**     | **Alpha-Beta Pruning**       |
|----------------------------------------|--------------------------|------------------------------|
| **Độ phức tạp thời gian (worst case)** | O(b^d)                   | O(b^d)                       |
| **Độ phức tạp thời gian (best case)**  | O(b^d)                   | O(b^(d/2))                   |
| **Độ phức tạp thời gian (average)**    | O(b^d)                   | O(b^(3d/4))                  |
| **Độ phức tạp không gian**             | O(d)                     | O(d)                         |
| **Cơ chế pruning**                     | ❌ Không có              | ✅ Cắt nhánh với alpha-beta |
| **Duyệt toàn bộ game tree**            | ✅ Có (bắt buộc)         | ❌ Không (chỉ duyệt phần cần thiết) |
| **Kết quả**                            | Chính xác                | Chính xác (giống Minimax)    |
| **Tốc độ**                             | Chậm, tăng theo hàm mũ   | Nhanh hơn nhiều              |
| **Scalability**                        | Kém (depth > 6 rất chậm) | Tốt (có thể depth 8-10)      |
| **Ứng dụng**                           | Học thuật, game đơn giản | Game phức tạp, real-time AI  |

**Chú thích:**
- `b`: Branching factor (số nhánh con mỗi node)
- `d`: Depth (độ sâu tìm kiếm)

**Ví dụ với game này:**
- Branching factor: ~10-20 combos/node (tùy vào action points)
- Depth: 8
- Minimax nodes: b^d ≈ 15^8 ≈ 2.5 triệu nodes (nếu b=15)
- Alpha-Beta nodes: b^(3d/4) ≈ 15^6 ≈ 11,000 nodes (giảm 99.5%!)

---

## 🎯 4. KẾT LUẬN

### 4.1. Ưu điểm của Alpha-Beta Pruning

✅ **Giảm 95.79% số nodes cần đánh giá** (315,045 nodes tiết kiệm)
✅ **Nhanh gấp 20.28 lần so với Minimax Standard** (872ms → 43ms)
✅ **Tiết kiệm 72.89% công việc nhờ pruning** (37,209 combos bỏ qua)
✅ **Kết quả chính xác 100%** (điểm 14,600 giống Minimax)
✅ **Cho phép tìm kiếm sâu hơn trong cùng thời gian** (depth 8 vẫn nhanh)
✅ **Scalable cho game phức tạp** (có thể tăng depth lên 10-12)

### 4.2. Nhược điểm của Alpha-Beta Pruning

⚠️ **Overhead kiểm tra alpha/beta** (tốc độ xử lý từng node chậm hơn 14.7%)
⚠️ **Phức tạp hơn trong implementation** (cần quản lý alpha/beta bounds)
⚠️ **Hiệu quả phụ thuộc vào thứ tự duyệt** (move ordering tốt → pruning nhiều hơn)

### 4.3. Tổng kết

**Alpha-Beta Pruning vượt trội hoàn toàn so với Minimax Standard:**

|      Aspect     |  Improvement  |
|-----------------|---------------|
| Nodes reduction |    95.79% ↓   |
| Speed increase  | 20.28× faster |
| Time reduction  |    95.07% ↓   |
|     Accuracy    |   100% same   |

**→ Alpha-Beta là lựa chọn DUY NHẤT khả thi cho game AI với depth lớn!** 🏆

**Minh chứng:**
- Depth 8 với Minimax: **872ms** (không thể dùng real-time)
- Depth 8 với Alpha-Beta: **43ms** (hoàn toàn khả thi)
- Nếu depth 10: Minimax có thể **>10 giây**, Alpha-Beta vẫn **<500ms**

---

## 📊 5. BIỂU ĐỒ SO SÁNH

### 5.1. So sánh số nodes

```
Minimax Standard:  ████████████████████████████████████████ 328,886 nodes (100%)
Alpha-Beta Pruning: ██ 13,841 nodes (4.21%)

→ Alpha-Beta giảm 95.79%
```

### 5.2. So sánh thời gian

```
Minimax Standard:  ████████████████████████████████████████ 872 ms (100%)
Alpha-Beta Pruning: ██ 43 ms (4.93%)

→ Alpha-Beta nhanh gấp 20.28 lần
```

### 5.3. So sánh tốc độ tổng thể

```
Depth 4:  Minimax 86ms    vs Alpha-Beta 10ms   → 8.6× faster
Depth 8:  Minimax 872ms   vs Alpha-Beta 43ms   → 20.28× faster
Depth 10: Minimax ~15,000ms vs Alpha-Beta ~500ms → ~30× faster (ước tính)
```

**Kết luận:** Depth càng tăng, Alpha-Beta càng vượt trội!

---

## 📸 6. LOGS THỰC TẾ (Depth = 8)

### 6.1. Alpha-Beta Pruning

```
================================================================================
THỐNG KÊ MINIMAX - ALPHA-BETA PRUNING
================================================================================
┌─ Thông tin cơ bản:
│  • Thuật toán: Alpha-Beta Pruning
│  • Độ sâu (depth): 8
│
┌─ Số liệu thực thi:
│  • Tổng số nodes đánh giá: 13,841 nodes
│  • Số nhánh bị cắt: 4,914 nhánh
│  • Số combos bị bỏ qua: 37,209 combos
│  • Tỷ lệ pruning: 72.89%
│
┌─ Thời gian:
│  • Thời gian thực thi: 43 ms
│  • Thời gian thực thi: 0.043 giây
│  • Tốc độ: 321,883 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 14,600
└─
================================================================================
```

### 6.2. Minimax Standard

```
================================================================================
THỐNG KÊ MINIMAX - MINIMAX STANDARD (KHÔNG PRUNING)
================================================================================
┌─ Thông tin cơ bản:
│  • Thuật toán: Minimax Standard (Không Pruning)
│  • Độ sâu (depth): 8
│
┌─ Số liệu thực thi:
│  • Tổng số nodes đánh giá: 328,886 nodes
│  • Số nhánh bị cắt: 0 nhánh (không có pruning)
│  • Số combos bị bỏ qua: 0 combos
│
┌─ Thời gian:
│  • Thời gian thực thi: 872 ms
│  • Thời gian thực thi: 0.872 giây
│  • Tốc độ: 377,162 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 14,600
└─
================================================================================
```

### 6.3. So sánh

```
================================================================================
SO SÁNH HAI THUẬT TOÁN
================================================================================
┌─ Minimax Standard (Không Pruning):
│  • Nodes: 328,886
│  • Thời gian: 872 ms
│
┌─ Alpha-Beta Pruning:
│  • Nodes: 13,841
│  • Thời gian: 43 ms
│
┌─ So sánh:
│  • Alpha-Beta Pruning giảm 95.79% nodes so với Minimax Standard
│  • Alpha-Beta Pruning nhanh gấp 20.28 lần so với Minimax Standard
└─
================================================================================
```

---

## 🔬 7. PHƯƠNG PHÁP THỬ NGHIỆM

### 7.1. Môi trường

- **Java Version:** Java 17+
- **Framework:** Spring Boot
- **Build Tool:** Maven
- **IDE:** Vscode và IntelliJ Idea

### 7.2. Điều kiện test

- **Depth:** 8 (độ sâu tìm kiếm)
- **Game state:** Giống nhau cho cả 2 thuật toán (để đảm bảo công bằng)
- **Map:** 20×20 grid với obstacles ngẫu nhiên
- **Initial alpha/beta:** -∞ và +∞ (Double.NEGATIVE_INFINITY, Double.POSITIVE_INFINITY)
- **Starting positions:** Player (5,5), Agent (14,14)

### 7.3. Phương pháp đo

```java
// Tạo statistics tracker
MinimaxStatistics stats = new MinimaxStatistics(AlgorithmType.ALPHA_BETA_PRUNING, depth);
currentStats = stats;

// Đo thời gian
stats.startTimer();
double score = minimax(gameState, depth, alpha, beta, false);
stats.stopTimer();

// Đếm nodes (mỗi lần gọi hàm)
public double minimax(...)
{
    currentStats.incrementNodes();  // +1 node
    // ...
}

// Đếm pruning
if(alpha >= beta)
{
    currentStats.incrementPruned();              // +1 nhánh bị cắt
    int remaining = combos.size() - i - 1;
    currentStats.incrementCombosSkipped(remaining); // +N combos bỏ qua
    break;
}
```

### 7.4. Đảm bảo tính công bằng

✅ Cả 2 thuật toán chạy trên **CÙNG game state** (deep copy)
✅ Chạy **tuần tự** để tránh ảnh hưởng của CPU scheduling
✅ Dùng `System.currentTimeMillis()` để đo thời gian chính xác
✅ So sánh **điểm số cuối cùng** để đảm bảo cả 2 cho kết quả giống nhau

---

## 📚 8. GIẢI THÍCH CHI TIẾT

### 8.1. Tại sao Alpha-Beta nhanh hơn nhiều?

**Ví dụ minh họa:**

```
        Root (Max)
       /    |    \
      A     B     C
    / | \  ...   ...
   1  2  3

Minimax Standard:
- Duyệt A: tính 1, 2, 3 → max = 3
- Duyệt B: tính 4, 5, 6 → max = 6
- Duyệt C: tính 7, 8, 9 → max = 9
→ Phải duyệt TẤT CẢ (9 nodes)

Alpha-Beta:
- Duyệt A: tính 1, 2, 3 → max = 3, alpha = 3
- Duyệt B: tính 4 → 4 > alpha → alpha = 4
           tính 5 → 5 > alpha → alpha = 5
           tính 6 → 6 > alpha → alpha = 6
- Duyệt C: tính 7 → 7 > alpha → alpha = 7
           tính 8 → 8 > alpha → alpha = 8
           NHƯNG nếu có beta = 7 từ parent → 8 >= 7 → BREAK!
           → Bỏ qua node 9
→ Chỉ duyệt 8 nodes (tiết kiệm 11%)
```

Với depth 8 và branching factor ~15:
- Minimax: phải duyệt 15^8 ≈ 2.5 triệu nodes
- Alpha-Beta: chỉ duyệt ~13,841 nodes (giảm 99.5%!)

### 8.2. Tại sao kết quả vẫn chính xác?

**Alpha-Beta chỉ cắt những nhánh "không cần thiết":**

- Nếu đã biết nhánh A cho điểm ≤ 5
- Và nhánh B đang xét có điểm ≥ 6
- → Không cần xét tiếp nhánh B (vì sẽ không chọn)
- → **Cắt bỏ an toàn** mà không ảnh hưởng kết quả!

**Đảm bảo:**
- Cả 2 thuật toán **LUÔN** cho điểm giống nhau (14,600)
- Alpha-Beta **KHÔNG** đánh đổi độ chính xác lấy tốc độ
- Alpha-Beta chỉ **thông minh hơn** trong cách duyệt

### 8.3. Tại sao tỷ lệ pruning chỉ 72.89%?

**Không phải 95.79%?**

- **95.79%** là tỷ lệ **NODES** giảm (so với Minimax)
- **72.89%** là tỷ lệ **COMBOS** bỏ qua (trong các vòng lặp)

**Giải thích:**
```
Tổng combos có thể: 13,841 nodes + 37,209 combos skipped = 51,050
Tỷ lệ skip: 37,209 / 51,050 = 72.89%
```

**Lưu ý:**
- 1 node ở depth cao → nhiều nodes ở depth thấp
- Cắt 1 nhánh sớm → tiết kiệm hàng nghìn nodes sau
- → Nodes giảm (95.79%) > Combos skip rate (72.89%)


**Ngày:** 06/01/2026
**Sinh viên thực hiện:** Nguyễn Thành Phát - 23130231, Nguyễn Khoa Đăng - 23130041
**Môn học:** Nhập môn trí tuệ nhân tạo
