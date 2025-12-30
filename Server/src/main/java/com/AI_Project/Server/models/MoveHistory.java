package com.AI_Project.Server.models;

import com.AI_Project.Server.models.Stats.Direction;

public class MoveHistory 
{
    
    public int oldHp;
    public int oldActionPoints;
    public int oldShield;
    public int oldMana;
    public int oldX;
    public int oldY;
    public Direction oldDirection;  // CRITICAL: Must save direction for undo!

    public int oldTargetHp;

    public MoveHistory(){}

}
