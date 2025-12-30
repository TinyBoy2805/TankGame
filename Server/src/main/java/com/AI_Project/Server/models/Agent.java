package com.AI_Project.Server.models;

import java.util.ArrayList;
import java.util.List;

import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.GameState.ActionCost;

public class Agent extends Stats 
{
    private Position pos;
    private int seeTheFuture = 4;

    public Agent(Agent other)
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
        
        System.out.println("Agent copy constructor - copying AP: " + other.actionPoints + " -> " + this.actionPoints);
    }

    public Agent(Position pos)
    {
        super();
        this.pos = pos;
    }

    public Position getPos() 
    {
        return pos;
    }

    public MoveHistory applyAction(Action action, Map map, Player target)
    {
        System.out.println(">>> applyAction called: " + action + " | Current AP: " + this.actionPoints);
        
        MoveHistory mh = new MoveHistory();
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
            boolean hasAP = this.actionPoints >= ActionCost.FIRE.cost;

            int agentX = this.pos.getX();
            int agentY = this.pos.getY();

            int targetX = target.getPos().getX();
            int targetY = target.getPos().getY();
            
            boolean onSameAxis = (targetX == agentX) || (targetY == agentY);
            
            if (!onSameAxis)
            {
                System.out.println("FIRE REJECTED: Target not on same axis. Agent at (" + agentX + "," + agentY + 
                                 "), target at (" + targetX + "," + targetY + ")");
                return null;
            }

            Direction requiredFacing = null;
            int distance = 0; // for debugging

            // kiểm tra hướng có thể bắn và khoảng cách
            if (targetX == agentX && targetY < agentY)
            {
                requiredFacing = Direction.NORTH;
                distance = agentY - targetY;
            }
            else if (targetX == agentX && targetY > agentY)
            {
                requiredFacing = Direction.SOUTH;
                distance = targetY - agentY;
            }
            else if (targetY == agentY && targetX > agentX)
            {
                requiredFacing = Direction.EAST;
                distance = targetX - agentX;
            }
            else if (targetY == agentY && targetX < agentX)
            {
                requiredFacing = Direction.WEST;
                distance = agentX - targetX;
            }

            boolean inRange = this.isTargetInFireRange(target.getPos());
            
            System.out.println("    FIRE check - hasAP: " + hasAP + ", inRange: " + inRange + 
                             ", distance: " + distance + ", required facing: " + requiredFacing);
            
            if (!hasAP)
            {
                System.out.println("FIRE REJECTED: Not enough AP. Need " + ActionCost.FIRE.cost + ", have " + this.actionPoints);
                return null;
            }
            
            if (!inRange)
            {
                System.out.println("FIRE REJECTED: Not in range. Distance: " + distance + ", max range: " + GameState.GameProperty.FIRE_RANGE.value);
                return null;
            }


            Position agentPos = new Position(agentX, agentY);
            Position targetPos = new Position(targetX, targetY);
            Position[] obstacles = map.getTerrain();

            for (Position obstacle : obstacles) //kiểm tra xem có bị chặn đường bắn
            {
                if (this.isObstacleBetween(agentPos, targetPos, obstacle))
                {
                    System.out.println("FIRE REJECTED: Line of sight blocked by obstacle at (" + 
                                     obstacle.getX() + ", " + obstacle.getY() + ")");
                    return null;
                }
            }


            if(this.forth != requiredFacing)
            {
                System.out.println("FIRE REJECTED: Wrong facing. Currently facing " +
                        this.forth + ", need to face " + requiredFacing);
                return null;
            }

            Direction oldFacing = this.forth; //ko có ý nghĩa gì, chỉ là copy lại hướng cũ để mà debug

            this.actionPoints -= ActionCost.FIRE.cost;
            mh.oldTargetHp = target.getHp();
            this.fire(target);
            
            System.out.println("    FIRE SUCCESS - Rotated from " + oldFacing + " to " + this.forth + 
                             ", AP after: " + this.actionPoints + ", damage dealt: " + 
                             (mh.oldTargetHp - target.getHp()));
            return mh;
        }
        else
        {
            if(this.makeMove(action, map, target.getPos()))
            {
                System.out.println("    MOVE SUCCESS - AP after: " + this.actionPoints);
                return mh;
            }
            else return null;
        }
    }

    public void undoAction(MoveHistory mh, Player target)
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

    public boolean fire()
    {
        System.out.println("Agent.fire() called - AP before: " + this.actionPoints);
        if(ActionCost.FIRE.cost <= this.actionPoints)
        {
            this.actionPoints -= ActionCost.FIRE.cost;
            System.out.println("Agent.fire() - AP after subtract: " + this.actionPoints);
            return true;
        } else
        {
            System.out.println("Agent.fire() - NOT ENOUGH AP! Need " + ActionCost.FIRE.cost + ", have " + this.actionPoints);
            return false;
        }
    }

    public void fire(Player target)
    {
        if(target != null)
        {
            int hpBefore = target.getHp();
            System.out.println("    >>> fire(Player) - Target HP before: " + hpBefore);
            target.takeDamage(GameState.BulletDamage.NORMAL_BULLET.dmg);
            int hpAfter = target.getHp();
            System.out.println("    >>> fire(Player) - Target HP after: " + hpAfter + ", damage: " + (hpBefore - hpAfter));
        }
        else
        {
            System.out.println("    >>> fire(Player) - Target is NULL!");
        }
    }


    public List<Action> getBestComboBasic(GameState current)
    {
        List<Action> bestCombo = null;
        double bestScore = Double.MIN_VALUE;
        List<List<Action>> possibleCombos = current.getAgent().getCombos(current.getAgent().getActionPoints());

        List<MoveHistory> his = null;

        if(possibleCombos != null)
        {
            for(List<Action> combo: possibleCombos)
            {
                if(this.isFullOfMovement(current, combo)) continue;

                if(combo != null)
                {
                    his = current.applyCombo(combo, true);
                    if(his == null) continue;

                    int realDamage = 0;
                    int fireCount = 0;

                    System.out.println("    === CALCULATING DAMAGE FOR COMBO: " + combo + " ===");
                    
                    // Duyệt history để tính damage - mỗi lần oldTargetHp giảm = 1 shot
                    int previousTargetHp = -1;  // HP trước đó (-1 = chưa có)
                    for(MoveHistory mh: his)
                    {
                        System.out.println("    MoveHistory - oldTargetHp: " + mh.oldTargetHp);
                        
                        // Nếu oldTargetHp thay đổi (khác previousTargetHp và > 0), có nghĩa là có FIRE action
                        if(mh.oldTargetHp > 0 && mh.oldTargetHp != previousTargetHp)
                        {
                            if(previousTargetHp > 0)  // Có shot trước đó
                            {
                                int damageDealt = previousTargetHp - mh.oldTargetHp;
                                if(damageDealt > 0)  // HP giảm = có damage
                                {
                                    realDamage += damageDealt;
                                    fireCount++;
                                    System.out.println("    → Counted as FIRE! Damage dealt: " + damageDealt + ", realDamage now: " + realDamage + ", fireCount: " + fireCount);
                                }
                            }
                            previousTargetHp = mh.oldTargetHp;
                        }
                    }
                    
                    // Tính damage của shot cuối cùng (so với HP hiện tại)
                    int finalPlayerHP = current.getPlayer().getHp();
                    if(previousTargetHp > 0 && previousTargetHp > finalPlayerHP)
                    {
                        int damageDealt = previousTargetHp - finalPlayerHP;
                        realDamage += damageDealt;
                        fireCount++;
                        System.out.println("    → Counted FINAL FIRE! Damage dealt: " + damageDealt + ", realDamage now: " + realDamage + ", fireCount: " + fireCount);
                    }
                    
                    System.out.println("    === TOTAL: realDamage=" + realDamage + ", fireCount=" + fireCount + " ===");

                    int apUsed = 0;
                    for(Action a: combo)
                    {
                        if(a == Action.FIRE) apUsed += ActionCost.FIRE.cost;
                        else if(
                                a == Action.MOVE_DOWN ||
                                a == Action.MOVE_LEFT ||
                                a == Action.MOVE_RIGHT ||
                                a == Action.MOVE_UP
                        ) apUsed += ActionCost.MOVE.cost;
                    }

                    int apWasted = current.getAgent().getActionPoints() - apUsed;
                    // Giảm penalty: chỉ phạt nếu waste nhiều AP (>2)
                    double apPenalty = apWasted > 2 ? -500 * (apWasted - 2) : 0;

                    boolean isPlayerDied = current.getPlayer().getHp() <= 0;
                    double killScore = isPlayerDied ? 50000 : 0;  // Tăng từ 10000 -> 50000

                    System.out.println("    >>> BEFORE MINIMAX: Player HP = " + current.getPlayer().getHp());
                    double minimaxScore = this.minimax(current, this.seeTheFuture, Integer.MIN_VALUE, Integer.MAX_VALUE, false);
                    System.out.println("    >>> AFTER MINIMAX: Player HP = " + current.getPlayer().getHp());

                    // TĂNG MẠNH bonus cho FIRE để át minimax score
                    // realDamage bonus: 10 dmg = 50,000 points (tăng từ 10,000)
                    // fireCount bonus: mỗi shot = 30,000 points (tăng từ 2,000)
                    double finalScore = minimaxScore + realDamage * 5000  + fireCount * 30000 + apPenalty + killScore;

                    System.out.println("    COMBO SCORE: " + combo);
                    System.out.println("      minimaxScore: " + minimaxScore);
                    System.out.println("      realDamage bonus: " + (realDamage * 5000));
                    System.out.println("      fire bonus: " + (fireCount * 30000));
                    System.out.println("      AP penalty: " + apPenalty);
                    System.out.println("      kill bonus: " + killScore);
                    System.out.println("      FINAL SCORE: " + finalScore);

                    current.undoCombo(his, true);

                    if(finalScore > bestScore)
                    {
                        bestScore = finalScore;
                        bestCombo = combo;
                    }

                }
            }
        }

        if(bestCombo == null)
        {
            System.out.println("WARNING: No valid combo found! Using fallback END action.");
            bestCombo = new ArrayList<>();
            bestCombo.add(Action.END);
        }

        return bestCombo;
    }


    private boolean isFullOfMovement(GameState current, List<Action> combo)
    {
        int countFire = 0;
        int agentAP = current.getAgent().getActionPoints();
        for (Action action : combo)
        {
            if (action == Action.FIRE) 
            {
                countFire++;
            }
        }

        if(countFire == 0 && combo.size() < agentAP) return false;

        return countFire == 0;
    }


    public double minimax(GameState gameState, int depth, double alpha, double beta, boolean isMax)
    {
        if(depth == 0 || gameState.isOver())
        {
            return gameState.evaluateHeuristic();
        }
    
        if(isMax)
        {
            double maxEval = Double.MIN_VALUE;
            int agentAP = gameState.getAgent().getActionPoints();
            List<List<Action>> combos = gameState.getAgent().getCombos(agentAP);
            
            for(List<Action> combo: combos)
            {
                if(isFullOfMovement(gameState, combo)) continue;

                List<MoveHistory> history = gameState.applyCombo(combo, true);

                if(history == null) continue;

                double eval = minimax(gameState, depth-1, alpha, beta, false);

                gameState.undoCombo(history, true);

                maxEval = Math.max(maxEval, eval);
                alpha = Math.max(alpha, eval);

                if(alpha >= beta) break;
            }
            
            return maxEval;
        }else 
        {
            double minEval = Double.MAX_VALUE;
            int playerAP = gameState.getPlayer().getActionPoints();
            List<List<Action>> combos = gameState.getPlayer().getCombos(playerAP);
            for(List<Action> combo: combos)
            {
                List<MoveHistory> history = gameState.applyCombo(combo, false);
                if(history == null) continue;

                double eval = minimax(gameState, depth-1, alpha, beta, true);

                gameState.undoCombo(history, false);

                minEval = Math.min(minEval, eval);
                beta = Math.min(beta, eval);

                if(alpha >= beta) break;
            }
            return minEval;
        }
    }

    public double minimaxNoAlphaBetaPrunning(GameState gameState, int depth, boolean isMax)
    {
        if(depth == 0 || gameState.isOver())
        {
            return gameState.evaluateHeuristic();
        }

        if(isMax)
        {
            double maxEval = Double.MIN_VALUE;
            int agentAP = gameState.getAgent().getActionPoints();
            List<List<Action>> combos = gameState.getAgent().getCombos(agentAP);
            for(List<Action> combo: combos)
            {
                if(isFullOfMovement(gameState, combo)) continue;

                List<MoveHistory> history = gameState.applyCombo(combo, true);
                if(history == null) continue;

                double eval = minimaxNoAlphaBetaPrunning(gameState, depth-1, false);

                gameState.undoCombo(history, true);

                maxEval = Math.max(maxEval, eval);

            }
            return maxEval;
        }else
        {
            double minEval = Double.MAX_VALUE;
            int playerAP = gameState.getPlayer().getActionPoints();
            List<List<Action>> combos = gameState.getPlayer().getCombos(playerAP);
            for(List<Action> combo: combos)
            {
                List<MoveHistory> history = gameState.applyCombo(combo, false);
                if(history == null) continue;

                double eval = minimaxNoAlphaBetaPrunning(gameState, depth-1, true);

                gameState.undoCombo(history, false);

                minEval = Math.min(minEval, eval);
            }
            return minEval;
        }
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
    

    public void takeDamage(int amountDamage)
    {
        this.hp -= amountDamage;
        if(this.hp <= 0)
        {
           this.hp = 0;
        }
    }

    public boolean isTargetInFireRange(Position target)
    {
        int agentX = this.pos.getX();
        int agentY = this.pos.getY();

        int targetX = target.getX();
        int targetY = target.getY();

        return
            switch (this.forth)
            {
                case NORTH -> targetX == agentX && targetY < agentY && (agentY - targetY) <= GameState.GameProperty.FIRE_RANGE.value;
                case SOUTH -> targetX == agentX && targetY > agentY && (targetY - agentY) <= GameState.GameProperty.FIRE_RANGE.value;
                case EAST -> targetY == agentY && targetX > agentX && (targetX - agentX) <= GameState.GameProperty.FIRE_RANGE.value;
                case WEST -> targetY == agentY && targetX < agentX && (agentX - targetX) <= GameState.GameProperty.FIRE_RANGE.value;
                default -> false;
            };
    }

    public boolean isNearby(Position target)
    {
        int agentX = this.pos.getX();
        int agentY = this.pos.getY();

        int targetX = target.getX();
        int targetY = target.getY();

        int distance = Math.abs(agentX - targetX) + Math.abs(agentY - targetY);

        return distance <= 3;
    }


    public void resetAP()
    {
        this.actionPoints = this.maxActionPoints;
    }


    private boolean isObstacleBetween(Position start, Position end, Position obstacle)
    {
        int sx = start.getX(), sy = start.getY();
        int ex = end.getX(), ey = end.getY();
        int ox = obstacle.getX(), oy = obstacle.getY();


        if (sy == ey && oy == sy)
        {
            int minX = Math.min(sx, ex);
            int maxX = Math.max(sx, ex);
            return ox > minX && ox < maxX;
        }

        if (sx == ex && ox == sx)
        {
            int minY = Math.min(sy, ey);
            int maxY = Math.max(sy, ey);
            return oy > minY && oy < maxY;
        }

        return false;
    }

}

