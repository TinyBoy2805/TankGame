package com.AI_Project.Server.models;

import java.util.ArrayList;
import java.util.List;

import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.GameState.ActionCost;

public class Agent extends Stats
{
    private Position pos;
    private int seeTheFuture = 8;

    // Statistics tracking
    private MinimaxStatistics currentStats;

    // Algorithm selection
    // private boolean useAlphaBetaPruning = true;  // Mặc định dùng Alpha-Beta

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

        // System.out.println("Agent copy constructor - copying AP: " + other.actionPoints + " -> " + this.actionPoints);
    }

    public Agent(Position pos)
    {
        super();
        this.pos = pos;
    }



    public MoveHistory applyAction(Action action, Map map, Player target)
    {
        // System.out.println(">>> applyAction called: " + action + " | Current AP: " + this.actionPoints);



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
            if(target == null) return null;

            boolean hasAP = this.actionPoints >= ActionCost.FIRE.cost;

            //agent pos
            int agentX = this.pos.getX();
            int agentY = this.pos.getY();

            //target pos
            int targetX = target.getPos().getX();
            int targetY = target.getPos().getY();

            //INFO: Kiểm tra cùng trục tọa độ x hoặc y
            boolean onSameAxis = (targetX == agentX) || (targetY == agentY);

            if (!onSameAxis)
            {
                // System.out.println("FIRE REJECTED: Target not on same axis. Agent at (" + agentX + "," + agentY +
                //                  "), target at (" + targetX + "," + targetY + ")");
                return null;
            }

            Direction requiredFacing = null; //NOTE: hướng đúng để có thể bắn trúng
            int distance = 0; //* for debugging

            //INFO: kiểm tra hướng có thể bắn và tính khoảng cách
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

            //INFO: kiểm tra trong tầm có thể bắn
            boolean inRange = this.isTargetInFireRange(target.getPos());

            // System.out.println("    FIRE check - hasAP: " + hasAP + ", inRange: " + inRange +
            //                  ", distance: " + distance + ", required facing: " + requiredFacing);

            if (!hasAP)
            {
                // System.out.println("FIRE REJECTED: Not enough AP. Need " + ActionCost.FIRE.cost + ", have " + this.actionPoints);
                return null;
            }

            if (!inRange)
            {
                // System.out.println("FIRE REJECTED: Not in range. Distance: " + distance + ", max range: " + GameState.GameProperty.FIRE_RANGE.value);
                return null;
            }


            Position agentPos = new Position(agentX, agentY);
            Position targetPos = new Position(targetX, targetY);
            Position[] obstacles = map.getTerrain();

            //INFO: kiểm tra xem có bị chặn đường bắn
            for (Position obstacle : obstacles)
            {
                if (this.isObstacleBetween(agentPos, targetPos, obstacle))
                {
                    // System.out.println("FIRE REJECTED: Line of sight blocked by obstacle at (" +
                    //                  obstacle.getX() + ", " + obstacle.getY() + ")");
                    return null;
                }
            }


            if(this.forth != requiredFacing)
            {
                // System.out.println("FIRE REJECTED: Wrong facing. Currently facing " +
                //         this.forth + ", need to face " + requiredFacing);
                return null;
            }

            Direction oldFacing = this.forth; //ko có ý nghĩa gì, chỉ là copy lại hướng cũ để mà debug

            this.actionPoints -= ActionCost.FIRE.cost;
            mh.oldTargetHp = target.getHp();
            this.fire(target);

            // System.out.println("    FIRE SUCCESS - Rotated from " + oldFacing + " to " + this.forth +
            //                  ", AP after: " + this.actionPoints + ", damage dealt: " +
            //                  (mh.oldTargetHp - target.getHp()));
            return mh;
        }
        else
        {
            if(target == null) return null;
            boolean canMove = this.makeMove(action, map, target.getPos());
            if(canMove)
            {
                // System.out.println("    MOVE SUCCESS - AP after: " + this.actionPoints);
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
        // System.out.println("Agent.fire() called - AP before: " + this.actionPoints);
        if(ActionCost.FIRE.cost <= this.actionPoints)
        {
            this.actionPoints -= ActionCost.FIRE.cost;
            // System.out.println("Agent.fire() - AP after subtract: " + this.actionPoints);
            return true;
        } else
        {
            // System.out.println("Agent.fire() - NOT ENOUGH AP! Need " + ActionCost.FIRE.cost + ", have " + this.actionPoints);
            return false;
        }
    }

    public void fire(Player target)
    {
        if(target != null)
        {
            int hpBefore = target.getHp();
            // System.out.println("\t >>> fire(Player) - Target HP before: " + hpBefore);
            target.takeDamage(GameState.BulletDamage.NORMAL_BULLET.dmg);
            int hpAfter = target.getHp();
            // System.out.println("\t >>> fire(Player) - Target HP after: " + hpAfter + ", damage: " + (hpBefore - hpAfter));
        }
        else
        {
            // System.out.println("\t >>> fire(Player) - Target is NULL!");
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

    /**
     * Thiết lập thuật toán sử dụng
     * @param useAlphaBeta true = Alpha-Beta Pruning, false = Minimax Standard
     */
    // public void setUseAlphaBetaPruning(boolean useAlphaBeta)
    // {
    //     this.useAlphaBetaPruning = useAlphaBeta;
    //     System.out.println("🔧 Đã chuyển thuật toán sang: " +
    //                      (useAlphaBeta ? "Alpha-Beta Pruning" : "Minimax Standard"));
    // }

    /**
     * Kiểm tra đang dùng thuật toán nào
     * @return true = Alpha-Beta, false = Minimax Standard
     */
    // public boolean isUsingAlphaBetaPruning()
    // {
    //     return this.useAlphaBetaPruning;
    // }

    // public String getCurrentAlgorithmName()
    // {
    //     return useAlphaBetaPruning ? "Alpha-Beta Pruning" : "Minimax Standard";
    // }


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

                    // System.out.println("    === CALCULATING DAMAGE FOR COMBO: " + combo + " ===");

                    // Duyệt history để tính damage - mỗi lần oldTargetHp giảm = 1 shot
                    int previousTargetHp = -1;  // HP trước đó (-1 = chưa có)
                    for(MoveHistory mh: his)
                    {
                        // System.out.println("    MoveHistory - oldTargetHp: " + mh.oldTargetHp);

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
                                    // System.out.println("    → Counted as FIRE! Damage dealt: " + damageDealt + ", realDamage now: " + realDamage + ", fireCount: " + fireCount);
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
                        // System.out.println("    → Counted FINAL FIRE! Damage dealt: " + damageDealt + ", realDamage now: " + realDamage + ", fireCount: " + fireCount);
                    }

                    // System.out.println("    === TOTAL: realDamage=" + realDamage + ", fireCount=" + fireCount + " ===");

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
                    // Giảm penalty: chỉ phạt nếu waste nhiều AP (>3)
                    double apPenalty = apWasted > 3 ? -500 * (apWasted - 3) : 0;

                    boolean isPlayerDied = current.getPlayer().getHp() <= 0;
                    double killScore = isPlayerDied ? 50000 : 0;

                    // System.out.println("    >>> BEFORE MINIMAX: Player HP = " + current.getPlayer().getHp());

                    double minimaxScore = this.minimax(current, this.seeTheFuture,
                                                    Double.NEGATIVE_INFINITY, Double.POSITIVE_INFINITY, false);

                    // System.out.println("    >>> AFTER MINIMAX: Player HP = " + current.getPlayer().getHp());

                    // TĂNG MẠNH bonus cho FIRE để át minimax score
                    // realDamage bonus: 10 dmg = 50,000 points (tăng từ 10,000)
                    // fireCount bonus: mỗi shot = 30,000 points (tăng từ 2,000)
                    double finalScore = minimaxScore + realDamage * 5000  + fireCount * 30000 + apPenalty + killScore;

                    // System.out.println("    COMBO SCORE: " + combo);
                    // System.out.println("      minimaxScore: " + minimaxScore);
                    // System.out.println("      realDamage bonus: " + (realDamage * 5000));
                    // System.out.println("      fire bonus: " + (fireCount * 30000));
                    // System.out.println("      AP penalty: " + apPenalty);
                    // System.out.println("      kill bonus: " + killScore);
                    // System.out.println("      FINAL SCORE: " + finalScore);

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


    public double minimax(GameState gameState, int depth, double alpha, double beta, boolean isMax)
    {
        //INFO: Đếm node được đánh giá
        if(currentStats != null) currentStats.incrementNodes();

        //INFO: Base case
        if(depth == 0 || gameState.isOver()) return gameState.evaluateHeuristic();

        if(isMax) // *agent
        {
            double maxEval = Double.MIN_VALUE;
            int agentAP = gameState.getAgent().getActionPoints();

            //INFO: sinh các combo có thể từ action points hiện tại
            List<List<Action>> combos = gameState.getAgent().getCombos(agentAP);

            //INFO: thử để chọn combo có điểm tốt nhất
            for(int i = 0; i < combos.size(); i++)
            {
                List<Action> combo = combos.get(i);

                //INFO: loại các combo dùng hết action points cho di chuyển
                if(isFullOfMovement(gameState, combo)) continue;

                //INFO: lưu lại trạng thái trước đó sau khi thực thi action
                List<MoveHistory> history = gameState.applyCombo(combo, true);
                if(history == null) continue; //NOTE: combo không apply được sẽ thử combo tiếp theo

                //INFO: minimax xuống depth tiếp theo
                double eval = minimax(gameState, depth-1, alpha, beta, false);

                //INFO: undo lại combo sau khi minimax
                gameState.undoCombo(history, true);

                //INFO: điểm tốt nhất của combo
                maxEval = Math.max(maxEval, eval);
                //INFO: Cập nhật alpha nếu điểm là cao nhất
                alpha = Math.max(alpha, eval);

                //INFO: tỉa nhánh nếu xung đột (alpha >= beta)
                if(alpha >= beta)
                {
                    //INFO: Đếm 1 nhánh bị cắt
                    if(currentStats != null)
                    {
                        currentStats.incrementPruned();
                    }

                    //INFO: Đếm số combos còn lại bị bỏ qua (từ i+1 đến cuối)
                    int remainingCombos = combos.size() - i - 1;
                    if(currentStats != null && remainingCombos > 0)
                    {
                        currentStats.incrementCombosSkipped(remainingCombos);
                    }
                    break;
                }
            }

            return maxEval;
        }else // *player
        {
            double minEval = Double.MAX_VALUE;
            int playerAP = gameState.getPlayer().getActionPoints();
            List<List<Action>> combos = gameState.getPlayer().getCombos(playerAP);

            for(int i = 0; i < combos.size(); i++)
            {
                List<Action> combo = combos.get(i);

                List<MoveHistory> history = gameState.applyCombo(combo, false);
                if(history == null) continue;

                double eval = minimax(gameState, depth-1, alpha, beta, true);

                gameState.undoCombo(history, false);

                //INFO: điểm tệ nhất của combo player
                minEval = Math.min(minEval, eval);
                //INFO: Cập nhật beta nếu điểm là thấp nhất
                beta = Math.min(beta, eval);

                //INFO: tỉa nhánh nếu xung đột (alpha >= beta)
                if(alpha >= beta)
                {
                    //INFO: Đếm 1 nhánh bị cắt
                    if(currentStats != null)
                    {
                        currentStats.incrementPruned();
                    }

                    //INFO: Đếm số combos còn lại bị bỏ qua (từ i+1 đến cuối)
                    int remainingCombos = combos.size() - i - 1;
                    if(currentStats != null && remainingCombos > 0)
                    {
                        currentStats.incrementCombosSkipped(remainingCombos);
                    }
                    break;
                }
            }
            return minEval;
        }
    }

    public double minimaxNoAlphaBetaPrunning(GameState gameState, int depth, boolean isMax)
    {
        //INFO: Đếm node được đánh giá
        if(currentStats != null) currentStats.incrementNodes();

        //INFO: Base case
        if(depth == 0 || gameState.isOver()) return gameState.evaluateHeuristic();


        if(isMax) // *agent
        {
            double maxEval = Double.MIN_VALUE;
            int agentAP = gameState.getAgent().getActionPoints();

            //INFO: sinh các combo có thể từ action points hiện tại
            List<List<Action>> combos = gameState.getAgent().getCombos(agentAP);

            //INFO: thử để chọn combo có điểm tốt nhất
            for(List<Action> combo: combos)
            {
                //INFO: loại các combo dùng hết action points cho di chuyển
                if(isFullOfMovement(gameState, combo)) continue;

                //INFO: lưu lại trạng thái trước đó sau khi thực thi action
                List<MoveHistory> history = gameState.applyCombo(combo, true);
                if(history == null) continue; //NOTE: combo không apply được sẽ thử combo tiếp theo

                //INFO: minimax xuống depth tiếp theo
                double eval = minimaxNoAlphaBetaPrunning(gameState, depth-1, false);

                //INFO: undo lại combo sau khi minimax
                gameState.undoCombo(history, true);

                //INFO: điểm tốt nhất của combo
                maxEval = Math.max(maxEval, eval);
            }

            return maxEval;
        }else // *player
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

                //INFO: điểm tệ nhất của combo player
                minEval = Math.min(minEval, eval);
            }
            return minEval;
        }
    }

    /**
     ** Method để so sánh trực tiếp Minimax Standard vs Alpha-Beta Pruning
     ** Chỉ dùng để test/benchmark, không dùng trong game thực
     */
    public void compareMinimax(GameState gameState, Map map)
    {
        System.out.println("\n" + "=".repeat(80));
        System.out.println("BẮT ĐẦU SO SÁNH MINIMAX vs ALPHA-BETA PRUNING");
        System.out.println("=".repeat(80));

        //=========== Test Alpha-Beta Pruning ===============
        System.out.println("\n➤ Đang chạy Alpha-Beta Pruning...");
        GameState alphabetaGameState = new GameState(gameState.getPlayer(), gameState.getAgent(), map, false);
        MinimaxStatistics alphaBetaStats = new MinimaxStatistics(
            MinimaxStatistics.AlgorithmType.ALPHA_BETA_PRUNING,
            this.seeTheFuture
        );
        currentStats = alphaBetaStats;
        double alpha = Double.NEGATIVE_INFINITY;
        double beta = Double.POSITIVE_INFINITY;

        alphaBetaStats.startTimer(); //INFO: bắt đầu tính thời gian

        double alphaBetaScore = this.minimax(alphabetaGameState, this.seeTheFuture, alpha, beta, false);

        alphaBetaStats.stopTimer();//INFO: kết thúc tính thời gian

        alphaBetaStats.setBestScore(alphaBetaScore);
        alphaBetaStats.printStatistics();

        //======== Test Minimax Standard ===============
        System.out.println("\n➤ Đang chạy Minimax Standard...");
        GameState standardMinimaxGameState = new GameState(gameState.getPlayer(), gameState.getAgent(), map, false);
        MinimaxStatistics minimaxStats = new MinimaxStatistics(
            MinimaxStatistics.AlgorithmType.MINIMAX_STANDARD,
            this.seeTheFuture
        );
        currentStats = minimaxStats;
        minimaxStats.startTimer();

        double minimaxScore = this.minimaxNoAlphaBetaPrunning(standardMinimaxGameState, this.seeTheFuture, false);

        minimaxStats.stopTimer();
        minimaxStats.setBestScore(minimaxScore);
        minimaxStats.printStatistics();

        //INFO: So sánh
        minimaxStats.compareWith(alphaBetaStats);

        //INFO: Reset về Alpha-Beta cho game tiếp tục
        currentStats = null;
    }




    public Position getPos()
    {
        return pos;
    }

}

