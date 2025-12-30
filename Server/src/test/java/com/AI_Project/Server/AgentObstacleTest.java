package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;

import java.util.List;

public class AgentObstacleTest {
    public static void main(String[] args) {
        System.out.println("=== AGENT OBSTACLE TEST ===");
        System.out.println("Testing if Agent avoids shooting when obstacle blocks line of sight\n");
        
        // Create map with obstacle
        Map map = new Map();
        
        // Setup: Agent at (13, 10), Player at (10, 10), Obstacle at (12, 10)
        // Agent -----> [OBSTACLE] -----> Player
        // Distance = 3, ON SAME ROW, but BLOCKED by obstacle!
        Player player = new Player(new Position(10, 10));
        Agent agent = new Agent(new Position(13, 10));
        
        System.out.println("Initial Setup:");
        System.out.println("  Player Position: (" + player.getPos().getX() + ", " + player.getPos().getY() + ")");
        System.out.println("  Agent Position: (" + agent.getPos().getX() + ", " + agent.getPos().getY() + ")");
        System.out.println("  Agent Direction: " + agent.getForth());
        System.out.println("  Distance: " + Math.abs(agent.getPos().getX() - player.getPos().getX()));
        System.out.println("  Is on same row? " + (agent.getPos().getY() == player.getPos().getY()));
        System.out.println("  Is player in fire range? " + agent.isTargetInFireRange(player.getPos()));
        
        // Check if there's an obstacle between them
        Position[] obstacles = map.getTerrain();
        boolean hasObstacle = false;
        for (Position obs : obstacles) {
            if (obs.getY() == 10 && obs.getX() > 10 && obs.getX() < 13) {
                hasObstacle = true;
                System.out.println("  OBSTACLE at: (" + obs.getX() + ", " + obs.getY() + ")");
            }
        }
        System.out.println("  Has obstacle blocking? " + hasObstacle);
        System.out.println();
        
        // Create GameState
        GameState gameState = new GameState(player, agent, map, false);
        
        // Get best combo
        System.out.println("Calling getBestComboBasic...\n");
        List<Action> bestCombo = agent.getBestComboBasic(gameState);
        
        System.out.println("\n=== RESULT ===");
        System.out.println("Best Combo: " + bestCombo);
        
        // Check if combo contains FIRE
        boolean containsFire = bestCombo != null && bestCombo.contains(Action.FIRE);
        boolean containsMove = bestCombo != null && (
            bestCombo.contains(Action.MOVE_UP) ||
            bestCombo.contains(Action.MOVE_DOWN) ||
            bestCombo.contains(Action.MOVE_LEFT) ||
            bestCombo.contains(Action.MOVE_RIGHT)
        );
        System.out.println("Contains FIRE? " + containsFire);
        System.out.println("Contains MOVE? " + containsMove);
        
        if (hasObstacle && containsFire && containsMove) {
            System.out.println("\n✅ SUCCESS: Agent moves to avoid obstacle before shooting!");
        } else if (hasObstacle && containsFire && !containsMove) {
            System.out.println("\n⚠️  WARNING: Agent tried to shoot through obstacle without moving!");
        } else if (hasObstacle && !containsFire) {
            System.out.println("\n✅ SUCCESS: Agent avoided shooting when blocked!");
        } else if (!hasObstacle && containsFire) {
            System.out.println("\n✅ SUCCESS: Agent shoots when clear line of sight!");
        }
    }
}
