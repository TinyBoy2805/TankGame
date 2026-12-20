package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Stats.Direction;

import java.util.List;

public class BugReproductionTest {
    public static void main(String[] args) {
        System.out.println("=== BUG REPRODUCTION TEST ===");
        System.out.println("Testing: Agent shoots 2 bullets at distance 1, but only 1 bullet at distance 2-3\n");
        
        Map map = new Map();
        
        // Test Case 1: Distance 1 (Agent next to player)
        System.out.println("▶ TEST CASE 1: Distance = 1");
        Player player1 = new Player(new Position(10, 10));
        Agent agent1 = new Agent(new Position(11, 10));
        agent1.setForth(Direction.WEST); // Face towards player
        
        System.out.println("  Player: (" + player1.getPos().getX() + ", " + player1.getPos().getY() + ")");
        System.out.println("  Agent: (" + agent1.getPos().getX() + ", " + agent1.getPos().getY() + ") facing " + agent1.getForth());
        System.out.println("  Distance: 1");
        System.out.println("  Agent AP: " + agent1.getActionPoints());
        System.out.println("  In fire range? " + agent1.isTargetInFireRange(player1.getPos()));
        
        GameState gameState1 = new GameState(player1, agent1, map, false);
        List<Action> combo1 = agent1.getBestComboBasic(gameState1);
        
        int fireCount1 = countFires(combo1);
        System.out.println("  ✓ Best combo: " + combo1);
        System.out.println("  ✓ FIRE count: " + fireCount1 + "\n");
        
        // Test Case 2: Distance 2
        System.out.println("▶ TEST CASE 2: Distance = 2");
        Player player2 = new Player(new Position(10, 10));
        Agent agent2 = new Agent(new Position(12, 10));
        agent2.setForth(Direction.WEST);
        
        System.out.println("  Player: (" + player2.getPos().getX() + ", " + player2.getPos().getY() + ")");
        System.out.println("  Agent: (" + agent2.getPos().getX() + ", " + agent2.getPos().getY() + ") facing " + agent2.getForth());
        System.out.println("  Distance: 2");
        System.out.println("  Agent AP: " + agent2.getActionPoints());
        System.out.println("  In fire range? " + agent2.isTargetInFireRange(player2.getPos()));
        
        GameState gameState2 = new GameState(player2, agent2, map, false);
        List<Action> combo2 = agent2.getBestComboBasic(gameState2);
        
        int fireCount2 = countFires(combo2);
        System.out.println("  ✓ Best combo: " + combo2);
        System.out.println("  ✓ FIRE count: " + fireCount2 + "\n");
        
        // Test Case 3: Distance 3
        System.out.println("▶ TEST CASE 3: Distance = 3");
        Player player3 = new Player(new Position(10, 10));
        Agent agent3 = new Agent(new Position(13, 10));
        agent3.setForth(Direction.WEST);
        
        System.out.println("  Player: (" + player3.getPos().getX() + ", " + player3.getPos().getY() + ")");
        System.out.println("  Agent: (" + agent3.getPos().getX() + ", " + agent3.getPos().getY() + ") facing " + agent3.getForth());
        System.out.println("  Distance: 3");
        System.out.println("  Agent AP: " + agent3.getActionPoints());
        System.out.println("  In fire range? " + agent3.isTargetInFireRange(player3.getPos()));
        
        GameState gameState3 = new GameState(player3, agent3, map, false);
        List<Action> combo3 = agent3.getBestComboBasic(gameState3);
        
        int fireCount3 = countFires(combo3);
        System.out.println("  ✓ Best combo: " + combo3);
        System.out.println("  ✓ FIRE count: " + fireCount3 + "\n");
        
        // Results summary
        System.out.println("=== RESULTS SUMMARY ===");
        System.out.println("Distance 1: " + fireCount1 + " FIRE actions");
        System.out.println("Distance 2: " + fireCount2 + " FIRE actions");
        System.out.println("Distance 3: " + fireCount3 + " FIRE actions");
        System.out.println();
        
        if (fireCount1 == 2 && fireCount2 < 2) {
            System.out.println("❌ BUG CONFIRMED: Agent shoots 2 bullets at distance 1, but only " + fireCount2 + " at distance 2");
        } else if (fireCount1 == 2 && fireCount3 < 2) {
            System.out.println("❌ BUG CONFIRMED: Agent shoots 2 bullets at distance 1, but only " + fireCount3 + " at distance 3");
        } else if (fireCount1 == 2 && fireCount2 == 2 && fireCount3 == 2) {
            System.out.println("✅ NO BUG: Agent shoots 2 bullets at all distances");
        } else {
            System.out.println("⚠️  UNEXPECTED: Fire counts are " + fireCount1 + ", " + fireCount2 + ", " + fireCount3);
        }
    }
    
    private static int countFires(List<Action> combo) {
        if (combo == null) return 0;
        int count = 0;
        for (Action action : combo) {
            if (action == Action.FIRE) count++;
        }
        return count;
    }
}
