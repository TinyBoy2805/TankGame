package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Stats.Direction;

import java.util.List;

public class FinalBugTest {
    public static void main(String[] args) {
        System.out.println("=== FINAL BUG REPRODUCTION TEST ===");
        System.out.println("Testing with CLEAR line of sight\n");
        
        Map map = new Map();
        
        // Test Case 1: Distance 1
        System.out.println("▶ TEST CASE 1: Distance = 1 (clear line of sight)");
        Player player1 = new Player(new Position(10, 5));
        Agent agent1 = new Agent(new Position(11, 5));
        agent1.setForth(Direction.WEST);
        
        System.out.println("  Setup: Player(10,5), Agent(11,5) facing WEST");
        System.out.println("  Agent AP: " + agent1.getActionPoints());
        System.out.println("  In range? " + agent1.isTargetInFireRange(player1.getPos()));
        
        GameState gs1 = new GameState(player1, agent1, map, false);
        List<Action> combo1 = agent1.getBestComboBasic(gs1);
        
        int fire1 = countFires(combo1);
        System.out.println("  Result: " + combo1);
        System.out.println("  FIRE count: " + fire1 + "\n");
        
        // Test Case 2: Distance 2
        System.out.println("▶ TEST CASE 2: Distance = 2 (clear line of sight)");
        Player player2 = new Player(new Position(10, 5));
        Agent agent2 = new Agent(new Position(12, 5));
        agent2.setForth(Direction.WEST);
        
        System.out.println("  Setup: Player(10,5), Agent(12,5) facing WEST");
        System.out.println("  Agent AP: " + agent2.getActionPoints());
        System.out.println("  In range? " + agent2.isTargetInFireRange(player2.getPos()));
        
        GameState gs2 = new GameState(player2, agent2, map, false);
        List<Action> combo2 = agent2.getBestComboBasic(gs2);
        
        int fire2 = countFires(combo2);
        System.out.println("  Result: " + combo2);
        System.out.println("  FIRE count: " + fire2 + "\n");
        
        // Test Case 3: Distance 3
        System.out.println("▶ TEST CASE 3: Distance = 3 (clear line of sight)");
        Player player3 = new Player(new Position(10, 5));
        Agent agent3 = new Agent(new Position(13, 5));
        agent3.setForth(Direction.WEST);
        
        System.out.println("  Setup: Player(10,5), Agent(13,5) facing WEST");
        System.out.println("  Agent AP: " + agent3.getActionPoints());
        System.out.println("  In range? " + agent3.isTargetInFireRange(player3.getPos()));
        
        GameState gs3 = new GameState(player3, agent3, map, false);
        List<Action> combo3 = agent3.getBestComboBasic(gs3);
        
        int fire3 = countFires(combo3);
        System.out.println("  Result: " + combo3);
        System.out.println("  FIRE count: " + fire3 + "\n");
        
        // Summary
        System.out.println("=== SUMMARY ===");
        System.out.println("Distance 1: " + fire1 + " FIRE actions");
        System.out.println("Distance 2: " + fire2 + " FIRE actions");
        System.out.println("Distance 3: " + fire3 + " FIRE actions");
        System.out.println();
        
        if (fire1 == 2 && fire2 < 2) {
            System.out.println("❌ BUG CONFIRMED at distance 2!");
        } else if (fire1 == 2 && fire3 < 2) {
            System.out.println("❌ BUG CONFIRMED at distance 3!");
        } else if (fire1 == 2 && fire2 == 2 && fire3 == 2) {
            System.out.println("✅ NO BUG - Consistent firing behavior");
        } else {
            System.out.println("⚠️ UNEXPECTED: " + fire1 + ", " + fire2 + ", " + fire3);
        }
    }
    
    private static int countFires(List<Action> combo) {
        if (combo == null) return 0;
        int count = 0;
        for (Action a : combo) {
            if (a == Action.FIRE) count++;
        }
        return count;
    }
}
