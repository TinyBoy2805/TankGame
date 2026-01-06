# BẢNG SO SÁNH THUẬT TOÁN MINIMAX VÀ ALPHA-BETA PRUNING

## 📊 1. SO SÁNH HIỆU SUẤT

### Test Case: Depth = 4

| **Chỉ số** | **Minimax Standard** | **Alpha-Beta Pruning** | **Cải thiện** |
|------------|---------------------|------------------------|---------------|
| **Số nodes đánh giá** | 23,167 nodes | 1,050 nodes | **↓ 95.47%** |
| **Số nhánh bị cắt** | 0 nhánh | 75 nhánh | N/A |
| **Số combos bị bỏ qua** | 0 combos | 33,235 combos | N/A |
| **Tỷ lệ pruning** | 0% | 96.94% | N/A |
| **Thời gian thực thi** | 86 ms | 10 ms | **↓ 88.37%** |
| **Tốc độ xử lý** | 269,383 nodes/giây | 105,000 nodes/giây | -61% |
| **Điểm tốt nhất** | 4,850 | 4,850 | **✅ Giống nhau** |
| **Tốc độ tổng thể** | 1× (baseline) | **8.6× nhanh hơn** | **760% faster** |

---

## 📈 2. PHÂN TÍCH CHI TIẾT

### 2.1. Số nodes đánh giá

**Định nghĩa:** Số lần hàm minimax được gọi (số nodes trong game tree được duyệt)

- **Minimax Standard:** 23,167 nodes
- **Alpha-Beta Pruning:** 1,050 nodes
- **Giảm:** 22,117 nodes (95.47%)

**Ý nghĩa:** Alpha-Beta chỉ cần duyệt **4.53%** số nodes so với Minimax Standard!

---

### 2.2. Pruning (Cắt nhánh)

**Alpha-Beta Pruning:**
- **Số nhánh bị cắt:** 75 nhánh (số lần thuật toán quyết định dừng duyệt)
- **Số combos bị bỏ qua:** 33,235 combos (tổng số combos không cần xét)
- **Tỷ lệ pruning:** 96.94% (phần trăm công việc được bỏ qua)

**Công thức tỷ lệ pruning:**
```
Tỷ lệ = (Combos bỏ qua) / (Nodes đánh giá + Combos bỏ qua) × 100%
      = 33,235 / (1,050 + 33,235) × 100%
      = 96.94%
```

**Ý nghĩa:** Alpha-Beta tiết kiệm được **96.94%** công việc nhờ cơ chế pruning!

---

### 2.3. Thời gian thực thi

- **Minimax Standard:** 86 ms
- **Alpha-Beta Pruning:** 10 ms
- **Nhanh hơn:** 8.6 lần

**Ý nghĩa:** Alpha-Beta hoàn thành trong **11.63%** thời gian của Minimax!

---

### 2.4. Tốc độ xử lý (nodes/giây)

- **Minimax Standard:** 269,383 nodes/giây
- **Alpha-Beta Pruning:** 105,000 nodes/giây

**Giải thích:**
- Alpha-Beta có tốc độ xử lý **THẤP HƠN** (do overhead của việc check alpha/beta)
- **NHƯNG** Alpha-Beta cần xử lý **ÍT NODES HƠN RẤT NHIỀU**
- → **Tổng thời gian vẫn nhanh hơn 8.6 lần!**

---

### 2.5. Độ chính xác

**Điểm tốt nhất:**
- **Minimax Standard:** 4,850
- **Alpha-Beta Pruning:** 4,850
- **Kết luận:** ✅ **GIỐNG NHAU HOÀN TOÀN**

**Ý nghĩa:** Alpha-Beta cho kết quả **CHÍNH XÁC** như Minimax, đảm bảo tính đúng đắn!

---

## 📋 3. SO SÁNH LÝ THUYẾT

| **Tiêu chí** | **Minimax Standard** | **Alpha-Beta Pruning** |
|--------------|---------------------|------------------------|
| **Độ phức tạp thời gian (worst case)** | O(b^d) | O(b^d) |
| **Độ phức tạp thời gian (best case)** | O(b^d) | O(b^(d/2)) |
| **Độ phức tạp thời gian (average)** | O(b^d) | O(b^(3d/4)) |
| **Độ phức tạp không gian** | O(d) | O(d) |
| **Cơ chế pruning** | ❌ Không có | ✅ Cắt nhánh với alpha-beta |
| **Duyệt toàn bộ game tree** | ✅ Có | ❌ Không (chỉ duyệt phần cần thiết) |
| **Kết quả** | Chính xác | Chính xác (giống Minimax) |
| **Tốc độ** | Chậm | Nhanh hơn nhiều |
| **Ứng dụng** | Học thuật, game đơn giản | Game phức tạp, real-time AI |

**Chú thích:**
- `b`: Branching factor (số nhánh con mỗi node)
- `d`: Depth (độ sâu tìm kiếm)

---

## 🎯 4. KẾT LUẬN

### 4.1. Ưu điểm của Alpha-Beta Pruning

✅ **Giảm 95.47% số nodes cần đánh giá**
✅ **Nhanh gấp 8.6 lần so với Minimax Standard**
✅ **Tiết kiệm 96.94% công việc nhờ pruning**
✅ **Kết quả chính xác 100% (giống Minimax)**
✅ **Cho phép tìm kiếm sâu hơn trong cùng thời gian**

### 4.2. Nhược điểm của Alpha-Beta Pruning

⚠️ **Overhead của việc kiểm tra alpha/beta** (tốc độ xử lý từng node chậm hơn 2.5×)
⚠️ **Phức tạp hơn trong implementation**
⚠️ **Hiệu quả phụ thuộc vào thứ tự duyệt** (move ordering)

### 4.3. Tổng kết

**Alpha-Beta Pruning vượt trội hoàn toàn so với Minimax Standard:**
- Giảm 95.47% nodes
- Nhanh gấp 8.6 lần
- Kết quả chính xác

**→ Alpha-Beta là lựa chọn TỐI ƯU cho game AI!** 🏆

---

## 📸 5. LOGS THỰC TẾ

### 5.1. Alpha-Beta Pruning

```
================================================================================
THỐNG KÊ MINIMAX - ALPHA-BETA PRUNING
================================================================================
┌─ Thông tin cơ bản:
│  • Thuật toán: Alpha-Beta Pruning
│  • Độ sâu (depth): 4
│
┌─ Số liệu thực thi:
│  • Tổng số nodes đánh giá: 1,050 nodes
│  • Số nhánh bị cắt: 75 nhánh
│  • Số combos bị bỏ qua: 33,235 combos
│  • Tỷ lệ pruning: 96.94%
│
┌─ Thời gian:
│  • Thời gian thực thi: 10 ms
│  • Thời gian thực thi: 0.01 giây
│  • Tốc độ: 105,000 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 4,850
└─
================================================================================
```

### 5.2. Minimax Standard

```
================================================================================
THỐNG KÊ MINIMAX - MINIMAX STANDARD (KHÔNG PRUNING)
================================================================================
┌─ Thông tin cơ bản:
│  • Thuật toán: Minimax Standard (Không Pruning)
│  • Độ sâu (depth): 4
│
┌─ Số liệu thực thi:
│  • Tổng số nodes đánh giá: 23,167 nodes
│  • Số nhánh bị cắt: 0 nhánh (không có pruning)
│  • Số combos bị bỏ qua: 0 combos
│
┌─ Thời gian:
│  • Thời gian thực thi: 86 ms
│  • Thời gian thực thi: 0.086 giây
│  • Tốc độ: 269,383 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 4,850
└─
================================================================================
```

### 5.3. So sánh

```
================================================================================
SO SÁNH HAI THUẬT TOÁN
================================================================================
┌─ Minimax Standard (Không Pruning):
│  • Nodes: 23,167
│  • Thời gian: 86 ms
│
┌─ Alpha-Beta Pruning:
│  • Nodes: 1,050
│  • Thời gian: 10 ms
│
┌─ So sánh:
│  • Alpha-Beta Pruning giảm 95.47% nodes so với Minimax Standard (Không Pruning)
│  • Alpha-Beta Pruning nhanh gấp 8.6 lần so với Minimax Standard (Không Pruning)
└─
================================================================================
```

---

## 🔬 6. PHƯƠNG PHÁP THỬ NGHIỆM

### 6.1. Môi trường

- **Hardware:** [Điền cấu hình máy của bạn]
- **OS:** Windows 11
- **Java Version:** Java 17
- **Framework:** Spring Boot
- **Memory:** 8GB RAM (hoặc theo máy bạn)

### 6.2. Điều kiện test

- **Depth:** 4
- **Game state:** Giống nhau cho cả 2 thuật toán
- **Map:** 20×20 grid với obstacles
- **Initial alpha/beta:** -∞ và +∞

### 6.3. Phương pháp đo

```java
// Đo thời gian
stats.startTimer();
double score = minimax(gameState, depth, alpha, beta, false);
stats.stopTimer();

// Đếm nodes
public double minimax(...) {
    stats.incrementNodes();  // Mỗi lần gọi hàm
    // ...
}

// Đếm pruning
if(alpha >= beta) {
    stats.incrementPruned();         // +1 nhánh
    stats.incrementCombosSkipped(n); // +n combos
    break;
}
```

---

## 📚 7. TÀI LIỆU THAM KHẢO

1. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson.
2. Alpha-Beta Pruning - Wikipedia: https://en.wikipedia.org/wiki/Alpha%E2%80%93beta_pruning
3. Minimax Algorithm - GeeksforGeeks: https://www.geeksforgeeks.org/minimax-algorithm-in-game-theory/

---

**Ngày:** 06/01/2026  
**Sinh viên thực hiện:** [Tên bạn]  
**Lớp:** [Lớp của bạn]  
**MSSV:** [MSSV của bạn]
