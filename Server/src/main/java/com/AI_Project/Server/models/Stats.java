package com.AI_Project.Server.models;

import java.util.ArrayList;
import java.util.List;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.GameState.ActionCost;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public abstract class Stats
{
    public enum Direction
    {
        EAST, WEST, SOUTH, NORTH
    }


    protected int maxHp = 100;
    protected int maxMana = 150;
    protected int maxActionPoints = 5;
    protected int maxShield = 50;


    protected  Direction forth;
    protected int hp;
    protected int actionPoints;
    protected int fireRange;
    protected int shield;
    protected int mana;
    

    public Stats() 
    {
        this.hp = this.maxHp;
        this.actionPoints = this.maxActionPoints;
        this.fireRange = 3;
        this.shield = this.maxShield;
        this.mana = this.maxMana;
        this.forth = Direction.EAST;
    }


    public int getHp() 
    {
        return hp;
    }

    public int getFireRange() 
    {
        return fireRange;
    }

    public int getActionPoints() 
    {
        return actionPoints;
    }

    public int getShield() 
    {
        return shield;
    }

    public int getMana() 
    {
        return mana;
    }

    public int getMaxHp() {
        return maxHp;
    }

    public void setMaxHp(int maxHp) {
        this.maxHp = maxHp;
    }

    public int getMaxMana() {
        return maxMana;
    }

    public void setMaxMana(int maxMana) {
        this.maxMana = maxMana;
    }

    public int getMaxActionPoints() {
        return maxActionPoints;
    }

    public void setMaxActionPoints(int maxActionPoints) {
        this.maxActionPoints = maxActionPoints;
    }

    public int getMaxShield() {
        return maxShield;
    }

    public void setMaxShield(int maxShield) {
        this.maxShield = maxShield;
    }

    public Direction getForth()
    {
        return forth;
    }

    public void setForth(Direction forth) {
        this.forth = forth;
    }

    public void setHp(int hp) {
        this.hp = hp;
    }

    public void setActionPoints(int actionPoints) {
        this.actionPoints = actionPoints;
    }

    public void setFireRange(int fireRange) {
        this.fireRange = fireRange;
    }

    public void setShield(int shield) {
        this.shield = shield;
    }

    public void setMana(int mana) {
        this.mana = mana;
    }

    // Combo generation methods - shared by both Agent and Player
    public List<List<Action>> getCombos(int AP)
    {
        List<List<Action>> ans = new ArrayList<>();
        generateCombos(ans, new ArrayList<>(), AP);
        return ans;
    }

    public void generateCombos(List<List<Action>> ans, List<Action> current, int AP)
    {
        if(AP <= 0)
        {
            current.add(Action.END);
            ans.add(new ArrayList<>(current));
            current.remove(current.size()-1);
            return;
        }

        if(AP >= ActionCost.MOVE.cost)
        {
            for(Action action: new Action[]{Action.MOVE_UP, Action.MOVE_RIGHT, Action.MOVE_LEFT, Action.MOVE_DOWN})
            {
                current.add(action);
                generateCombos(ans, current, AP-ActionCost.MOVE.cost);
                current.remove(current.size()-1);
            }
        }

         if(AP >= ActionCost.FIRE.cost)
         {
             current.add(Action.FIRE);
             generateCombos(ans, current, AP-ActionCost.FIRE.cost);
             current.remove(current.size()-1);
         }

        current.add(Action.END);
        ans.add(new ArrayList<>(current));
        current.remove(current.size()-1);
    }
}
