package com.AI_Project.Server;

import com.AI_Project.Server.models.*;

/**
 * Class ví dụ để test MinimaxStatistics
 */
public class MinimaxStatisticsExample {
    
    public static void main(String[] args) {
        System.out.println("=== EXAMPLE: SỬ DỤNG MinimaxStatistics ===\n");
        
        // Ví dụ 1: Tạo statistics tracker cho Alpha-Beta Pruning
        System.out.println("--- Ví dụ 1: Alpha-Beta Pruning ---");
        MinimaxStatistics alphaBetaStats = new MinimaxStatistics(
            MinimaxStatistics.AlgorithmType.ALPHA_BETA_PRUNING, 
            4  // depth
        );
        
        alphaBetaStats.startTimer();
        
        // Giả lập việc đánh giá nodes và cắt nhánh
        for(int i = 0; i < 1500; i++) {
            alphaBetaStats.incrementNodes();
            if(i % 3 == 0) {  // Giả sử cắt 1/3 số nhánh
                alphaBetaStats.incrementPruned();
            }
        }
        
        // Giả sử tính toán mất 50ms
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
        
        alphaBetaStats.stopTimer();
        alphaBetaStats.setBestScore(1250.5);
        
        // In thống kê chi tiết
        alphaBetaStats.printStatistics();
        
        // Hoặc in thống kê ngắn gọn
        alphaBetaStats.printCompactStatistics();
        
        
        // Ví dụ 2: Tạo statistics cho Minimax Standard
        System.out.println("\n--- Ví dụ 2: Minimax Standard ---");
        MinimaxStatistics minimaxStats = new MinimaxStatistics(
            MinimaxStatistics.AlgorithmType.MINIMAX_STANDARD, 
            4
        );
        
        minimaxStats.startTimer();
        
        // Minimax không có pruning nên đánh giá nhiều nodes hơn
        for(int i = 0; i < 5000; i++) {
            minimaxStats.incrementNodes();
            // Không có pruning
        }
        
        try {
            Thread.sleep(150);  // Chậm hơn
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
        
        minimaxStats.stopTimer();
        minimaxStats.setBestScore(1250.5);  // Kết quả giống nhau
        
        minimaxStats.printStatistics();
        
        
        // Ví dụ 3: So sánh hai thuật toán
        System.out.println("\n--- Ví dụ 3: So sánh ---");
        minimaxStats.compareWith(alphaBetaStats);
        
        
        System.out.println("\n=== KẾT THÚC EXAMPLE ===");
    }
}
