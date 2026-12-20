# BÁO CÁO SO SÁNH THUẬT TOÁN MINIMAX VÀ ALPHA-BETA PRUNING

## 1. Giới thiệu

Báo cáo này trình bày kết quả so sánh hiệu suất giữa thuật toán Minimax cơ bản và Alpha-Beta Pruning trong một game đấu theo lượt. Cả hai thuật toán được chạy trong cùng điều kiện để đảm bảo tính công bằng khi so sánh.

**Điều kiện thí nghiệm:**
- Độ sâu tìm kiếm (depth): 8
- Map: 20x20 với các vật cản ngẫu nhiên
- Vị trí bắt đầu: Player (5,5), Agent (14,14)
- Cả hai thuật toán chạy trên cùng một trạng thái game ban đầu

---

## 2. Kết quả thí nghiệm

### 2.1. Bảng so sánh tổng quan

| Chỉ số | Minimax Standard | Alpha-Beta Pruning | Cải thiện |
|--------|-----------------|-------------------|-----------|
| Số nodes đánh giá | 328,886 nodes | 13,841 nodes | Giảm 95.79% |
| Số nhánh bị cắt | 0 | 4,914 | N/A |
| Số combos bỏ qua | 0 | 37,209 | N/A |
| Tỷ lệ pruning | 0% | 72.89% | N/A |
| Thời gian thực thi | 872 ms | 43 ms | Giảm 95.07% |
| Tốc độ xử lý | 377,162 nodes/giây | 321,883 nodes/giây | Chậm hơn 14.7% |
| Điểm tốt nhất | 14,600 | 14,600 | Giống nhau |

### 2.2. Nhận xét

Từ kết quả trên có thể thấy:

**Alpha-Beta Pruning nhanh hơn Minimax Standard 20.28 lần** (872ms xuống còn 43ms). Đây là cải thiện rất lớn, từ gần 1 giây xuống còn chưa đến 0.05 giây.

**Giảm 95.79% số nodes cần duyệt**, chỉ phải duyệt 13,841 nodes thay vì 328,886 nodes. Điều này cho thấy Alpha-Beta đã loại bỏ được hầu hết các nhánh không cần thiết.

**Tỷ lệ pruning đạt 72.89%**, có nghĩa là gần 3/4 công việc đã được bỏ qua nhờ cơ chế cắt nhánh. Cụ thể thuật toán đã thực hiện 4,914 lần cắt nhánh, tổng cộng bỏ qua 37,209 combos không cần tính toán.

**Kết quả hoàn toàn giống nhau** (cùng cho điểm 14,600), chứng tỏ Alpha-Beta không làm giảm độ chính xác mà chỉ tối ưu tốc độ.

**Tốc độ xử lý mỗi node của Alpha-Beta chậm hơn một chút** (321,883 vs 377,162 nodes/giây, chênh lệch 14.7%) do phải kiểm tra điều kiện alpha-beta. Tuy nhiên vì số nodes cần xử lý giảm mạnh nên tổng thời gian vẫn nhanh hơn rất nhiều.

---

## 3. Phân tích chi tiết

### 3.1. Số nodes đánh giá

Số nodes đánh giá là số lần hàm minimax được gọi, tương đương với số nodes trong game tree được duyệt qua.

- Minimax Standard phải duyệt hết toàn bộ 328,886 nodes
- Alpha-Beta Pruning chỉ cần duyệt 13,841 nodes (4.21% so với Minimax)
- Tiết kiệm được 315,045 nodes

Ở depth 8, game tree có thể có hàng trăm nghìn hoặc cả triệu nodes tùy vào branching factor. Với branching factor trung bình khoảng 15, số nodes lý thuyết có thể lên tới 15^8 ≈ 2.5 triệu nodes. Minimax phải duyệt toàn bộ trong khi Alpha-Beta chỉ cần duyệt một phần rất nhỏ.

### 3.2. Cơ chế cắt nhánh (Pruning)

Alpha-Beta sử dụng hai giá trị alpha và beta để theo dõi khoảng giá trị tốt nhất hiện tại:
- **Alpha**: Giá trị tốt nhất mà Max player có thể đảm bảo được
- **Beta**: Giá trị tốt nhất mà Min player có thể đảm bảo được

Khi `alpha >= beta`, có nghĩa là nhánh hiện tại không thể cho ra kết quả tốt hơn những gì đã tìm được, do đó có thể dừng duyệt ngay.

**Trong thí nghiệm:**
- Có 4,914 lần thực hiện cắt nhánh (break khi alpha >= beta)
- Mỗi lần cắt trung bình bỏ qua khoảng 7.6 combos (37,209 / 4,914)
- Tổng cộng 37,209 combos không cần xét

**Tỷ lệ pruning:**
```
Tổng combos có thể: 13,841 (đã xét) + 37,209 (bỏ qua) = 51,050
Tỷ lệ pruning: 37,209 / 51,050 = 72.89%
```

Đây là tỷ lệ khá cao, chứng tỏ thuật toán hoạt động hiệu quả.

### 3.3. Thời gian thực thi

Minimax Standard mất 872ms trong khi Alpha-Beta chỉ mất 43ms. Với depth 8 thì Minimax đã khá chậm (gần 1 giây), không phù hợp cho game cần phản hồi nhanh. 

Nếu tăng depth lên 10 hoặc 12, Minimax có thể mất hàng chục giây thậm chí vài phút, trong khi Alpha-Beta vẫn giữ được thời gian ở mức chấp nhận được (dưới 1 giây).

### 3.4. Độ chính xác

Cả hai thuật toán đều trả về điểm 14,600. Điều này xác nhận rằng Alpha-Beta không làm mất đi tính chính xác. 

Lý do là Alpha-Beta chỉ loại bỏ những nhánh **chắc chắn** không dẫn đến kết quả tốt hơn, chứ không phải ước lượng hay bỏ qua ngẫu nhiên. Do đó kết quả cuối cùng vẫn giống Minimax Standard.

---

## 4. So sánh về mặt lý thuyết

| Tiêu chí | Minimax Standard | Alpha-Beta Pruning |
|----------|-----------------|-------------------|
| Độ phức tạp worst-case | O(b^d) | O(b^d) |
| Độ phức tạp best-case | O(b^d) | O(b^(d/2)) |
| Độ phức tạp trung bình | O(b^d) | O(b^(3d/4)) |
| Độ phức tạp không gian | O(d) | O(d) |
| Duyệt toàn bộ cây | Có | Không |
| Kết quả | Chính xác | Chính xác |

Với b là branching factor và d là depth, ta thấy:
- Worst-case của Alpha-Beta vẫn là O(b^d) như Minimax (khi không cắt được nhánh nào)
- Best-case của Alpha-Beta là O(b^(d/2)), cải thiện đáng kể so với O(b^d)
- Trung bình Alpha-Beta đạt O(b^(3d/4)), vẫn tốt hơn nhiều so với O(b^d)

Độ phức tạp không gian của cả hai đều là O(d) vì chỉ cần lưu trữ đường đi từ root đến node hiện tại.

---

## 5. Logs thực tế từ chương trình

### Alpha-Beta Pruning:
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
│  • Tốc độ: 321,883 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 14,600
└─
================================================================================
```

### Minimax Standard:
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
│  • Tốc độ: 377,162 nodes/giây
│
┌─ Kết quả:
│  • Điểm tốt nhất: 14,600
└─
================================================================================
```

### So sánh:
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

## 6. Cách đo đạc và thu thập số liệu

Để đảm bảo kết quả chính xác, em đã implement một class `MinimaxStatistics` để theo dõi các chỉ số:

```java
// Khởi tạo
MinimaxStatistics stats = new MinimaxStatistics(AlgorithmType.ALPHA_BETA_PRUNING, depth);
currentStats = stats;

// Đo thời gian
stats.startTimer();
double score = minimax(gameState, depth, alpha, beta, false);
stats.stopTimer();

// Đếm nodes (gọi mỗi khi vào hàm minimax)
public double minimax(...) {
    currentStats.incrementNodes();
    // ...
}

// Đếm pruning (khi alpha >= beta)
if(alpha >= beta) {
    currentStats.incrementPruned();
    int remaining = combos.size() - i - 1;
    currentStats.incrementCombosSkipped(remaining);
    break;
}
```

**Đảm bảo công bằng:**
- Cả hai thuật toán chạy trên cùng game state (dùng deep copy)
- Chạy tuần tự để tránh ảnh hưởng CPU
- Dùng `System.currentTimeMillis()` để đo thời gian
- So sánh điểm số cuối cùng để xác nhận kết quả giống nhau

---

## 7. Ưu nhược điểm

### Ưu điểm của Alpha-Beta:
- Giảm 95.79% nodes cần đánh giá
- Nhanh hơn 20.28 lần
- Kết quả vẫn chính xác 100%
- Cho phép tìm kiếm sâu hơn trong cùng thời gian
- Phù hợp cho game cần phản hồi nhanh

### Nhược điểm của Alpha-Beta:
- Mỗi node xử lý chậm hơn một chút (do phải check alpha-beta)
- Code phức tạp hơn
- Hiệu quả phụ thuộc vào thứ tự duyệt (move ordering tốt thì pruning nhiều hơn)

---

## 8. Kết luận

Qua thí nghiệm trên có thể thấy Alpha-Beta Pruning vượt trội hơn hẳn Minimax Standard về mặt hiệu suất. Với cùng một game state, Alpha-Beta nhanh hơn hơn 20 lần trong khi vẫn cho ra kết quả chính xác.

Ở depth 8, Minimax mất 872ms - khá chậm cho một game cần phản hồi nhanh. Trong khi đó Alpha-Beta chỉ mất 43ms, hoàn toàn chấp nhận được. Nếu muốn tăng độ khó (tăng depth), Alpha-Beta vẫn duy trì được hiệu suất tốt trong khi Minimax có thể trở nên quá chậm.

Do đó, đối với các ứng dụng game AI thực tế, Alpha-Beta Pruning là lựa chọn tốt hơn nhiều so với Minimax Standard.

---

**Môn học:** Nhập môn trí tuệ nhân tạo  
**Sinh viên thực hiện:** Nguyễn Thành Phát - 23130231, Nguyễn Khoa Đăng - 23130041  
**Ngày:** 06/01/2026
