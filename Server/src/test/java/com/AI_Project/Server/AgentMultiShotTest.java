package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;
import java.util.List;

public class AgentMultiShotTest {
    public static void main(String[] args) {
        System.out.println("=== TESTING AGENT MULTI-SHOT AT DIFFERENT DISTANCES ===\n");
        
        // Test at distance 1
        testDistance(1);
        
        // Test at distance 2
        testDistance(2);
        
        // Test at distance 3
        testDistance(3);
    }
    
    private static void testDistance(int distance) {
        System.out.println("--- Test at distance " + distance + " ---");
        
        // Use default map
        Map map = new Map();
        
        // Agent at (10, 5) facing EAST, Player at different positions
        // Using row 5 which should be clear
        Agent agent = new Agent(new Position(10, 5));
        agent.setForth(Stats.Direction.EAST);
        agent.setActionPoints(5); // Full AP
        
        Player player = new Player(new Position(10 + distance, 5));
        player.setActionPoints(5);
        
        System.out.println("  Agent at (10, 5) facing EAST with 5 AP");
        System.out.println("  Player at (" + (10 + distance) + ", 5) with 100 HP");
        System.out.println("  Distance: " + distance);
        System.out.println("  In fire range? " + agent.isTargetInFireRange(player.getPos()));
        
        // Get all possible combos with 5 AP
        List<List<Action>> combos = agent.getCombos(5);
        
        // Count combos with 2 FIRE actions
        int twoFireCombos = 0;
        int oneFireCombos = 0;
        int zeroFireCombos = 0;
        
        List<Action> bestTwoFireCombo = null;
        
        for (List<Action> combo : combos) {
            int fireCount = 0;
            for (Action action : combo) {
                if (action == Action.FIRE) {
                    fireCount++;
                }
            }
            
            if (fireCount == 2) {
                twoFireCombos++;
                if (bestTwoFireCombo == null) {
                    bestTwoFireCombo = combo;
                }
            } else if (fireCount == 1) {
                oneFireCombos++;
            } else if (fireCount == 0) {
                zeroFireCombos++;
            }
        }
        
        System.out.println("  Total combos generated: " + combos.size());
        System.out.println("    - With 2 FIRE: " + twoFireCombos);
        System.out.println("    - With 1 FIRE: " + oneFireCombos);
        System.out.println("    - With 0 FIRE: " + zeroFireCombos);
        
        if (bestTwoFireCombo != null) {
            System.out.println("  Example 2-FIRE combo: " + bestTwoFireCombo);
            
            // Test if this combo can be executed
            GameState state = new GameState(player, agent, map, false);
            List<MoveHistory> history = state.applyCombo(bestTwoFireCombo, true);
            
            if (history != null) {
                int finalPlayerHP = state.getPlayer().getHp();
                int damageDealt = 100 - finalPlayerHP;
                System.out.println("  ✅ Combo executed successfully!");
                System.out.println("     Player HP after: " + finalPlayerHP + " (damage: " + damageDealt + ")");
                
                state.undoCombo(history, true);
            } else {
                System.out.println("  ❌ Combo FAILED to execute (returned null history)");
            }
        } else {
            System.out.println("  ⚠️ NO 2-FIRE combos found!");
        }
        
        // Now test what getBestComboBasic actually chooses
        System.out.println("\n  Testing what getBestComboBasic chooses:");
        GameState state2 = new GameState(player, agent, map, false);
        List<Action> chosenCombo = state2.getAgent().getBestComboBasic(state2);
        
        int fireCountInChosen = 0;
        for (Action action : chosenCombo) {
            if (action == Action.FIRE) {
                fireCountInChosen++;
            }
        }
        
        System.out.println("    Chosen combo: " + chosenCombo);
        System.out.println("    Fire count in chosen combo: " + fireCountInChosen);
        
        System.out.println();
    }
}
