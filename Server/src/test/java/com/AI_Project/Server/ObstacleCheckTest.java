package com.AI_Project.Server;

import com.AI_Project.Server.models.*;

public class ObstacleCheckTest {
    public static void main(String[] args) {
        System.out.println("=== OBSTACLE CHECK TEST ===\n");
        
        Map map = new Map();
        Position[] obstacles = map.getTerrain();
        
        // Check if there's an obstacle between (12, 10) and (10, 10)
        System.out.println("Checking obstacles between Agent(12,10) and Player(10,10):");
        System.out.println("Positions in between: (11, 10)");
        System.out.println();
        
        for (Position obs : obstacles) {
            if (obs.getY() == 10 && obs.getX() >= 10 && obs.getX() <= 12) {
                System.out.println("  ✗ FOUND OBSTACLE at (" + obs.getX() + ", " + obs.getY() + ")");
            }
        }
        
        // Now test with no obstacles in the way
        System.out.println("\n▶ Testing with clear line of sight:");
        Player player = new Player(new Position(10, 5)); // Row 5 - should be clear
        Agent agent = new Agent(new Position(12, 5));
        agent.setForth(Stats.Direction.WEST);
        
        System.out.println("  Player: (10, 5)");
        System.out.println("  Agent: (12, 5) facing WEST");
        System.out.println("  Distance: 2");
        
        // Check for obstacles
        boolean hasObstacle = false;
        for (Position obs : obstacles) {
            if (obs.getY() == 5 && obs.getX() > 10 && obs.getX() < 12) {
                System.out.println("  ✗ Obstacle at (" + obs.getX() + ", " + obs.getY() + ")");
                hasObstacle = true;
            }
        }
        if (!hasObstacle) {
            System.out.println("  ✓ No obstacles between agent and player");
        }
        
        System.out.println("\n  Testing FIRE action:");
        MoveHistory mh = agent.applyAction(GameState.Action.FIRE, map, player);
        if (mh != null) {
            System.out.println("  ✓ FIRE SUCCEEDED!");
            System.out.println("  Player HP: 100 -> " + player.getHp());
        } else {
            System.out.println("  ✗ FIRE FAILED!");
        }
    }
}
