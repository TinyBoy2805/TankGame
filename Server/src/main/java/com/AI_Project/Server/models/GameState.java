package com.AI_Project.Server.models;

import java.util.ArrayList;
import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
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
        // System.out.println(">>> GameState constructor - Player HP before copy: " + player.getHp());
        // System.out.println(">>> GameState constructor - Agent HP before copy: " + agent.getHp());
        this.player = new Player(player);
        this.agent  = new Agent(agent);
        // System.out.println(">>> GameState constructor - Player HP after copy: " + this.player.getHp());
        // System.out.println(">>> GameState constructor - Agent HP after copy: " + this.agent.getHp());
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
        // === Trọng số cho các thành phần heuristic ===
        // Mỗi thành phần đánh giá một khía cạnh khác nhau của trạng thái game
        double healthBonus = 7;       // HP - sống còn
        double combatBonus = 12;      // Combat - điều kiện thắng (ưu tiên cao nhất)
        double apBonus = 0;           // AP - tắt vì đã xử lý ở combo level
        double posBonus = 6.5;        // Vị trí - chiến thuật
        double obstacleBonus = 5;     // Cover - tăng từ 3 vì quan trọng

        double h_health = healthBonus * health_score(this);
        double h_combat = combatBonus * combat_score(this);
        double h_ap = apBonus * ap_score(this);
        double h_pos = posBonus * pos_score(this);
        double h_obstacle = obstacleBonus * obstacle_score(this);

        // === COMBO BONUS: thưởng khi đạt được vị trí bắn sau khi di chuyển ===
        double comboBonus = 0;

        Player player = this.getPlayer();
        Agent agent = this.getAgent();

        // Nếu sau khi di chuyển mà vào được tầm bắn thì tốt
        if (agent.isTargetInFireRange(player.getPos()))
        {
            comboBonus += 300;  // Đạt được vị trí có thể bắn
        }

        H = h_health + h_combat + h_ap + h_pos + h_obstacle + comboBonus;

        // DEBUG
        // System.out.printf("H: %.1f | HP: %.1f | Combat: %.1f | AP: %.1f | Pos: %.1f | Obs: %.1f | Combo: %.1f%n",
        //         H, h_health, h_combat, h_ap, h_pos, h_obstacle, comboBonus);
        return H;
    }


    private int health_score(GameState state)
    {
        int score = 0;

        int playerHP = state.getPlayer().getHp();
        int agentHP = state.getAgent().getHp();

        // === HP Differential: chênh lệch HP giữa Agent và Player ===
        int hpDiff = agentHP - playerHP;
        score += 15 * hpDiff;  // Mỗi điểm HP chênh lệch = 15 điểm score


        // === Đánh giá HP của Agent ===
        if (agentHP <= 20)
        {
            score -= 800;  // Nguy kịch - sắp chết
        }
        else if (agentHP <= 30)
        {
            score -= 400;  // HP thấp - cần cẩn thận
        }
        else if (agentHP <= 50)
        {
            score -= 100;  // Bị thương
        }
        else if (agentHP >= 80)
        {
            score += 300;  // Khỏe mạnh - có thể chơi aggressive
        }


        // === Đánh giá HP của Player (target) ===
        if (playerHP <= 20)
        {
            score += 1200;  // CƠ HỘI GIẾT - ưu tiên cao!
        }
        else if (playerHP <= 40)
        {
            score += 600;  // Địch bị thương nặng
        }
        else if (playerHP <= 60)
        {
            score += 300;  // Địch yếu đi
        }
        else if (playerHP >= 80)
        {
            score -= 200;  // Địch còn khỏe
        }

        // === Thưởng cho việc gây damage ===
        // HP của player càng thấp = đã gây damage nhiều = tốt
        int maxHP = 100;
        int damageDone = maxHP - playerHP;
        score += damageDone * 10;  // Mỗi điểm damage = 10 điểm


        // === Các trường hợp đặc biệt ===
        // Lợi thế HP rất lớn
        if (hpDiff >= 40)
        {
            score += 500;  // Đang áp đảo - có thể aggressive
        }
        // Bất lợi HP rất lớn
        else if (hpDiff <= -40)
        {
            score -= 600;  // Đang thua thiệt - cần defensive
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

        // === Invalid state - hai nhân vật chồng lên nhau ===
        if (distance == 0)
        {
            return -10000;  // Không hợp lệ!
        }

        // === BOUNDARY PENALTY: tránh đi ra rìa map ===
        int x = agentPos.getX();
        int y = agentPos.getY();
        int mapSize = 20;

        // Tính khoảng cách đến rìa gần nhất
        int distToEdge = Math.min(
            Math.min(x, mapSize - 1 - x),  // Khoảng cách đến rìa trái/phải
            Math.min(y, mapSize - 1 - y)   // Khoảng cách đến rìa trên/dưới
        );

        // Phạt khi ở gần rìa (dễ bị kẹt, ít lựa chọn di chuyển)
        if (distToEdge == 0)
        {
            score -= 1500;  // Ở sát rìa - rất tệ
        }
        else if (distToEdge == 1)
        {
            score -= 800;   // Gần rìa - tệ
        }
        else if (distToEdge == 2)
        {
            score -= 300;   // Hơi gần rìa
        }

        // Thưởng khi ở gần trung tâm map (lợi thế chiến thuật, nhiều lựa chọn)
        int centerX = mapSize / 2;
        int centerY = mapSize / 2;
        int distToCenter = Math.abs(x - centerX) + Math.abs(y - centerY);

        if (distToCenter <= 5)
        {
            score += 2000;  // Gần trung tâm = vị trí tốt
        }


        // === Khi HP thấp < 30: ưu tiên giữ khoảng cách an toàn ===
        if (agentHP < 30)
        {
            // Cần giữ xa player hơn tầm bắn để tránh bị phản công
            if (distance >= 5 && distance <= 7)
            {
                score += 800;  // Khoảng cách an toàn
            }
            else if (distance >= 4 && distance < 5)
            {
                score += 400;  // Cũng OK
            }
            else if (distance < 4)
            {
                score -= 500;  // Quá gần - nguy hiểm!
            }
            else if (distance > 7)
            {
                score -= 200;  // Hơi xa nhưng chấp nhận được (sống còn quan trọng hơn)
            }
        }
        // === Khi HP bình thường: tối ưu khoảng cách để combat ===
        else
        {
            // Khoảng cách lý tưởng = 3 (bằng tầm bắn tối đa)
            // Đứng đúng tầm bắn = có thể tấn công mà không quá gần

            if (distance == this.rangeLimit)  // distance = 3
            {
                score += 2000;  // Hoàn hảo! Đúng tầm bắn
            }
            else if (distance >= 1 && distance <= 2)  // distance = 1 hoặc 2
            {
                score += 500;  // Cũng OK - vẫn bắn được nhưng hơi gần
            }
            else if (distance == this.rangeLimit + 1)  // distance = 4
            {
                score -= 500;  // Hơi xa - giảm từ -1500 vì penalty cũ quá nặng
            }
            else if (distance >= 5 && distance <= 7)  // distance 5-7
            {
                score -= 800 - (distance - 4) * 100;  // Xa dần - phạt tăng dần
            }
            else if (distance > 7)  // distance > 7
            {
                score -= 2000;  // Quá xa - giảm từ -6000 vì penalty cũ quá nặng
                
                // Nếu HP đang advantage thì phạt thêm (đừng để địch chạy thoát)
                if (agentHP > playerHP + 20)
                {
                    score -= 1000;  // Đang thắng thế mà để xa quá
                }
            }

            // === Thưởng khi ở cùng hàng/cột với player ===
            // Cùng trục = dễ bắn hơn (không cần xoay nhiều)
            boolean onSameAxis = (playerPos.getX() == agentPos.getX()) || (playerPos.getY() == agentPos.getY());
            if (onSameAxis && distance == this.rangeLimit)
            {
                score += 1000;  // Vị trí hoàn hảo: đúng distance và đúng trục
            }
            else if (onSameAxis && distance < this.rangeLimit + 2)
            {
                score += 400;  // Cùng trục - có thể bắn được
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


        // === Kiểm tra xem có thể di chuyển + bắn trong lượt này không ===
        boolean canPositionToShoot = false;
        int movesNeeded = 0;

        if (!agentCanShoot && agentAP >= ActionCost.MOVE.cost + ActionCost.FIRE.cost)
        {
            // Kiểm tra xem có thể di chuyển đến vị trí bắn được không
            // Đơn giản: kiểm tra cùng hàng/cột và trong tầm di chuyển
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

        // Thưởng khi có thể setup và bắn trong cùng lượt
        if (canPositionToShoot)
        {
            score += 400;  // Có thể di chuyển + bắn trong lượt này!

            if (movesNeeded <= 1)
            {
                score += 300;  // Rất gần vị trí bắn
            }
        }


        // === Agent có thể bắn ===
        if (agentCanShoot)
        {
            score += 500;  // Vị trí tốt

            if (agentAP >= ActionCost.FIRE.cost)
            {
                // Kiểm tra line of sight có bị chặn không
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
                    score += 2000;  // Có thể bắn và line clear - ưu tiên RẤT CAO!

                    // Đánh giá chất lượng shot
                    int shotQuality = evaluateShotQuality(state, agentPos, playerPos);
                    score += shotQuality;

                    // === CƠ HỘI GIẾT: Ưu tiên cực cao khi player HP thấp ===
                    if (playerHP <= 20 && shotQuality > 0)
                    {
                        score += 5000;  // FINISH HIM! - tăng mạnh từ 1200
                    }
                    else if (playerHP <= 30 && agentAP >= ActionCost.FIRE.cost * 2)
                    {
                        score += 3000;  // Có thể bắn 2 phát để giết - mới thêm
                    }
                    else if (playerHP <= 50 && shotQuality > 0)
                    {
                        score += 600;  // Địch bị thương
                    }

                    // === MULTI-SHOT BONUS: thưởng khi dùng hết AP để bắn ===
                    // AP thấp sau khi bắn = TỐT (đã dùng AP để tấn công)
                    if (agentAP <= 1 && playerHP < 100)
                    {
                        score += 1500;  // Đã dùng gần hết AP để bắn!
                    }
                    else if (agentAP >= ActionCost.FIRE.cost * 2)
                    {
                        score += 600;  // Có thể bắn 2 phát

                        // Bonus thêm nếu player yếu (cơ hội double tap)
                        if (playerHP <= 50)
                        {
                            score += 400;  // Cơ hội bắn 2 phát để kết liễu!
                        }
                    }

                    // Lợi thế AP
                    if (agentAP > playerAP + 1)
                    {
                        score += 300;  // Có thể bắn nhiều hơn địch
                    }
                }
                else
                {
                    // Line of sight bị chặn - KHÔNG ĐƯỢC BẮN!
                    score -= 2000;  // Phạt nặng - đừng bắn vào tường!
                }
            }
            else
            {
                // Trong tầm bắn nhưng không đủ AP - lãng phí vị trí
                score -= 700;  // Tệ - nên giữ AP để bắn
            }
        }
        else
        {
            // === Chưa vào tầm bắn - đánh giá positioning ===
            int distance = manhattanDistance(agentPos, playerPos);

            // Phạt khi quá xa mà không có khả năng bắn
            if (distance > GameProperty.FIRE_RANGE.value + 3)
            {
                score -= 300;  // Quá xa khỏi combat
            }

            // Thưởng khi di chuyển về hướng có thể bắn
            if (isSameRow(agentPos, playerPos) || isSameColumn(agentPos, playerPos))
            {
                score += 200;  // Cùng trục - có thể bắn lượt sau
            }
        }


        // === Player có thể bắn lại Agent ===
        if (playerCanShoot)
        {
            score -= 200;  // Nguy hiểm (base penalty)

            if (playerAP >= ActionCost.FIRE.cost)
            {
                score -= 300;  // Có thể bị bắn

                // Khi HP thấp mà trong tầm địch = RẤT NGUY HIỂM
                if (agentHP < 30)
                {
                    score -= 800;  // Nguy kịch!
                }
                else if (agentHP < 50)
                {
                    score -= 200;  // Hơi nguy
                }

                // Player có nhiều AP hơn
                if (playerAP > agentAP)
                {
                    score -= 300;  // Địch có thể bắn nhiều hơn
                }
            }
        }


        // === Cả hai đều có thể bắn nhau (mutual fire range) ===
        if (agentCanShoot && playerCanShoot)
        {
            // Trade scenario - xét chênh lệch HP
            int hpDiff = agentHP - playerHP;

            if (hpDiff > 30)
            {
                score += 500;  // Có thể trade vì HP advantage lớn
            }
            else if (hpDiff > 10)
            {
                score += 200;  // HP hơn một chút - trade chấp nhận được
            }
            else if (hpDiff < -20)
            {
                score -= 400;  // HP thua - không nên trade
            }

            // Nếu HP khỏe thì aggressive hơn
            if (agentHP > 60 && agentAP >= playerAP)
            {
                score += 400;  // Lao vào combat!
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
