# 🎮 AI Tank Game

<div align="center">

![Version](https://img.shields.io/badge/version-1.0-blue.svg)
![Status](https://img.shields.io/badge/status-65--70%25%20complete-yellow.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**Một game chiến thuật theo lượt với AI thông minh sử dụng thuật toán Minimax**

[Tính Năng](#-tính-năng) • [Cài Đặt](#-cài-đặt) • [Hướng Dẫn Chơi](#-hướng-dẫn-chơi) • [Tech Stack](#-tech-stack) • [Cấu Trúc](#-cấu-trúc-project)

</div>

---

## 📖 Giới Thiệu

AI Tank Game là một turn-based strategy game nơi bạn đối đầu với AI được điều khiển bởi thuật toán **Minimax với Alpha-Beta Pruning**. Game diễn ra trên bản đồ lưới 20x20 với nhiều chướng ngại vật, yêu cầu bạn phải suy nghĩ chiến thuật để đánh bại đối thủ AI thông minh.

### 🎯 Đặc Điểm Nổi Bật

- **AI Thông Minh**: Sử dụng Minimax depth 4 với 5 heuristics evaluation khác nhau
- **Gameplay Chiến Thuật**: Hệ thống Action Points, line-of-sight, và cover mechanics
- **Visual Đẹp Mắt**: Desert theme với animations mượt mà và particle effects
- **Kiến Trúc Tốt**: Client-Server architecture với REST API

---

## ✨ Tính Năng

### Đã Hoàn Thành

- ✅ **Turn-Based Gameplay**: Hệ thống lượt chơi với Action Points (AP)
- ✅ **AI Opponent**: Minimax algorithm với Alpha-Beta pruning (depth 4)
- ✅ **Combat System**: Fire range 3 tiles, line-of-sight, 10 damage/shot
- ✅ **Movement System**: Grid-based 20x20, 4-directional movement
- ✅ **Obstacles**: 52 chướng ngại vật tạo terrain chiến thuật
- ✅ **Animations**: Movement, shooting, damage effects, afterimage trails
- ✅ **UI/UX**: HP bars, AP stars, turn indicators, game over screens
- ✅ **Win/Loss System**: Victory, Defeat, và Draw conditions
- ✅ **Restart**: Chơi lại game bất cứ lúc nào

### Đang Phát Triển

- 🚧 Shield system (placeholder đã có)
- 🚧 Mana system với special abilities
- 🚧 Sound effects và music
- 🚧 More particle effects
- 🚧 Tutorial mode

---

## 🎮 Hướng Dẫn Chơi

### Cách Chơi

1. **Di Chuyển**: Sử dụng các nút mũi tên (↑ ↓ ← →) để di chuyển
   - Mỗi lần di chuyển tiêu tốn **1 AP**
   - Bạn có **5 AP** mỗi lượt

2. **Bắn**: Click nút **ATTACK** (hoặc hover để xem fire range)
   - Mỗi phát bắn tiêu tốn **2 AP**
   - Gây **10 damage**
   - Fire range: **3 tiles** (chỉ bắn theo đường thẳng)
   - Phải quay mặt về hướng mục tiêu

3. **Kết Thúc Lượt**: Click **END TURN** khi đã xong
   - Lượt sẽ tự động kết thúc khi hết AP

4. **Chiến Thắng**: Hạ HP của AI xuống 0 trước khi bạn chết

### Mẹo Chiến Thuật

- 🛡️ **Sử dụng cover**: Đứng sau chướng ngại vật để chặn đạn AI
- 🎯 **Kiểm soát khoảng cách**: Giữ khoảng cách 3 tiles (optimal fire range)
- 💡 **Quản lý AP**: Cân bằng giữa di chuyển và bắn
- 🔄 **Dự đoán AI**: AI ưu tiên shooting và giữ distance = 3
- ⚠️ **Tránh edges**: AI sẽ penalty nặng nếu bạn ở edges

---

## 🛠️ Tech Stack

### Frontend
- **TypeScript** - Type-safe JavaScript
- **Phaser 3** (v3.90.0) - Game engine
- **Vite** - Fast build tool
- **Axios** - HTTP client

### Backend
- **Java 24** - Programming language
- **Spring Boot 3.5.6** - Web framework
- **Maven** - Build tool

### Algorithms
- **Minimax** với **Alpha-Beta Pruning** (depth 4)
- **Heuristic Evaluation** (5 weighted functions)
- **Recursive Combo Generation** (backtracking)

---

## 📦 Cài Đặt

### Yêu Cầu

- **Node.js** >= 18.x
- **Java** >= 24
- **Maven** >= 3.6
- **npm** hoặc **pnpm**

### Bước 1: Clone Repository

```bash
git clone <repository-url>
cd AI_Project
```

### Bước 2: Setup Backend

```bash
cd Server

# Build và chạy Spring Boot
mvn spring-boot:run
```

Backend sẽ chạy tại: `http://localhost:8080`

### Bước 3: Setup Frontend

```bash
cd Client

# Cài đặt dependencies
npm install
# hoặc
pnpm install

# Chạy development server
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:5173`

### Bước 4: Chơi Game

Mở trình duyệt và truy cập: **http://localhost:5173**

---

## 🏗️ Cấu Trúc Project

```
AI_Project/
├── Client/                      # Frontend (Phaser 3 + TypeScript)
│   ├── src/
│   │   ├── main.ts              # Entry point
│   │   ├── scenes/              # Game scenes
│   │   │   ├── MainScene.ts     # Core game logic (1052 lines)
│   │   │   ├── AnimationManager.ts  # Animations (905 lines)
│   │   │   ├── UIScene.ts       # Stats display
│   │   │   ├── ButtonScene.ts   # Controls
│   │   │   └── GameOverScene.ts # Victory/Defeat
│   │   ├── managers/            # Game managers
│   │   └── types/               # TypeScript types
│   └── public/imgs/             # Game assets
│
└── Server/                      # Backend (Spring Boot + Java)
    └── src/main/java/com/AI_Project/Server/
        ├── controller/          # REST API endpoints
        ├── services/            # Business logic
        └── models/              # Game models
            ├── Game.java        # Singleton game manager
            ├── GameState.java   # AI simulation (906 lines)
            ├── Agent.java       # AI agent (571 lines)
            ├── Player.java      # Player model
            └── state/           # State pattern
```

---

## 🎯 Game Mechanics

### Action Points (AP) System

| Action | AP Cost |
|--------|---------|
| Movement | 1 AP |
| Fire | 2 AP |
| Starting AP | 5 AP/turn |

### Combat System

| Attribute | Value | Note |
|-----------|-------|------|
| Fire Range | 3 tiles | Straight lines only |
| Bullet Damage | 10 HP | Per shot |
| Starting HP | 100 | Both player & agent |
| Line-of-Sight | Required | Obstacles block bullets |

### Win Conditions

- **Player Win**: Agent HP ≤ 0
- **Agent Win**: Player HP ≤ 0  
- **Draw**: Both HP ≤ 0

---

## 🤖 AI Algorithm

### Minimax với Alpha-Beta Pruning

```
Depth: 4 moves ahead
Branching: All possible AP combinations
Optimization: Alpha-Beta pruning cuts unnecessary branches
```

### Heuristic Evaluation Function

```
Total Score (H) = 
    healthBonus(7.0) × health_score
  + combatBonus(12.0) × combat_score
  + posBonus(6.5) × pos_score
  + obstacleBonus(3.0) × obstacle_score
  + apBonus(0.0) × ap_score
  + comboBonus
```

### AI Behavior Patterns

- 🔴 **Aggressive** khi HP advantage > 30
- 🟢 **Defensive** khi HP < 30
- 🎯 Ưu tiên **shooting** hơn movement
- 📏 Prefer **distance = 3** (optimal fire range)
- 🚫 Tránh **map edges** (heavy penalties)
- ⚡ **Massive bonus** cho killing player

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/map` | Lấy map obstacles |
| GET | `/player` | Lấy player stats |
| GET | `/agent` | Lấy agent stats |
| POST | `/input` | Player di chuyển |
| POST | `/fire` | Player bắn |
| POST | `/end` | Kết thúc player turn |
| POST | `/movements` | Lấy AI actions |
| GET | `/game-status` | Check game state |
| POST | `/reset` | Restart game |

### Example Usage

```javascript
// Player Movement
POST http://localhost:8080/input
Body: { "direction": "UP" }

// Player Fire
POST http://localhost:8080/fire

// End Turn
POST http://localhost:8080/end

// Get AI Actions
POST http://localhost:8080/movements
Response: ["MOVE_UP", "MOVE_UP", "FIRE"]
```

---

## 🏗️ Build Production

### Frontend Build

```bash
cd Client
npm run build
# Output: Client/dist/
```

### Backend Build

```bash
cd Server
mvn clean package
# Output: Server/target/Server-0.0.1-SNAPSHOT.jar

# Run JAR
java -jar Server/target/Server-0.0.1-SNAPSHOT.jar
```

---

## 🗺️ Roadmap

### Phase 1: Critical Fixes 🔴
- [ ] Fix animation direction bug
- [ ] Fix validation bug
- [ ] Implement agent fire animation
- [ ] Code cleanup

### Phase 2: Core Features 🟡
- [x] Win/Loss system
- [x] Restart functionality
- [ ] Shield system
- [ ] Mana system với special abilities

### Phase 3: Configuration ⚪
- [ ] GameConfig files
- [ ] Refactor duplicate code
- [ ] Improve error handling

### Phase 4: Polish ✨
- [ ] Sound effects và music
- [ ] Better particle effects
- [ ] UI animations
- [ ] Camera controls
- [ ] Tutorial mode

### Phase 5: Testing 🧪
- [ ] Unit tests
- [ ] Integration tests
- [ ] Performance optimization

### Phase 6: Documentation 📚
- [ ] JavaDoc/TSDoc
- [ ] API documentation (Swagger)
- [ ] Architecture diagrams

### Phase 7: Advanced (Optional) 🚀
- [ ] Difficulty levels
- [ ] Multiplayer (WebSocket)
- [ ] Map editor
- [ ] Character classes
- [ ] Campaign mode
- [ ] Leaderboards

---

## 🐛 Known Issues

1. **Animation Bug**: Agent movement direction logic is inverted
2. **Validation Bug**: Fire cost validation checks damage instead of AP
3. **Missing Animation**: Agent fire animation not implemented in AnimationManager

---

## 🤝 Contributing

Contributions are welcome! Vui lòng tạo pull request hoặc mở issue để báo bug/đề xuất tính năng.

---

## 📝 License

MIT License - Xem [LICENSE](LICENSE) file để biết thêm chi tiết.

---

## 👨‍💻 Author

Được phát triển với ❤️ bởi AI_Project Team

---

## 📸 Screenshots

> TODO: Thêm screenshots của gameplay

---

## 🙏 Acknowledgments

- **Phaser 3** - Amazing game engine
- **Spring Boot** - Powerful web framework
- **Minimax Algorithm** - Classic game theory approach

---

<div align="center">

**[⬆ Về đầu trang](#-ai-tank-game)**

Made with ❤️ and ☕

</div>
