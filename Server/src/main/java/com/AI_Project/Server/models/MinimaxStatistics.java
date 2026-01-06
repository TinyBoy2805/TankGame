package com.AI_Project.Server.models;

import java.text.DecimalFormat;

import lombok.Getter;
import lombok.Setter;

/**
 * INFO: Class chịu trách nhiệm theo dõi và in ra thống kê khi chạy Minimax hoặc Alpha-Beta Pruning
 */
@Getter
@Setter
public class MinimaxStatistics
{

    public enum AlgorithmType
    {
        MINIMAX_STANDARD("Minimax Standard (Không Pruning)"),
        ALPHA_BETA_PRUNING("Alpha-Beta Pruning");

        private final String displayName;

        AlgorithmType(String displayName)
        {
            this.displayName = displayName;
        }

        public String getDisplayName()
        {
            return displayName;
        }
    }

    private AlgorithmType algorithmType;
    private long nodesEvaluated;
    private long branchesPruned;      // Số lần break (số nhánh thực sự bị cắt)
    private long combosSkipped;       // Tổng số combos bị bỏ qua
    private long startTime;
    private long endTime;
    private int depth;
    private double bestScore;

    /**
     * Constructor
     * @param type Loại thuật toán đang sử dụng
     * @param depth Độ sâu tìm kiếm
     */
    public MinimaxStatistics(AlgorithmType type, int depth)
    {
        this.algorithmType = type;
        this.depth = depth;
        this.nodesEvaluated = 0;
        this.branchesPruned = 0;
        this.combosSkipped = 0;
        this.bestScore = 0;
    }


    public void startTimer()
    {
        this.startTime = System.currentTimeMillis();
    }

    public void stopTimer()
    {
        this.endTime = System.currentTimeMillis();
    }


    public void incrementNodes()
    {
        this.nodesEvaluated++;
    }

    public void incrementPruned()
    {
        this.branchesPruned++;
    }

    public void incrementCombosSkipped(int count)
    {
        this.combosSkipped += count;
    }


    public void setBestScore(double score)
    {
        this.bestScore = score;
    }


    public long getExecutionTime()
    {
        return endTime - startTime;
    }


    public double getExecutionTimeInSeconds()
    {
        return (endTime - startTime) / 1000.0;
    }


    public void printStatistics()
    {
        System.out.println("\n" + "=".repeat(80));
        System.out.println("THỐNG KÊ MINIMAX - " + algorithmType.getDisplayName().toUpperCase());
        System.out.println("=".repeat(80));

        DecimalFormat df = new DecimalFormat("#,###");
        DecimalFormat dfTime = new DecimalFormat("#,###.###");
        DecimalFormat dfScore = new DecimalFormat("#,###.##");

        System.out.println("┌─ Thông tin cơ bản:");
        System.out.println("│  • Thuật toán: " + algorithmType.getDisplayName());
        System.out.println("│  • Độ sâu (depth): " + depth);
        System.out.println("│");

        System.out.println("┌─ Số liệu thực thi:");
        System.out.println("│  • Tổng số nodes đánh giá: " + df.format(nodesEvaluated) + " nodes");

        if (algorithmType == AlgorithmType.ALPHA_BETA_PRUNING)
        {
            System.out.println("│  • Số nhánh bị cắt: " + df.format(branchesPruned) + " nhánh");
            System.out.println("│  • Số combos bị bỏ qua: " + df.format(combosSkipped) + " combos");

            if (nodesEvaluated > 0 && combosSkipped > 0)
            {
                double prunePercent = (combosSkipped * 100.0) / (nodesEvaluated + combosSkipped);
                System.out.println("│  • Tỷ lệ pruning: " + dfScore.format(prunePercent) + "%");
            }
        } else
        {
            System.out.println("│  • Số nhánh bị cắt: 0 nhánh (không có pruning)");
            System.out.println("│  • Số combos bị bỏ qua: 0 combos");
        }

        System.out.println("│");

        System.out.println("┌─ Thời gian:");
        System.out.println("│  • Thời gian thực thi: " + getExecutionTime() + " ms");
        System.out.println("│  • Thời gian thực thi: " + dfTime.format(getExecutionTimeInSeconds()) + " giây");

        if (nodesEvaluated > 0 && getExecutionTime() > 0)
        {
            double nodesPerSecond = (nodesEvaluated * 1000.0) / getExecutionTime();
            System.out.println("│  • Tốc độ: " + df.format((long)nodesPerSecond) + " nodes/giây");
        }

        System.out.println("│");

        System.out.println("┌─ Kết quả:");
        System.out.println("│  • Điểm tốt nhất: " + dfScore.format(bestScore));

        System.out.println("└─");
        System.out.println("=".repeat(80) + "\n");
    }

    /**
     * In ra thống kê dạng compact (ngắn gọn)
     */
    public void printCompactStatistics()
    {
        DecimalFormat df = new DecimalFormat("#,###");
        DecimalFormat dfTime = new DecimalFormat("#,###.###");

        System.out.println("\n[" + algorithmType.getDisplayName() + "] " +
                          "Nodes: " + df.format(nodesEvaluated) +
                          " | Pruned: " + df.format(branchesPruned) +
                          " | Time: " + dfTime.format(getExecutionTimeInSeconds()) + "s" +
                          " | Score: " + bestScore + "\n");
    }

    /**
     * So sánh với thống kê khác
     */
    public void compareWith(MinimaxStatistics other)
    {
        System.out.println("\n" + "=".repeat(80));
        System.out.println("SO SÁNH HAI THUẬT TOÁN");
        System.out.println("=".repeat(80));

        DecimalFormat df = new DecimalFormat("#,###");
        DecimalFormat dfPercent = new DecimalFormat("#,###.##");

        System.out.println("┌─ " + this.algorithmType.getDisplayName() + ":");
        System.out.println("│  • Nodes: " + df.format(this.nodesEvaluated));
        System.out.println("│  • Thời gian: " + this.getExecutionTime() + " ms");
        System.out.println("│");

        System.out.println("┌─ " + other.algorithmType.getDisplayName() + ":");
        System.out.println("│  • Nodes: " + df.format(other.nodesEvaluated));
        System.out.println("│  • Thời gian: " + other.getExecutionTime() + " ms");
        System.out.println("│");

        System.out.println("┌─ So sánh:");

        if (this.nodesEvaluated > 0 && other.nodesEvaluated > 0)
        {
            double nodeRatio = (double) this.nodesEvaluated / other.nodesEvaluated;
            double nodeReduction = ((this.nodesEvaluated - other.nodesEvaluated) * 100.0) / this.nodesEvaluated;

            System.out.println("│  • " + other.algorithmType.getDisplayName() + " giảm " +
                             dfPercent.format(Math.abs(nodeReduction)) + "% nodes so với " +
                             this.algorithmType.getDisplayName());
        }

        if (this.getExecutionTime() > 0 && other.getExecutionTime() > 0)
        {
            double timeRatio = (double) this.getExecutionTime() / other.getExecutionTime();
            System.out.println("│  • " + other.algorithmType.getDisplayName() + " nhanh gấp " +
                             dfPercent.format(timeRatio) + " lần so với " +
                             this.algorithmType.getDisplayName());
        }

        System.out.println("└─");
        System.out.println("=".repeat(80) + "\n");
    }

    public void reset()
    {
        this.nodesEvaluated = 0;
        this.branchesPruned = 0;
        this.combosSkipped = 0;
        this.startTime = 0;
        this.endTime = 0;
        this.bestScore = 0;
    }
}
