package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;

import java.util.List;

public class AgentDistanceTest {
    public static void main(String[] args) {
        System.out.println("=== AGENT DISTANCE CHASE TEST ===");
        System.out.println("Testing if Agent actively chases player when far away\n");
        
        // Create map
        Map map = new Map();
        
        // Setup: Agent at (12, 10), Player at (5, 10)
        // Distance = 7 (FAR), ON SAME ROW, no obstacles
        Player player = new Player(new Position(5, 10));
        Agent agent = new Agent(new Position(12, 10));
        
        System.out.println("Initial Setup:");
        System.out.println("  Player Position: (" + player.getPos().getX() + ", " + player.getPos().getY() + ")");
        System.out.println("  Agent Position: (" + agent.getPos().getX() + ", " + agent.getPos().getY() + ")");
        System.out.println("  Agent Direction: " + agent.getForth());
        System.out.println("  Distance: " + Math.abs(agent.getPos().getX() - player.getPos().getX()));
        System.out.println("  Is on same row? " + (agent.getPos().getY() == player.getPos().getY()));
        System.out.println("  Is player in fire range? " + agent.isTargetInFireRange(player.getPos()));
        System.out.println();
        
        // Create GameState
        GameState gameState = new GameState(player, agent, map, false);
        
        // Get best combo
        System.out.println("Calling getBestComboBasic...\n");
        List<Action> bestCombo = agent.getBestComboBasic(gameState);
        
        System.out.println("\n=== RESULT ===");
        System.out.println("Best Combo: " + bestCombo);
        
        // Check if combo contains MOVE toward player
        boolean containsMove = bestCombo != null && (
            bestCombo.contains(Action.MOVE_UP) ||
            bestCombo.contains(Action.MOVE_DOWN) ||
            bestCombo.contains(Action.MOVE_LEFT) ||
            bestCombo.contains(Action.MOVE_RIGHT)
        );
        boolean containsFire = bestCombo != null && bestCombo.contains(Action.FIRE);
        
        // Count number of moves
        int moveCount = 0;
        if (bestCombo != null) {
            for (Action action : bestCombo) {
                if (action == Action.MOVE_UP || action == Action.MOVE_DOWN || 
                    action == Action.MOVE_LEFT || action == Action.MOVE_RIGHT) {
                    moveCount++;
                }
            }
        }
        
        System.out.println("Contains MOVE? " + containsMove);
        System.out.println("Number of moves: " + moveCount);
        System.out.println("Contains FIRE? " + containsFire);
        
        if (containsMove && moveCount >= 2) {
            System.out.println("\n✅ SUCCESS: Agent actively chases player with multiple moves!");
        } else if (containsMove && moveCount == 1) {
            System.out.println("\n⚠️  WARNING: Agent moves but not aggressively enough (only 1 move)");
        } else if (!containsMove) {
            System.out.println("\n❌ FAILURE: Agent does NOT chase player when far away!");
        }
        
        if (containsFire) {
            System.out.println("⚠️  WARNING: Agent tried to fire when out of range!");
        }
    }
}
