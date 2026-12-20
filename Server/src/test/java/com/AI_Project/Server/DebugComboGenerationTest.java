package com.AI_Project.Server;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Stats.Direction;

import java.util.List;

public class DebugComboGenerationTest {
    public static void main(String[] args) {
        System.out.println("=== DEBUG: COMBO GENERATION TEST ===\n");
        
        Map map = new Map();
        Player player = new Player(new Position(10, 10));
        Agent agent = new Agent(new Position(12, 10));
        agent.setForth(Direction.WEST);
        
        System.out.println("Setup: Player at (10,10), Agent at (12,10) facing WEST, distance=2");
        System.out.println("Agent AP: " + agent.getActionPoints());
        System.out.println("In fire range? " + agent.isTargetInFireRange(player.getPos()) + "\n");
        
        // Get all possible combos
        List<List<Action>> allCombos = agent.getCombos(agent.getActionPoints());
        System.out.println("Total combos generated: " + allCombos.size() + "\n");
        
        // Find combos with multiple FIRE actions
        System.out.println("Looking for combos with 2+ FIRE actions:");
        int count = 0;
        for (List<Action> combo : allCombos) {
            int fires = 0;
            for (Action a : combo) {
                if (a == Action.FIRE) fires++;
            }
            if (fires >= 2) {
                System.out.println("  " + combo + " (fires=" + fires + ")");
                count++;
                if (count >= 10) {
                    System.out.println("  ... (showing first 10 only)");
                    break;
                }
            }
        }
        System.out.println("Total combos with 2+ fires: " + countCombosWithMultipleFires(allCombos) + "\n");
        
        // Now test which combos are valid when applied
        System.out.println("Testing if combos can be applied successfully:");
        GameState gameState = new GameState(player, agent, map, false);
        
        // Test a specific combo: [FIRE, FIRE, Action.END]
        System.out.println("\n▶ Testing combo: [FIRE, FIRE, Action.END]");
        List<Action> testCombo1 = List.of(Action.FIRE, Action.FIRE, Action.END);
        List<MoveHistory> history1 = gameState.applyCombo(testCombo1, true);
        if (history1 != null) {
            System.out.println("  ✓ SUCCESS - Combo applied");
            gameState.undoCombo(history1, true);
        } else {
            System.out.println("  ✗ FAILED - Combo rejected");
        }
        
        // Test combo: [MOVE_LEFT, FIRE, FIRE, Action.END]
        System.out.println("\n▶ Testing combo: [MOVE_LEFT, FIRE, FIRE, Action.END]");
        List<Action> testCombo2 = List.of(Action.MOVE_LEFT, Action.FIRE, Action.FIRE, Action.END);
        List<MoveHistory> history2 = gameState.applyCombo(testCombo2, true);
        if (history2 != null) {
            System.out.println("  ✓ SUCCESS - Combo applied");
            System.out.println("  Final player HP: " + gameState.getPlayer().getHp());
            gameState.undoCombo(history2, true);
        } else {
            System.out.println("  ✗ FAILED - Combo rejected");
        }
        
        // Test combo: [FIRE, Action.END]
        System.out.println("\n▶ Testing combo: [FIRE, Action.END]");
        List<Action> testCombo3 = List.of(Action.FIRE, Action.END);
        List<MoveHistory> history3 = gameState.applyCombo(testCombo3, true);
        if (history3 != null) {
            System.out.println("  ✓ SUCCESS - Combo applied");
            System.out.println("  Final player HP: " + gameState.getPlayer().getHp());
            gameState.undoCombo(history3, true);
        } else {
            System.out.println("  ✗ FAILED - Combo rejected");
        }
    }
    
    private static int countCombosWithMultipleFires(List<List<Action>> combos) {
        int count = 0;
        for (List<Action> combo : combos) {
            int fires = 0;
            for (Action a : combo) {
                if (a == Action.FIRE) fires++;
            }
            if (fires >= 2) count++;
        }
        return count;
    }
}
