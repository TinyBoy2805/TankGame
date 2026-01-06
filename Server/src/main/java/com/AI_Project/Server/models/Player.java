package com.AI_Project.Server.models;

import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.GameState.ActionCost;



public class Player extends Stats
{
    private Position pos;
    public Player(Player other)
    {
        this.hp = other.hp;
        this.mana = other.mana;
        this.shield = other.shield;
        this.actionPoints = other.actionPoints;
        this.maxHp = other.maxHp;
        this.maxMana = other.maxMana;
        this.maxShield = other.maxShield;
        this.maxActionPoints = other.maxActionPoints;
        this.fireRange = other.fireRange;
        this.forth = other.forth;
        this.pos = new Position(other.pos.getX(), other.pos.getY());
    }

    public Player(Position pos)
    {
        super();
        this.pos = pos;
    }

    public Position getPos()
    {
        return pos;
    }


    public boolean makeMove(String direction, Map map, Position targetPos)
    {
            if("END".equalsIgnoreCase(direction)) return true;
            if(this.actionPoints <= 0) return false;

            int x = pos.getX();
            int y = pos.getY();
            Direction newDirection = this.forth;

            switch(direction.toUpperCase())
            {
                case "UP":
                    if(y > 0) y -= 1;
                    newDirection = Direction.NORTH;
                    break;
                case "DOWN":
                    if(y < 19) y += 1;
                    newDirection = Direction.SOUTH;
                    break;
                case "LEFT":
                    if(x > 0) x -= 1;
                    newDirection = Direction.WEST;
                    break;
                case "RIGHT":
                    if(x < 19) x += 1;
                    newDirection = Direction.EAST;
                    break;
                default:
                    return false;
            }

            if(map.canMoveTo(new Position(x,y), targetPos))
            {
                pos.setX(x);
                pos.setY(y);
                this.forth = newDirection;
                this.actionPoints--;
                return true;
            }

        return false;
    }
    public boolean makeMove(Action action, Map map, Position targetPos)
    {
        if(action == Action.END) return true;

        if(this.actionPoints <= 0) return false;


        int x = this.pos.getX();
        int y = this.pos.getY();
        Direction newDirection = this.forth;

        switch(action)
        {
            case Action.MOVE_UP:
                if(y > 0) y -= 1;
                newDirection = Direction.NORTH;
                break;
            case Action.MOVE_DOWN:
                if(y < 19) y += 1;
                newDirection = Direction.SOUTH;
                break;
            case Action.MOVE_LEFT:
                if(x > 0) x -= 1;
                newDirection = Direction.WEST;
                break;
            case Action.MOVE_RIGHT:
                if(x < 19) x += 1;
                newDirection = Direction.EAST;
                break;
            default:
                return false;
        }

        if(map.canMoveTo(new Position(x, y), targetPos))
        {
            this.pos.setX(x);
            this.pos.setY(y);
            this.forth = newDirection;
            this.actionPoints--;
            return true;
        }

        return false;
    }

    public MoveHistory applyAction(Action action, Map map, Agent target)
    {
        MoveHistory mh = new MoveHistory(); //init movehistory to store the previous move

        //store previous value
        mh.oldActionPoints = this.actionPoints;
        mh.oldHp = this.hp;
        mh.oldMana = this.mana;
        mh.oldShield = this.shield;
        mh.oldX = this.pos.getX();
        mh.oldY = this.pos.getY();
        mh.oldDirection = this.forth;
        mh.oldTargetHp = target != null ? target.getHp() : 0;

        if(action == Action.FIRE)
        {
            if(this.actionPoints >= ActionCost.FIRE.cost && this.isTargetInFireRange(target.getPos()))
            {
                this.actionPoints -= ActionCost.FIRE.cost;
                mh.oldTargetHp = target.getHp();
                target.takeDamage(GameState.BulletDamage.NORMAL_BULLET.dmg);
                return mh;
            }else if(this.actionPoints >= ActionCost.FIRE.cost && !this.isTargetInFireRange(target.getPos()))
            {
                return null;
            }else if(this.actionPoints < ActionCost.FIRE.cost) return null;
            return mh;
        }else
        {
            if(this.makeMove(action, map, target.getPos()))
            {
                return mh;
            }else return null;
        }
    }

    public void undoAction(MoveHistory mh, Agent target)
    {
        if(mh != null)
        {
            this.pos.setX(mh.oldX);
            this.pos.setY(mh.oldY);
            this.hp = mh.oldHp;
            this.mana = mh.oldMana;
            this.shield = mh.oldShield;
            this.actionPoints = mh.oldActionPoints;
            this.forth = mh.oldDirection;

            if(target != null)
            {
                target.setHp(mh.oldTargetHp);
            }
        }
    }


    public boolean isTargetInFireRange(Position target)
    {
        int playerX = this.pos.getX();
        int playerY = this.pos.getY();

        int targetX = target.getX();
        int targetY = target.getY();

        return
            switch (this.forth)
            {
                case NORTH -> targetX == playerX && targetY < playerY && (playerY - targetY) <= fireRange;
                case SOUTH -> targetX == playerX && targetY > playerY && (targetY - playerY) <= fireRange;
                case EAST -> targetY == playerY && targetX > playerX && (targetX - playerX) <= fireRange;
                case WEST -> targetY == playerY && targetX < playerX && (playerX - targetX) <= fireRange;
                default -> false;
            };
    }

    public void fire()
    {
        if(ActionCost.FIRE.cost <= this.actionPoints)
        {
            this.actionPoints -= ActionCost.FIRE.cost;
        }
    }
    public void fire(Agent target)
    {
        if(target != null)
        {
            target.takeDamage(GameState.BulletDamage.NORMAL_BULLET.dmg);
        }
    }

    public void takeDamage(int dmg)
    {
        // System.out.println("    >>> Player.takeDamage called - dmg: " + dmg + ", HP before: " + this.hp);
        this.hp -= dmg;
        if(this.hp <= 0) this.hp = 0;
        // System.out.println("    >>> Player.takeDamage done - HP after: " + this.hp);
    }

    public void resetAP()
    {
        this.actionPoints = this.maxActionPoints;
    }


}
