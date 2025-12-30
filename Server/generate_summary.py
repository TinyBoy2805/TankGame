from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def add_heading_with_color(doc, text, level, color_rgb):
    """Add a colored heading"""
    heading = doc.add_heading(text, level)
    for run in heading.runs:
        run.font.color.rgb = RGBColor(*color_rgb)
    return heading

def add_colored_paragraph(doc, text, color_rgb=None, bold=False, size=None):
    """Add a colored paragraph"""
    p = doc.add_paragraph()
    run = p.add_run(text)
    if color_rgb:
        run.font.color.rgb = RGBColor(*color_rgb)
    if bold:
        run.bold = True
    if size:
        run.font.size = Pt(size)
    return p

def add_code_block(doc, code, language="java"):
    """Add a code block with monospace font and background"""
    p = doc.add_paragraph()
    run = p.add_run(code)
    run.font.name = 'Consolas'
    run.font.size = Pt(9)
    
    # Set background color (light gray)
    shading_elm = OxmlElement('w:shd')
    shading_elm.set(qn('w:fill'), 'F0F0F0')
    p._element.get_or_add_pPr().append(shading_elm)
    
    return p

def add_box(doc, title, content, color_rgb):
    """Add a highlighted box"""
    p = doc.add_paragraph()
    
    # Add border
    pPr = p._element.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    
    for border_name in ['top', 'left', 'bottom', 'right']:
        border = OxmlElement(f'w:{border_name}')
        border.set(qn('w:val'), 'single')
        border.set(qn('w:sz'), '12')
        border.set(qn('w:space'), '4')
        border.set(qn('w:color'), '%02x%02x%02x' % color_rgb)
        pBdr.append(border)
    
    pPr.append(pBdr)
    
    # Add shading
    shading = OxmlElement('w:shd')
    light_color = tuple(min(c + 40, 255) for c in color_rgb)
    shading.set(qn('w:fill'), '%02x%02x%02x' % light_color)
    pPr.append(shading)
    
    # Add content
    run = p.add_run(f"{title}\n{content}")
    run.bold = True
    run.font.size = Pt(11)
    
    return p

# Create document
doc = Document()

# Title
title = doc.add_heading('BÁO CÁO TỔNG HỢP - GAME AI AGENT FIX', 0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
for run in title.runs:
    run.font.color.rgb = RGBColor(0, 51, 153)  # Dark blue

# Date
date_p = doc.add_paragraph('Ngày: 26/12/2025')
date_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
date_p.runs[0].font.color.rgb = RGBColor(128, 128, 128)

doc.add_page_break()

# ============ SECTION 1: OVERVIEW ============
add_heading_with_color(doc, '1. TỔNG QUAN DỰ ÁN', 1, (0, 102, 204))

add_colored_paragraph(doc, 'Thông tin cơ bản:', (0, 0, 0), bold=True, size=12)
doc.add_paragraph('• Backend: Java Spring Boot (Maven)', style='List Bullet')
doc.add_paragraph('• Map: 20x20 grid-based', style='List Bullet')
doc.add_paragraph('• AI Algorithm: Minimax với Alpha-Beta Pruning', style='List Bullet')
doc.add_paragraph('• Action Points (AP): Max 5 AP/turn', style='List Bullet')
doc.add_paragraph('• FIRE cost: 2 AP, MOVE cost: 1 AP', style='List Bullet')
doc.add_paragraph('• Fire range: 3 tiles (cùng trục và đúng hướng)', style='List Bullet')
doc.add_paragraph('• Damage: 5 HP/shot, Starting HP: 100', style='List Bullet')

add_box(doc, '⚠️ VẤN ĐỀ CHÍNH', 
        'Agent KHÔNG BẮN player dù có cơ hội - chỉ di chuyển rồi END turn.\nAgent không "thiện chiến", miss nhiều cơ hội tấn công, không thể thắng player.', 
        (255, 0, 0))

doc.add_page_break()

# ============ SECTION 2: BUGS FOUND ============
add_heading_with_color(doc, '2. CÁC BUG ĐÃ PHÁT HIỆN', 1, (204, 0, 0))

# Bug 1
add_heading_with_color(doc, '2.1. Bug Direction Update (ĐÃ FIX)', 2, (255, 102, 0))

add_colored_paragraph(doc, 'Vấn đề:', (255, 0, 0), bold=True)
doc.add_paragraph('Agent cập nhật hướng quay (forth) TRƯỚC khi kiểm tra move có hợp lệ không.')
doc.add_paragraph('→ Nếu move thất bại, hướng vẫn bị thay đổi → FIRE sai hướng.')

add_colored_paragraph(doc, 'Code LỖI (makeMove trong Stats.java):', (0, 0, 0), bold=True)
add_code_block(doc, '''// BAD CODE
switch(action) {
    case MOVE_UP:
        if(y > 0) y -= 1;
        this.forth = Direction.NORTH;  // ❌ Update trước
        break;
}

if(map.canMoveTo(new Position(x, y), targetPos)) {
    this.pos.setX(x);
    this.pos.setY(y);
    this.actionPoints--;
    return true;
}
return false;  // Move fail nhưng forth đã đổi!''')

add_colored_paragraph(doc, 'Giải pháp:', (0, 153, 0), bold=True)
add_code_block(doc, '''// FIXED CODE - Agent.java:makeMove()
Direction newDirection = this.forth;  // Giữ direction cũ

switch(action) {
    case MOVE_UP:
        if(y > 0) y -= 1;
        newDirection = Direction.NORTH;  // Chỉ set biến tạm
        break;
}

if(map.canMoveTo(new Position(x, y), targetPos)) {
    this.pos.setX(x);
    this.pos.setY(y);
    this.forth = newDirection;  // ✅ Update sau khi success
    this.actionPoints--;
    return true;
}
return false;  // Forth không bị thay đổi''')

add_colored_paragraph(doc, 'File đã sửa:', (0, 0, 255), bold=True)
doc.add_paragraph('• Agent.java:makeMove() - lines 535-579')
doc.add_paragraph('• Player.java:makeMove() - tương tự')

doc.add_page_break()

# Bug 2
add_heading_with_color(doc, '2.2. Bug Damage Calculation (ĐÃ FIX)', 2, (255, 102, 0))

add_colored_paragraph(doc, 'Vấn đề:', (255, 0, 0), bold=True)
doc.add_paragraph('Logic tính damage bị SAI - actualDamage luôn = 0 → FIRE combos không nhận bonus!')

add_colored_paragraph(doc, 'Nguyên nhân:', (0, 0, 0), bold=True)
add_code_block(doc, '''// BAD LOGIC - Agent.java:getBestCombo()
List<MoveHistory> history = current.applyCombo(combo, true);  // HP giảm

double minimaxScore = minimax(current, ...);  // Minimax chạy

// Tính damage
int actualDamage = 0;
for (MoveHistory mh : history) {
    if (mh.oldTargetHp > 0) {
        actualDamage += (mh.oldTargetHp - current.getPlayer().getHp());
        // ❌ SAI: Ở đây HP đã bị UNDO về ban đầu!
    }
}

current.undoCombo(history, true);  // HP restore về ban đầu

// → actualDamage = 0 → damageBonus = 0 → FIRE combos thua!''')

add_colored_paragraph(doc, 'Giải pháp:', (0, 153, 0), bold=True)
add_code_block(doc, '''// FIXED CODE - Agent.java:271-283
// Tính damage bằng cách đếm FIRE actions thành công
int actualDamage = 0;
for (MoveHistory mh : history) {
    // oldTargetHp > 0 nghĩa là action này đã damage target
    if (mh.oldTargetHp > 0) {
        // Mỗi FIRE thành công = 5 damage
        actualDamage += GameState.BulletDamage.NORMAL_BULLET.dmg;
    }
}

System.out.println("Combo has " + fireCount + " FIRE actions, actual damage: " + actualDamage);

// Tính score với damage bonus
double damageBonus = actualDamage * 1000;  // +1000/HP
double score = minimaxScore + damageBonus + fireBonus;

current.undoCombo(history, true);  // Undo sau khi đã tính damage''')

add_colored_paragraph(doc, 'File đã sửa:', (0, 0, 255), bold=True)
doc.add_paragraph('• Agent.java:getBestCombo() - lines 271-305')

doc.add_page_break()

# Bug 3
add_heading_with_color(doc, '2.3. Bug AP Waste - Agent Lãng Phí AP (ĐÃ FIX)', 2, (255, 102, 0))

add_colored_paragraph(doc, 'Vấn đề:', (255, 0, 0), bold=True)
doc.add_paragraph('Agent chọn combo [MOVE_LEFT, END] (dùng 1 AP) thay vì combo có FIRE (dùng hết 5 AP).')
doc.add_paragraph('→ Lãng phí AP, không thiện chiến, không thể thắng player.')

add_colored_paragraph(doc, 'Ví dụ từ log:', (0, 0, 0), bold=True)
add_code_block(doc, '''TOP 15 COMBOS:
1. Score 94535: [MOVE_LEFT, END] (Fires:0, Dmg:0)          ← Chọn cái này
2. Score 84055: [MOVE_LEFT, FIRE, END] (Fires:1, Dmg:0)   ← Không chọn
8. Score 45375: [MOVE_LEFT, FIRE, FIRE, END] (Fires:2)    ← Không chọn

→ Combo 1 chỉ dùng 1 AP, còn lại 4 AP không dùng!
→ Agent không bắn dù có cơ hội!''')

add_colored_paragraph(doc, 'Giải pháp 1: AP Waste Penalty', (0, 153, 0), bold=True)
add_code_block(doc, '''// Agent.java:289-303
// Tính AP còn lại sau combo
int apUsed = 0;
for (Action action : combo) {
    if (action == Action.FIRE) apUsed += ActionCost.FIRE.cost;
    else if (action == Action.MOVE_*) apUsed += ActionCost.MOVE.cost;
}
int apRemaining = agentAP - apUsed;

// PENALTY cho việc lãng phí AP
double apWastePenalty = 0;
if (apRemaining >= 2) {  // Còn đủ FIRE nhưng không dùng
    apWastePenalty = -5000 * apRemaining;  // -5000 per AP!
} else if (apRemaining >= 1) {  // Còn đủ MOVE
    apWastePenalty = -2000 * apRemaining;
}

double score = minimaxScore + damageBonus + fireBonus + apWastePenalty;

// Ví dụ:
// [MOVE_LEFT, END]: AP left = 4 → penalty = -20,000
// [MOVE_LEFT, FIRE, END]: AP left = 2 → penalty = -10,000
// [MOVE_LEFT, FIRE, FIRE, END]: AP left = 0 → penalty = 0''')

add_colored_paragraph(doc, 'Giải pháp 2: Aggressive Combo Selection', (0, 153, 0), bold=True)
add_code_block(doc, '''// Agent.java:365-408
if (agentAP >= 2) {  // Nếu có AP cao
    // Tìm FIRE combo trong TOP 15
    for (int i = 0; i < Math.min(15, validCombos.size()); i++) {
        ComboEvaluation eval = validCombos.get(i);
        if (eval.fireCount > 0) {  // Có FIRE action
            bestFireCombo = eval;
            break;
        }
    }
    
    if (bestFireCombo != null) {
        double scoreDiff = absoluteBest.score - bestFireCombo.score;
        
        // Nếu FIRE combo không quá tệ (trong vòng 50k)
        if (scoreDiff < 50000) {
            bestCombo = bestFireCombo.combo;  // ✅ CHỌN FIRE!
        }
    }
}''')

add_colored_paragraph(doc, 'File đã sửa:', (0, 0, 255), bold=True)
doc.add_paragraph('• Agent.java:getBestCombo() - lines 286-408')

doc.add_page_break()

# ============ SECTION 3: CHANGES SUMMARY ============
add_heading_with_color(doc, '3. TÓM TẮT CÁC THAY ĐỔI', 1, (0, 102, 204))

add_heading_with_color(doc, '3.1. Files Đã Sửa', 2, (51, 51, 51))

add_colored_paragraph(doc, '📄 Agent.java', (0, 0, 255), bold=True, size=11)
doc.add_paragraph('• makeMove() - Fix direction update logic (lines 535-579)', style='List Bullet')
doc.add_paragraph('• applyAction() - Fix FIRE action logic (lines 42-139)', style='List Bullet')
doc.add_paragraph('• getBestCombo() - Fix damage calculation (lines 271-283)', style='List Bullet')
doc.add_paragraph('• getBestCombo() - Add AP waste penalty (lines 286-303)', style='List Bullet')
doc.add_paragraph('• getBestCombo() - Aggressive combo selection (lines 365-408)', style='List Bullet')
doc.add_paragraph('• undoAction() - Restore direction on undo (line 151)', style='List Bullet')

add_colored_paragraph(doc, '📄 Player.java', (0, 0, 255), bold=True, size=11)
doc.add_paragraph('• makeMove() - Fix direction update logic (tương tự Agent)', style='List Bullet')

add_colored_paragraph(doc, '📄 GameState.java', (0, 0, 255), bold=True, size=11)
doc.add_paragraph('• ap_score() - Add penalties for wasting AP (lines 353-410)', style='List Bullet')
doc.add_paragraph('• Bonus system weights adjusted', style='List Bullet')

doc.add_page_break()

add_heading_with_color(doc, '3.2. Bonus System Hiện Tại', 2, (51, 51, 51))

add_code_block(doc, '''// Agent.java:getBestCombo()

BONUSES:
├─ Damage Bonus: +1,000 per HP damage
├─ Fire Bonus: +2,000 per FIRE action
└─ AP Waste Penalty: -5,000 per AP left (if AP >= 2)
                     -2,000 per AP left (if AP == 1)

EXAMPLE:
Combo [FIRE, FIRE] deals 10 damage, uses 4 AP (1 AP left):
  minimaxScore: varies
  damageBonus: +10,000
  fireBonus: +4,000
  apWastePenalty: -2,000
  TOTAL: minimaxScore + 12,000

Combo [MOVE_LEFT, END] uses 1 AP (4 AP left):
  minimaxScore: varies
  damageBonus: 0
  fireBonus: 0
  apWastePenalty: -20,000
  TOTAL: minimaxScore - 20,000''')

doc.add_page_break()

# ============ SECTION 4: POTENTIAL ISSUES ============
add_heading_with_color(doc, '4. VẤN ĐỀ CÓ THỂ CÒN TỒN TẠI', 1, (204, 0, 0))

add_box(doc, '⚠️ VẤN ĐỀ 1: FIRE Combos Có actualDamage = 0', 
        'Trong log, tất cả FIRE combos đều có Dmg:0.\nCó thể do:\n  • FIRE bị reject vì target không cùng trục\n  • FIRE bị reject vì ngoài range sau khi MOVE\n  • Logic kiểm tra MoveHistory.oldTargetHp không đúng', 
        (255, 200, 0))

add_colored_paragraph(doc, 'Cần kiểm tra:', (0, 0, 0), bold=True)
doc.add_paragraph('1. Xem logs ">>> applyAction called: FIRE" để biết FIRE có bị reject không', style='List Bullet')
doc.add_paragraph('2. Kiểm tra agent position vs player position (có cùng axis không?)', style='List Bullet')
doc.add_paragraph('3. Kiểm tra distance sau MOVE (có trong range 3 không?)', style='List Bullet')
doc.add_paragraph('4. Kiểm tra MoveHistory có lưu oldTargetHp đúng không', style='List Bullet')

add_colored_paragraph(doc, 'Debug code để thêm:', (0, 153, 0), bold=True)
add_code_block(doc, '''// Trong Agent.java:applyAction() - line 122
if (action == Action.FIRE && inRange && hasAP) {
    mh.oldTargetHp = target.getHp();
    System.out.println("    ✅ FIRE WILL SUCCEED - Recording oldTargetHp: " + mh.oldTargetHp);
    this.fire(target);
    System.out.println("    ✅ FIRE COMPLETE - New target HP: " + target.getHp());
}

// Trong Agent.java:getBestCombo() - line 273
for (MoveHistory mh : history) {
    System.out.println("    Checking history: oldTargetHp=" + mh.oldTargetHp);
    if (mh.oldTargetHp > 0) {
        actualDamage += GameState.BulletDamage.NORMAL_BULLET.dmg;
        System.out.println("      → Counted as damage! Total: " + actualDamage);
    }
}''')

doc.add_page_break()

add_box(doc, '⚠️ VẤN ĐỀ 2: Heuristic Evaluation Quá Mạnh', 
        'Minimax score có thể quá cao/thấp, làm mất tác dụng của bonus system.\nVí dụ: minimaxScore = -100,000 → Bonus +14,000 không đủ cứu.', 
        (255, 200, 0))

add_colored_paragraph(doc, 'Giải pháp có thể thử:', (0, 153, 0), bold=True)
doc.add_paragraph('1. Tăng bonus lên: damageBonus = 5,000/HP, fireBonus = 10,000/FIRE', style='List Bullet')
doc.add_paragraph('2. Normalize minimax score về range nhỏ hơn', style='List Bullet')
doc.add_paragraph('3. Giảm weights trong GameState.evaluateHeuristic()', style='List Bullet')
doc.add_paragraph('4. Ưu tiên selection logic hơn (bỏ qua minimax nếu có FIRE combo)', style='List Bullet')

add_code_block(doc, '''// Option 1: Tăng bonus
double damageBonus = actualDamage * 5000;  // Was 1000
double fireBonus = fireCount * 10000;      // Was 2000

// Option 2: Cap minimax score
double cappedMinimax = Math.max(-50000, Math.min(50000, minimaxScore));
double score = cappedMinimax + damageBonus + fireBonus + apWastePenalty;

// Option 3: Force FIRE combo if available
if (agentAP >= 2 && bestFireCombo != null) {
    bestCombo = bestFireCombo.combo;  // Không cần check score difference!
}''')

doc.add_page_break()

add_box(doc, '⚠️ VẤN ĐỀ 3: FIRE Range Check Quá Strict', 
        'Logic FIRE có thể reject quá nhiều cases hợp lệ.\nKiểm tra lại điều kiện "cùng trục" và "trong range".', 
        (255, 200, 0))

add_colored_paragraph(doc, 'Code hiện tại:', (0, 0, 0), bold=True)
add_code_block(doc, '''// Agent.java:applyAction() - lines 65-116
boolean onSameAxis = (targetX == agentX) || (targetY == agentY);
if (!onSameAxis) return null;  // Reject

// Calculate distance
if (targetX == agentX && targetY < agentY) {
    distance = agentY - targetY;
    requiredFacing = Direction.NORTH;
}
// ... other directions

boolean inRange = (distance > 0 && distance <= 3);
if (!inRange) return null;  // Reject''')

add_colored_paragraph(doc, 'Có thể thử:', (0, 153, 0), bold=True)
doc.add_paragraph('• Log ra chi tiết khi FIRE bị reject để debug', style='List Bullet')
doc.add_paragraph('• Xem có obstacles block line of sight không', style='List Bullet')
doc.add_paragraph('• Kiểm tra map boundaries', style='List Bullet')

doc.add_page_break()

add_box(doc, '⚠️ VẤN ĐỀ 4: Minimax Depth Quá Sâu', 
        'Depth = 9 có thể làm minimax tính score không chính xác cho immediate combos.\nPlayer có thể move ra khỏi range trong minimax tree.', 
        (255, 200, 0))

add_colored_paragraph(doc, 'Giải pháp:', (0, 153, 0), bold=True)
doc.add_paragraph('• Giảm depth xuống 3-5 để evaluation gần hơn với hiện tại', style='List Bullet')
doc.add_paragraph('• Hoặc: Đánh giá immediate combo riêng, không qua minimax', style='List Bullet')

add_code_block(doc, '''// Agent.java:228
int depth = this.seeTheFuture - 1;  // Currently 9

// Try lower depth
int depth = 3;  // Hoặc 5

// Hoặc: Skip minimax cho immediate FIRE combos
if (fireCount > 0 && actualDamage > 0) {
    // Đây là immediate FIRE combo, ưu tiên cao
    minimaxScore = 0;  // Ignore minimax
}''')

doc.add_page_break()

# ============ SECTION 5: TESTING ============
add_heading_with_color(doc, '5. HƯỚNG DẪN TESTING', 1, (0, 153, 0))

add_heading_with_color(doc, '5.1. Compile và Run', 2, (51, 51, 51))

add_code_block(doc, '''# Stop old server
taskkill /F /IM java.exe

# Compile
mvn clean compile -q

# Run
mvn spring-boot:run

# Server starts at: http://localhost:8080''')

add_heading_with_color(doc, '5.2. Kiểm Tra Logs', 2, (51, 51, 51))

add_colored_paragraph(doc, 'Logs quan trọng cần xem:', (0, 0, 0), bold=True)

add_code_block(doc, '''=== COMBO GENERATION DEBUG ===
Agent AP: 5
Total combos: XXX
Fire-only combos: XX
Move-only combos: XX
Mixed combos: XX
Agent position: X,Y
Player position: X,Y
Can shoot now? true/false

>>> applyAction called: FIRE | Current AP: 2
    FIRE check - hasAP: true, inRange: true, distance: 2
    FIRE SUCCESS - Rotated from EAST to NORTH, AP after: 0, damage: 5

=== TOP 15 COMBOS BY SCORE ===
1. Score 84055: [MOVE_LEFT, FIRE, END] (Fires:1, Dmg:5, APLeft:2, APPen:-10000)
2. Score 74535: [MOVE_LEFT, END] (Fires:0, Dmg:0, APLeft:4, APPen:-20000)

=== SMART COMBO SELECTION ===
HIGH AP MODE: Agent has 5 AP, searching for FIRE combos...
Found FIRE combo at position 1: [MOVE_LEFT, FIRE, END]
  Score: 84055, Fires: 1, Damage: 5
Score difference: 0
CHOOSING: FIRE combo (aggressive mode)
FINAL COMBO CHOSEN: [MOVE_LEFT, FIRE, END] with score: 84055''')

add_colored_paragraph(doc, 'Dấu hiệu THÀNH CÔNG:', (0, 153, 0), bold=True)
doc.add_paragraph('✅ Có FIRE combos với Dmg > 0 trong top 15', style='List Bullet')
doc.add_paragraph('✅ "CHOOSING: FIRE combo (aggressive mode)"', style='List Bullet')
doc.add_paragraph('✅ Agent thực sự bắn trong game (HP player giảm)', style='List Bullet')
doc.add_paragraph('✅ Agent dùng hết AP trước khi END', style='List Bullet')

add_colored_paragraph(doc, 'Dấu hiệu VẪN CÒN LỖI:', (255, 0, 0), bold=True)
doc.add_paragraph('❌ Tất cả FIRE combos có Dmg:0', style='List Bullet')
doc.add_paragraph('❌ "FIRE REJECTED: Not in range" logs xuất hiện nhiều', style='List Bullet')
doc.add_paragraph('❌ Agent vẫn chọn MOVE-only combos', style='List Bullet')
doc.add_paragraph('❌ APLeft > 2 trong combo được chọn', style='List Bullet')

doc.add_page_break()

# ============ SECTION 6: NEXT STEPS ============
add_heading_with_color(doc, '6. BƯỚC TIẾP THEO NẾU VẪN LỖI', 1, (153, 0, 153))

add_colored_paragraph(doc, 'Nếu agent VẪN KHÔNG BẮN sau khi áp dụng tất cả fixes:', (255, 0, 0), bold=True, size=12)

add_heading_with_color(doc, 'Bước 1: Debug FIRE Logic', 3, (51, 51, 51))
doc.add_paragraph('• Thêm extensive logs trong applyAction() FIRE section', style='List Bullet')
doc.add_paragraph('• Log ra agent position, player position, distance, axis alignment', style='List Bullet')
doc.add_paragraph('• Log ra tại sao FIRE bị reject (if any)', style='List Bullet')

add_heading_with_color(doc, 'Bước 2: Simplify Selection Logic', 3, (51, 51, 51))
doc.add_paragraph('• Bỏ minimax ra khỏi combo selection', style='List Bullet')
doc.add_paragraph('• Chỉ dùng: fireCount + actualDamage + apWaste', style='List Bullet')
doc.add_paragraph('• FORCE chọn FIRE combo nếu có bất kỳ FIRE combo nào valid', style='List Bullet')

add_code_block(doc, '''// Simplified selection
if (agentAP >= 2) {
    for (ComboEvaluation eval : validCombos) {
        if (eval.fireCount > 0) {
            bestCombo = eval.combo;  // Pick first FIRE combo found!
            System.out.println("FORCED FIRE COMBO!");
            break;
        }
    }
}''')

add_heading_with_color(doc, 'Bước 3: Increase Bonuses Drastically', 3, (51, 51, 51))
add_code_block(doc, '''// Nuclear option: Make FIRE combos impossible to lose
double damageBonus = actualDamage * 100000;  // 100k per HP!
double fireBonus = fireCount * 100000;       // 100k per FIRE!
double apWastePenalty = apRemaining * -50000; // -50k per wasted AP!''')

add_heading_with_color(doc, 'Bước 4: Check MoveHistory Recording', 3, (51, 51, 51))
doc.add_paragraph('• Verify oldTargetHp được set đúng trong applyAction()', style='List Bullet')
doc.add_paragraph('• Verify fire(target) thực sự gọi target.takeDamage()', style='List Bullet')
doc.add_paragraph('• Verify undoAction() restore HP đúng', style='List Bullet')

add_heading_with_color(doc, 'Bước 5: Test In Isolation', 3, (51, 51, 51))
doc.add_paragraph('• Tạo unit test cho FIRE logic riêng', style='List Bullet')
doc.add_paragraph('• Test với fixed positions (agent tại 5,5, player tại 5,7)', style='List Bullet')
doc.add_paragraph('• Verify FIRE action works independently', style='List Bullet')

doc.add_page_break()

# ============ SECTION 7: CODE REFERENCE ============
add_heading_with_color(doc, '7. REFERENCE: KEY CODE SECTIONS', 1, (0, 102, 204))

add_heading_with_color(doc, '7.1. Agent.java - applyAction() FIRE Logic', 2, (51, 51, 51))
add_colored_paragraph(doc, 'Location: Agent.java:55-129', (128, 128, 128))

add_code_block(doc, '''public MoveHistory applyAction(Action action, Map map, Player target)
{
    MoveHistory mh = new MoveHistory();
    mh.oldActionPoints = this.actionPoints;
    mh.oldDirection = this.forth;  // Save direction
    
    if(action == Action.FIRE)
    {
        boolean hasAP = this.actionPoints >= ActionCost.FIRE.cost;
        
        // Check same axis
        int agentX = this.pos.getX();
        int agentY = this.pos.getY();
        int targetX = target.getPos().getX();
        int targetY = target.getPos().getY();
        
        boolean onSameAxis = (targetX == agentX) || (targetY == agentY);
        if (!onSameAxis) return null;
        
        // Calculate distance and required facing
        Direction requiredFacing = null;
        int distance = 0;
        
        if (targetX == agentX && targetY < agentY) {
            requiredFacing = Direction.NORTH;
            distance = agentY - targetY;
        }
        // ... other directions
        
        boolean inRange = (distance > 0 && distance <= 3);
        
        if (!hasAP || !inRange) return null;
        
        // SUCCESS
        this.forth = requiredFacing;
        this.actionPoints -= ActionCost.FIRE.cost;
        mh.oldTargetHp = target.getHp();  // ✅ Record HP before damage
        this.fire(target);
        
        return mh;
    }
    // ... MOVE logic
}''')

doc.add_page_break()

add_heading_with_color(doc, '7.2. Agent.java - getBestCombo() Selection Logic', 2, (51, 51, 51))
add_colored_paragraph(doc, 'Location: Agent.java:179-408', (128, 128, 128))

add_code_block(doc, '''public List<Action> getBestCombo(GameState current)
{
    List<List<Action>> combos = current.getAgent().getCombos(agentAP);
    List<ComboEvaluation> validCombos = new ArrayList<>();
    
    for(List<Action> combo: combos)
    {
        // Count FIRE actions
        int fireCount = 0;
        for (Action action : combo) {
            if (action == Action.FIRE) fireCount++;
        }
        
        // Try apply
        List<MoveHistory> history = current.applyCombo(combo, true);
        if(history == null) continue;
        
        // Calculate ACTUAL damage
        int actualDamage = 0;
        for (MoveHistory mh : history) {
            if (mh.oldTargetHp > 0) {
                actualDamage += 5;  // NORMAL_BULLET damage
            }
        }
        
        // Get minimax score
        double minimaxScore = minimax(current, depth, alpha, beta, false);
        
        // Calculate AP usage
        int apUsed = (fireCount * 2) + (moveCount * 1);
        int apRemaining = agentAP - apUsed;
        
        // Bonuses and penalties
        double damageBonus = actualDamage * 1000;
        double fireBonus = fireCount * 2000;
        double apWastePenalty = 0;
        if (apRemaining >= 2) apWastePenalty = -5000 * apRemaining;
        else if (apRemaining >= 1) apWastePenalty = -2000 * apRemaining;
        
        double score = minimaxScore + damageBonus + fireBonus + apWastePenalty;
        
        current.undoCombo(history, true);
        
        validCombos.add(new ComboEvaluation(combo, score, fireCount, actualDamage, ...));
    }
    
    // SELECTION LOGIC
    validCombos.sort((a, b) -> Double.compare(b.score, a.score));
    
    if (agentAP >= 2) {
        // HIGH AP MODE - Search for FIRE combo in top 15
        for (int i = 0; i < Math.min(15, validCombos.size()); i++) {
            ComboEvaluation eval = validCombos.get(i);
            if (eval.fireCount > 0) {
                bestFireCombo = eval;
                break;
            }
        }
        
        if (bestFireCombo != null) {
            double scoreDiff = absoluteBest.score - bestFireCombo.score;
            if (scoreDiff < 50000) {
                return bestFireCombo.combo;  // ✅ Choose FIRE
            }
        }
    }
    
    return absoluteBest.combo;  // Fallback to highest score
}''')

doc.add_page_break()

# ============ SECTION 8: CONTACT ============
add_heading_with_color(doc, '8. LIÊN HỆ & GHI CHÚ', 1, (51, 51, 51))

add_box(doc, '📌 GHI NHỚ', 
        'File này tổng hợp TẤT CẢ những gì đã fix trong session debugging.\nNếu vẫn còn lỗi, đọc Section 4 và Section 6 để debug tiếp.\n\nLog files là chìa khóa - phải xem logs để hiểu agent đang nghĩ gì!', 
        (0, 153, 0))

doc.add_paragraph()
add_colored_paragraph(doc, 'Những thay đổi chính:', (0, 0, 0), bold=True, size=11)
doc.add_paragraph('1. Fix direction update bug → FIRE đúng hướng', style='List Bullet')
doc.add_paragraph('2. Fix damage calculation bug → FIRE combos nhận bonus', style='List Bullet')
doc.add_paragraph('3. Add AP waste penalty → Ưu tiên dùng hết AP', style='List Bullet')
doc.add_paragraph('4. Aggressive selection → Ưu tiên FIRE combos', style='List Bullet')

doc.add_paragraph()
add_colored_paragraph(doc, 'Nếu cần debug thêm:', (255, 102, 0), bold=True, size=11)
doc.add_paragraph('• Bật extensive logging trong applyAction()', style='List Bullet')
doc.add_paragraph('• Kiểm tra tại sao Dmg:0 trong tất cả FIRE combos', style='List Bullet')
doc.add_paragraph('• Có thể cần tăng bonus lên 10x hiện tại', style='List Bullet')
doc.add_paragraph('• Có thể cần FORCE chọn FIRE combo không cần check score', style='List Bullet')

doc.add_paragraph()
doc.add_paragraph('─' * 60)
add_colored_paragraph(doc, 'Document được tạo tự động bởi OpenCode AI', (128, 128, 128), size=9)
add_colored_paragraph(doc, 'Ngày: 26/12/2025 | Session: Game AI Agent Debugging', (128, 128, 128), size=9)

# Save document
output_path = 'C:\\Users\\PC\\Desktop\\AI_Agent_Fix_Summary.docx'
doc.save(output_path)
print(f"Document saved to: {output_path}")
