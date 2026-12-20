package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Stats.Direction;

import java.util.List;

public class DebugFireRejectionTest {
    public static void main(String[] args) {
        System.out.println("=== DEBUG: WHY ARE FIRE ACTIONS REJECTED? ===\n");
        
        Map map = new Map();
        Player player = new Player(new Position(10, 10));
        Agent agent = new Agent(new Position(12, 10));
        agent.setForth(Direction.WEST);
        
        System.out.println("Setup:");
        System.out.println("  Player: (10, 10)");
        System.out.println("  Agent: (12, 10) facing WEST");
        System.out.println("  Distance: 2");
        System.out.println("  Agent AP: " + agent.getActionPoints());
        System.out.println("  In fire range? " + agent.isTargetInFireRange(player.getPos()));
        System.out.println();
        
        // Manual step-through of [FIRE, END]
        System.out.println("▶ Manually executing [FIRE, END]:");
        System.out.println("Step 1: Execute FIRE");
        MoveHistory mh1 = agent.applyAction(Action.FIRE, map, player);
        if (mh1 != null) {
            System.out.println("  ✓ FIRE succeeded!");
            System.out.println("  Player HP: 100 -> " + player.getHp());
            System.out.println("  Agent AP: " + mh1.oldActionPoints + " -> " + agent.getActionPoints());
            System.out.println("  Agent position: (" + agent.getPos().getX() + ", " + agent.getPos().getY() + ")");
            System.out.println("  Agent facing: " + agent.getForth());
        } else {
            System.out.println("  ✗ FIRE FAILED!");
            System.out.println("  Checking conditions:");
            System.out.println("    - Same axis? " + (player.getPos().getY() == agent.getPos().getY()));
            System.out.println("    - Has AP? " + (agent.getActionPoints() >= 2));
            System.out.println("    - In range? " + agent.isTargetInFireRange(player.getPos()));
            System.out.println("    - Agent facing: " + agent.getForth());
            System.out.println("    - Required facing: WEST (player is to the west)");
        }
        
        System.out.println();
        
        // Now test with GameState copy
        System.out.println("▶ Testing with GameState copy:");
        Player player2 = new Player(new Position(10, 10));
        Agent agent2 = new Agent(new Position(12, 10));
        agent2.setForth(Direction.WEST);
        GameState gs = new GameState(player2, agent2, map, false);
        
        System.out.println("  GameState Agent AP: " + gs.getAgent().getActionPoints());
        System.out.println("  GameState Agent facing: " + gs.getAgent().getForth());
        System.out.println("  GameState Agent in range? " + gs.getAgent().isTargetInFireRange(gs.getPlayer().getPos()));
        
        System.out.println("\nStep 1: Execute FIRE on GameState copy");
        MoveHistory mh2 = gs.getAgent().applyAction(Action.FIRE, map, gs.getPlayer());
        if (mh2 != null) {
            System.out.println("  ✓ FIRE succeeded on copy!");
            System.out.println("  Player HP: 100 -> " + gs.getPlayer().getHp());
            System.out.println("  Agent AP: " + mh2.oldActionPoints + " -> " + gs.getAgent().getActionPoints());
        } else {
            System.out.println("  ✗ FIRE FAILED on copy!");
        }
        
        System.out.println("\nStep 2: Execute FIRE again");
        MoveHistory mh3 = gs.getAgent().applyAction(Action.FIRE, map, gs.getPlayer());
        if (mh3 != null) {
            System.out.println("  ✓ SECOND FIRE succeeded!");
            System.out.println("  Player HP: " + (gs.getPlayer().getHp() + 10) + " -> " + gs.getPlayer().getHp());
            System.out.println("  Agent AP: " + mh3.oldActionPoints + " -> " + gs.getAgent().getActionPoints());
        } else {
            System.out.println("  ✗ SECOND FIRE FAILED!");
            System.out.println("  Agent AP after first fire: " + gs.getAgent().getActionPoints());
            System.out.println("  Agent still in range? " + gs.getAgent().isTargetInFireRange(gs.getPlayer().getPos()));
        }
    }
}
