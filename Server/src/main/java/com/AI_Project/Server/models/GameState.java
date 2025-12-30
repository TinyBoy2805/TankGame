package com.AI_Project.Server.models;

import java.util.ArrayList;
import java.util.List;

public class GameState 
{

    public enum GameProperty
    {
        FIRE_RANGE(3);
        public final int value;

        private GameProperty(int value)
        {
            this.value = value;
        }
    }

    public enum Action 
    {
        MOVE_LEFT, MOVE_RIGHT, MOVE_UP, MOVE_DOWN, FIRE, END
    }

    public static enum ActionCost
    {
        MOVE(1),
        FIRE(2);

        public final int cost;

        private ActionCost(int cost) 
        {
            this.cost = cost;
        }
    }

    public static enum BulletDamage
    {
        NORMAL_BULLET(10);

        public final int dmg;
        private BulletDamage(int dmg)
        {
            this.dmg = dmg;
        }
    }



    private Player player;
    private Agent agent;
    private  Map map;
    private boolean isPlayerTurn;
    private int rangeLimit = GameProperty.FIRE_RANGE.value;

    public GameState(Player player, Agent agent, Map map, boolean isPlayerTurn)
    {
        System.out.println(">>> GameState constructor - Player HP before copy: " + player.getHp());
        System.out.println(">>> GameState constructor - Agent HP before copy: " + agent.getHp());
        this.player = new Player(player);
        this.agent  = new Agent(agent);
        System.out.println(">>> GameState constructor - Player HP after copy: " + this.player.getHp());
        System.out.println(">>> GameState constructor - Agent HP after copy: " + this.agent.getHp());
        this.map = map;
        this.isPlayerTurn = isPlayerTurn;
    }



    public List<MoveHistory> applyCombo(List<Action> combo, boolean applyToAgent)
    {
        List<MoveHistory> history = new ArrayList<>();

        for(Action action: combo)
        {
            MoveHistory mh;

            if(applyToAgent)
            {
                mh = this.agent.applyAction(action, this.map, this.player);
            }else
            {
                mh = this.player.applyAction(action, this.map, this.agent);
            }

            if(mh == null)
            {
                this.undoCombo(history, applyToAgent);
                return null;
            }

            history.add(mh);
        }
        return history;
    }


    public void undoCombo(List<MoveHistory> history, boolean applyToAgent)
    {
        for(int i = history.size()-1; i>=0; i--)
        {
            if(applyToAgent)
            {
                this.agent.undoAction(history.get(i), this.player);
            }else this.player.undoAction(history.get(i), this.agent);
        }
    }


    public boolean isOver()
    {
        return this.player.hp <= 0 || this.agent.hp <= 0;
    }

    public double evaluateHeuristic()
    {
        double H = 0;
        // === Weights theo priority ===
        double healthBonus = 7;       // Survival
        double combatBonus = 12;      // Win condition - HIGHEST PRIORITY NOW!
        double apBonus = 0;           // Resource
        double posBonus = 6.5;          // Positioning
        double obstacleBonus = 3;     // Tactical

        double h_health = healthBonus * health_score(this);
        double h_combat = combatBonus * combat_score(this);
        double h_ap = apBonus * ap_score(this);
        double h_pos = posBonus * pos_score(this);
        double h_obstacle = obstacleBonus * obstacle_score(this);
        
        // === COMBO BONUS: Reward tactical action sequences ===
        double comboBonus = 0;
        
        // Check if agent just did damage (successful fire)
        Player player = this.getPlayer();
        Agent agent = this.getAgent();
        
        // Bonus for maintaining shooting position after moving
        if (agent.isTargetInFireRange(player.getPos()))
        {
            comboBonus += 300;  // Achieved firing position
        }
        
        H = h_health + h_combat + h_ap + h_pos + h_obstacle + comboBonus;

        // DEBUG
        System.out.printf("H: %.1f | HP: %.1f | Combat: %.1f | AP: %.1f | Pos: %.1f | Obs: %.1f | Combo: %.1f%n",
                H, h_health, h_combat, h_ap, h_pos, h_obstacle, comboBonus);
        return H;
    }


    private int health_score(GameState state)
    {
        int score = 0;

        int playerHP = state.getPlayer().getHp();
        int agentHP = state.getAgent().getHp();

        // === HP Differential (core) ===
        int hpDiff = agentHP - playerHP;
        score += 15 * hpDiff;  // Increased weight - HP advantage is critical!


        // === Agent HP thresholds (gradual) ===
        if (agentHP <= 20)
        {
            score -= 800;  // Critical
        }
        else if (agentHP <= 30)
        {
            score -= 400;  // LUẬT 4: Low HP warning
        }
        else if (agentHP <= 50)
        {
            score -= 100;  // Wounded
        }
        else if (agentHP >= 80)
        {
            score += 300;  // Healthy - có thể aggressive
        }


        // === Player HP thresholds (gradual) ===
        if (playerHP <= 20)
        {
            score += 1200;  // CRITICAL KILL OPPORTUNITY - increased!
        }
        else if (playerHP <= 40)
        {
            score += 600;  // Target wounded - increased!
        }
        else if (playerHP <= 60)
        {
            score += 300;  // Target weakened - increased!
        }
        else if (playerHP >= 80)
        {
            score -= 200;  // Target strong
        }
        
        // === DAMAGE DEALT BONUS ===
        // Lower player HP = more damage dealt = better
        int maxHP = 100;
        int damageDone = maxHP - playerHP;
        score += damageDone * 10;  // DOUBLED: Strongly reward actual damage dealt!


        // === Special cases ===
        // Lợi thế HP cực lớn
        if (hpDiff >= 40)
        {
            score += 500;  // Dominance - có thể aggressive
        }
        // Bất lợi HP cực lớn
        else if (hpDiff <= -40)
        {
            score -= 600;  // Danger - cần defensive
        }

        return score;
    }

    private int pos_score(GameState state)
    {
        int score = 0;

        Position playerPos = state.getPlayer().getPos();
        Position agentPos = state.getAgent().getPos();
        int agentHP = state.getAgent().getHp();
        int playerHP = state.getPlayer().getHp();

        int distance = this.manhattanDistance(playerPos, agentPos);

        // === Invalid state ===
        if (distance == 0)
        {
            return -10000;  // Collision!
        }

        // === BOUNDARY PENALTY: Không đi ra rìa map ===
        int x = agentPos.getX();
        int y = agentPos.getY();
        int mapSize = 20;

        // Tính khoảng cách đến rìa gần nhất
        int distToEdge = Math.min(
            Math.min(x, mapSize - 1 - x),  // Distance to left/right edge
            Math.min(y, mapSize - 1 - y)   // Distance to top/bottom edge
        );

        // Penalty nặng khi ở rìa
        if (distToEdge == 0)
        {
            score -= 1500;  // Ở sát rìa = RẤT TỆ
        }
        else if (distToEdge == 1)
        {
            score -= 800;   // Gần rìa = TỆ
        }
        else if (distToEdge == 2)
        {
            score -= 300;   // Khá gần rìa
        }

        // Bonus khi ở center map (tactical advantage)
        int centerX = mapSize / 2;
        int centerY = mapSize / 2;
        int distToCenter = Math.abs(x - centerX) + Math.abs(y - centerY);

        if (distToCenter <= 5)
        {
            score += 2000;  // Near center = good tactical position
        }


        // === LUẬT 4: HP < 30 → prioritize distance ===
        if (agentHP < 30)
        {
            // Cần giữ khoảng cách an toàn (xa hơn fire range)
            if (distance >= 5 && distance <= 7)
            {
                score += 800;  // Safe distance
            }
            else if (distance >= 4 && distance < 5)
            {
                score += 400;  // OK distance
            }
            else if (distance < 4)
            {
                score -= 500;  // TOO CLOSE - nguy hiểm!
            }
            else if (distance > 7)
            {
                score -= 200;  // Quá xa nhưng chấp nhận được (sống còn)
            }
        }
        // === Normal HP: optimal combat distance ===
        else
        {
            // LUẬT MỚI: Khoảng cách tối ưu = 3 (tầm bắn tối đa)
            // Không được quá gần (< 3) và không được quá xa (> 3)

            if (distance == this.rangeLimit)  // Distance = 3
            {
                score += 2000;  // PERFECT! Sweet spot - tăng mạnh từ 800
            }
            else if (distance == this.rangeLimit - 1)  // Distance = 2
            {
                score += 800;  // OK nhưng hơi gần, khuyến khích lùi ra
            }
            else if (distance == this.rangeLimit + 1)  // Distance = 4
            {
                score -= 1500;  // Hơi xa - penalty nặng để khuyến khích tiến vào
            }
            else if (distance == 1)
            {
                score -= 2000;  // QUÁ GẦN - RẤT NGUY HIỂM! Tăng penalty từ -300
            }
            else if (distance > this.rangeLimit + 1 && distance <= this.rangeLimit + 3)
            {
                score -= 3500;  // Xa - penalty rất nặng (tăng từ 2500)
                score -= (distance - this.rangeLimit) * 900;  // Penalty tăng theo distance (tăng từ 600)
            }
            else if (distance > this.rangeLimit + 3)
            {
                score -= 6000;  // QUÁ XA - EXTREME penalty (tăng từ 4000)
                score -= (distance - this.rangeLimit) * 1200;  // Penalty cực nặng (tăng từ 800)

                // CRITICAL: Nếu quá xa và HP đang advantage → push harder
                if (agentHP > playerHP + 20)
                {
                    score -= 3000;  // Tăng từ 2000 - Don't let player escape!
                }
            }

            // === ALIGNMENT BONUS: Reward being on same row/column ===
            // Giúp Agent dễ bắn hơn (không cần xoay nhiều)
            boolean onSameAxis = (playerPos.getX() == agentPos.getX()) || (playerPos.getY() == agentPos.getY());
            if (onSameAxis && distance == this.rangeLimit)
            {
                score += 1000;  // PERFECT POSITION: đúng distance và đúng trục
            }
            else if (onSameAxis && distance < this.rangeLimit + 2)
            {
                score += 400;  // On same axis - có thể bắn được
            }
        }

        return score;
    }


    private int ap_score(GameState state)
    {
        int score = 0;

        Player player = state.getPlayer();
        Agent agent = state.getAgent();

        int playerAP = player.getActionPoints();
        int agentAP = agent.getActionPoints();

        // === AP differential (core) ===
        int apDiff = agentAP - playerAP;
        score += apDiff * 40;  // Tăng từ 7 → 40


        // === Agent AP thresholds ===
        Position playerPos = player.getPos();
        boolean inFireRange = agent.isTargetInFireRange(playerPos);
        
        if (agentAP == 0)
        {
            score -= 200;  // No actions available

            if (playerAP > 0)
            {
                score -= 300;  // Enemy có AP, mình không
            }
            
            // BONUS: If AP = 0 and was in fire range, means we used AP to attack!
            if (inFireRange)
            {
                score += 2000;  // HUGE BONUS: Used all AP aggressively!
            }
        }
        else if (agentAP >= ActionCost.FIRE.cost)
        {
            // Agent still has AP to fire
            if (inFireRange)
            {
                // IN RANGE but didn't fire? HUGE PENALTY!
                score -= 1500;  // Should have fired!
            }
            else
            {
                score += 150;  // OK to have AP if not in range yet
            }
        }
        else if (agentAP == 1 && inFireRange)
        {
            // Used AP to fire (have 1 left, can't fire again)
            score += 1500;  // REWARD: Fired until out of AP!
        }


        // === LUẬT 3: Đảm bảo reserve AP cho combat ===
        if (inFireRange && agentAP < ActionCost.FIRE.cost && agentAP > 0)
        {
            score -= 600;  // VI PHẠM LUẬT 3: trong tầm bắn nhưng không đủ AP!
        }
        
        // Removed: Penalty for wasting AP
        // This should be handled by combo selection filter, not heuristic

        // Khuyến khích giữ AP flexibility (only when NOT in fire range)
        if (!inFireRange && agentAP >= 2)
        {
            score += 100;  // Flexible
        }


        // === Player AP evaluation ===
        if (playerAP >= ActionCost.FIRE.cost)
        {
            score -= 100;  // Enemy có thể bắn
        }

        return score;
    }


    private int combat_score(GameState state)
    {
        int score = 0;

        Player player = state.getPlayer();
        Agent agent = state.getAgent();

        Position playerPos = player.getPos();
        Position agentPos = agent.getPos();

        int agentHP = agent.getHp();
        int playerHP = player.getHp();
        int agentAP = agent.getActionPoints();
        int playerAP = player.getActionPoints();

        boolean agentCanShoot = agent.isTargetInFireRange(playerPos);
        boolean playerCanShoot = player.isTargetInFireRange(agentPos);
        
        
        // === TACTICAL: Check if agent CAN position to shoot ===
        boolean canPositionToShoot = false;
        int movesNeeded = 0;
        
        if (!agentCanShoot && agentAP >= ActionCost.MOVE.cost + ActionCost.FIRE.cost)
        {
            // Check if agent can move to shooting position
            // Simplified: check if on same row/column and within movement range
            int distance = manhattanDistance(agentPos, playerPos);
            
            if (isSameRow(agentPos, playerPos) || isSameColumn(agentPos, playerPos))
            {
                if (distance <= GameProperty.FIRE_RANGE.value + agentAP)
                {
                    canPositionToShoot = true;
                    movesNeeded = Math.max(0, distance - GameProperty.FIRE_RANGE.value);
                }
            }
        }
        
        // Bonus for being able to setup shot
        if (canPositionToShoot)
        {
            score += 400;  // Can move + shoot this turn!
            
            if (movesNeeded <= 1)
            {
                score += 300;  // Very close to shooting position
            }
        }


        // === Agent có thể bắn ===
        if (agentCanShoot)
        {
            score += 500;  // Good position

            // LUẬT 1: BUỘC phải bắn khi đủ điều kiện VÀ line of sight clear
            if (agentAP >= ActionCost.FIRE.cost)
            {
                // Kiểm tra line of sight trước
                boolean lineOfSightClear = true;
                Position[] obstacles = this.map.getTerrain();
                for (Position obstacle : obstacles)
                {
                    if (isPointBetween(agentPos, playerPos, obstacle))
                    {
                        lineOfSightClear = false;
                        break;
                    }
                }
                
                if (lineOfSightClear)
                {
                    score += 2000;  // Tăng từ 1000: CAN SHOOT AND LINE CLEAR - VERY HIGH PRIORITY!

                    // Evaluate shot quality
                    int shotQuality = evaluateShotQuality(state, agentPos, playerPos);
                    score += shotQuality;

                    // Finish kill bonus
                    if (playerHP <= 30 && shotQuality > 0)
                    {
                        score += 1200;  // KILL OPPORTUNITY!
                    }
                    else if (playerHP <= 50 && shotQuality > 0)
                    {
                        score += 600;  // Target wounded
                    }

                    // === MULTI-SHOT BONUS: Reward USING AP for shots ===
                    // LOW AP after shooting = GOOD (used AP to attack)
                    if (agentAP <= 1 && playerHP < 100)
                    {
                        score += 1500;  // Used almost all AP to shoot - EXCELLENT!
                    }
                    else if (agentAP >= ActionCost.FIRE.cost * 2)
                    {
                        score += 600;  // Can shoot TWICE - good potential
                        
                        // Extra bonus if player is wounded (finish them!)
                        if (playerHP <= 50)
                        {
                            score += 400;  // Double tap opportunity!
                        }
                    }
                    
                    // AP advantage
                    if (agentAP > playerAP + 1)
                    {
                        score += 300;  // Có thể bắn nhiều lần
                    }
                }
                else
                {
                    // Line of sight BỊ CHẶN - KHÔNG ĐƯỢC BẮN!
                    score -= 2000;  // HEAVY PENALTY - đừng bắn vào tường!
                }
            }
            else
            {
                // Trong tầm bắn NHƯNG không đủ AP
                // Vi phạm LUẬT 3!
                score -= 700;  // BAD - wasted position
            }
        }
        else
        {
            // === NOT in fire range - evaluate positioning ===
            int distance = manhattanDistance(agentPos, playerPos);
            
            // Penalty for being far without ability to shoot
            if (distance > GameProperty.FIRE_RANGE.value + 3)
            {
                score -= 300;  // Too far from combat
            }
            
            // Bonus for moving toward shooting alignment
            if (isSameRow(agentPos, playerPos) || isSameColumn(agentPos, playerPos))
            {
                score += 200;  // On same axis - can potentially shoot next turn
            }
        }


        // === Player có thể bắn lại ===
        if (playerCanShoot)
        {
            score -= 200;  // Giảm từ 300: Danger (base penalty)

            if (playerAP >= ActionCost.FIRE.cost)
            {
                score -= 300;  // Giảm từ 400: Can be shot

                // LUẬT 4: HP < 30 trong tầm địch = NGUY HIỂM
                if (agentHP < 30)
                {
                    score -= 800;  // CRITICAL DANGER - giữ nguyên
                }
                else if (agentHP < 50)
                {
                    score -= 200;  // Giảm từ 300
                }

                // Player có AP advantage
                if (playerAP > agentAP)
                {
                    score -= 300;  // Giảm từ 400: Enemy có thể bắn trước
                }
            }
        }


        // === Mutual fire range (cả 2 đều có thể bắn) ===
        if (agentCanShoot && playerCanShoot)
        {
            // Trade scenario - xét HP differential
            int hpDiff = agentHP - playerHP;

            if (hpDiff > 30)
            {
                score += 500;  // Tăng từ 300: Có thể trade vì HP advantage
            }
            else if (hpDiff > 10)
            {
                score += 200;  // Thêm: Slight HP advantage - acceptable trade
            }
            else if (hpDiff < -20)
            {
                score -= 400;  // Không nên trade
            }
            
            // AGGRESSIVE: Nếu HP healthy, ưu tiên combat hơn
            if (agentHP > 60 && agentAP >= playerAP)
            {
                score += 400;  // PUSH FOR COMBAT!
            }
        }

        return score;
    }



    private int obstacle_score(GameState state)
    {
        int score = 0;

        Player player = state.getPlayer();
        Agent agent = state.getAgent();
        Position agentPos = agent.getPos();
        Position playerPos = player.getPos();
        Position[] obstacles = this.map.getTerrain();

        int agentHP = agent.getHp();

        // === Count nearby obstacles ===
        int nearbyCount = 0;
        for (Position obstacle : obstacles)
        {
            if (agent.isNearby(obstacle))
            {
                nearbyCount++;
            }
        }


        // === Evaluate cover quality ===
        if (nearbyCount == 0)
        {
            score -= 150;  // Giảm từ 300: No cover (không quá nghiêm trọng)

            if (agentHP < 50)
            {
                score -= 200;  // Giảm từ 300: No cover khi HP thấp
            }
        }
        else if (nearbyCount >= 1 && nearbyCount <= 3)
        {
            score += 300;  // Giảm từ 400: Good cover (không quá cao)

            // Cover blocking player's shot?
            boolean hasCoverBetween = false;
            for (Position obs : obstacles)
            {
                if (isPointBetween(playerPos, agentPos, obs))
                {
                    hasCoverBetween = true;
                    break;
                }
            }

            if (hasCoverBetween)
            {
                score += 200;  // Giảm từ 300: Cover protecting us
            }
        }
        else if (nearbyCount >= 4)
        {
            score -= 150;  // Giảm từ 200: Too many obstacles

            // Check if trapped
            int escapeRoutes = countEscapeRoutes(agentPos, obstacles);
            if (escapeRoutes <= 1)
            {
                score -= 400;  // Giảm từ 600: TRAPPED (vẫn nghiêm trọng nhưng ko quá)
            }
        }

        return score;
    }

    private int countEscapeRoutes(Position pos, Position[] obstacles)
    {
        int routes = 0;
        int[][] directions = {{0,1}, {1,0}, {0,-1}, {-1,0}};

        for (int[] dir : directions)
        {
            Position adjacent = new Position(
                    pos.getX() + dir[0],
                    pos.getY() + dir[1]
            );

            // Check if valid and not blocked
            boolean blocked = false;
            for (Position obs : obstacles)
            {
                if (obs.getX() == adjacent.getX() && obs.getY() == adjacent.getY())
                {
                    blocked = true;
                    break;
                }
            }

            if (!blocked && this.map.isValidPosition(adjacent))
            {
                routes++;
            }
        }

        return routes;
    }

    private boolean isPointBetween(Position start, Position end, Position point)
    {
        int sx = start.getX(), sy = start.getY();
        int ex = end.getX(), ey = end.getY();
        int px = point.getX(), py = point.getY();
        
        // Same row (horizontal line) - check start and end first
        if (sy == ey && py == sy)
        {
            int minX = Math.min(sx, ex);
            int maxX = Math.max(sx, ex);
            return px > minX && px < maxX;  // Strictly between
        }
        
        // Same column (vertical line) - check start and end first
        if (sx == ex && px == sx)
        {
            int minY = Math.min(sy, ey);
            int maxY = Math.max(sy, ey);
            return py > minY && py < maxY;  // Strictly between
        }

        return false;  // Not on same axis
    }

    private int evaluateShotQuality(GameState state, Position shooterPos, Position targetPos)
    {
        int score = 0;

        Position[] obstacles = this.map.getTerrain();
        int agentHP = state.getAgent().getHp();
        int playerHP = state.getPlayer().getHp();

        // === Check line of sight - ĐÂY LÀ YẾU TỐ QUAN TRỌNG NHẤT! ===
        boolean blocked = false;
        int obstacleCount = 0;

        for (Position obstacle : obstacles)
        {
            if (isPointBetween(shooterPos, targetPos, obstacle))
            {
                blocked = true;
                obstacleCount++;
            }
        }

        if (blocked)
        {
            // TĂNG MẠNH PENALTY - TUYỆT ĐỐI KHÔNG BẮN KHI BỊ CHẶN!
            return -10000 - (obstacleCount * 5000);  // Tăng từ -800 và -200
        }


        // === Distance quality (chỉ khi line clear) ===
        int distance = this.manhattanDistance(shooterPos, targetPos);

        // Ưu tiên distance = 3 (tầm bắn tối đa)
        if (distance == 3)
        {
            score += 1000;  // PERFECT - tầm bắn tối đa
        }
        else if (distance == 2)
        {
            score += 600;  // Good - hơi gần
        }
        else if (distance == 1)
        {
            score += 200;  // OK - rất gần (risky)
        }
        else if (distance > 3)
        {
            return -5000;  // Out of range - không nên xảy ra
        }


        // === Alignment bonus (must match firing direction) ===
        boolean aligned = false;
        Agent agent = state.getAgent();
        
        switch (agent.getForth())
        {
            case NORTH:
            case SOUTH:
                aligned = isSameColumn(shooterPos, targetPos);
                break;
            case EAST:
            case WEST:
                aligned = isSameRow(shooterPos, targetPos);
                break;
        }
        
        if (aligned)
        {
            score += 800;  // Tăng từ 400: Easy shot (correct alignment with facing direction)
        }
        else
        {
            score -= 200;  // Cần xoay - hơi phức tạp
        }


        // === Kill potential ===
        if (playerHP <= 20)
        {
            score += 1500;  // Tăng từ 800: Can finish!
        }
        else if (playerHP <= 40)
        {
            score += 800;  // Tăng từ 500
        }
        else if (playerHP <= 60)
        {
            score += 400;  // Tăng từ 200: Target slightly wounded
        }


        // === Safety consideration (LUẬT 4) ===
        if (agentHP < 30)
        {
            // Chỉ bắn nếu an toàn
            if (distance < 3)
            {
                score -= 500;  // Tăng từ 300: Too close when low HP
            }
        }
        
        
        // === CLEAR SHOT BONUS ===
        // Nếu không có obstacle và alignment tốt → bonus lớn
        if (!blocked && aligned && distance >= 2 && distance <= 3)
        {
            score += 1200;  // PERFECT SHOT - clear, aligned, good distance
        }

        return score;
    }

    private int manhattanDistance(Position a, Position b)
    {
        return Math.abs(a.getX() - b.getX()) + Math.abs(a.getY() - b.getY());
    }

    public static boolean isSameRow(Position pos1, Position pos2)
    {
        boolean isSameRow = pos1.getY() == pos2.getY();
        return isSameRow;
    }

    public static boolean isSameColumn(Position pos1, Position pos2)
    {
        boolean isSameColumn = pos1.getX() == pos2.getX();
        return isSameColumn;
    }


    public Player getPlayer() 
    {
        return player;
    }

    public Agent getAgent() 
    {
        return agent;
    }

    

}
