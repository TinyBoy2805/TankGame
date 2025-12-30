package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;

import java.util.List;

public class AgentFireTest {
    public static void main(String[] args) {
        System.out.println("=== AGENT FIRE TEST ===\n");
        
        // Create a scenario where Agent is close to Player (within firing range)
        Map map = new Map();
        Player player = new Player(new Position(10, 10));  // Player at (10, 10)
        Agent agent = new Agent(new Position(13, 10));     // Agent at (13, 10) - 3 cells away, facing EAST by default
        
        System.out.println("Initial Setup:");
        System.out.println("  Player Position: (" + player.getPos().getX() + ", " + player.getPos().getY() + ")");
        System.out.println("  Player HP: " + player.getHp());
        System.out.println("  Player AP: " + player.getActionPoints());
        System.out.println("  Agent Position: (" + agent.getPos().getX() + ", " + agent.getPos().getY() + ")");
        System.out.println("  Agent HP: " + agent.getHp());
        System.out.println("  Agent AP: " + agent.getActionPoints());
        System.out.println("  Agent Direction: " + agent.getForth());
        System.out.println("  Agent Fire Range: " + agent.getFireRange());
        System.out.println("  Distance: " + Math.abs(agent.getPos().getX() - player.getPos().getX()));
        System.out.println("  Is player in fire range? " + agent.isTargetInFireRange(player.getPos()));
        System.out.println();
        
        // Create GameState copy
        GameState gameState = new GameState(player, agent, map, false);
        
        System.out.println("GameState Created:");
        System.out.println("  GameState Player HP: " + gameState.getPlayer().getHp());
        System.out.println("  GameState Agent HP: " + gameState.getAgent().getHp());
        System.out.println();
        
        // Get best combo
        System.out.println("Calling getBestComboBasic...\n");
        List<Action> bestCombo = agent.getBestComboBasic(gameState);
        
        System.out.println("\n=== RESULT ===");
        System.out.println("Best Combo: " + bestCombo);
        System.out.println("Contains FIRE? " + (bestCombo != null && bestCombo.contains(Action.FIRE)));
        System.out.println();
        
        // Verify original objects weren't modified
        System.out.println("After getBestComboBasic:");
        System.out.println("  Real Player HP: " + player.getHp());
        System.out.println("  Real Agent HP: " + agent.getHp());
    }
}
