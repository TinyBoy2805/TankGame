import type { IPlayer } from "../types/generalType";

    // ====================
    // === UI SCENE ===
    // ====================

export default class UIScene extends Phaser.Scene
{

    private playerAPText!: Phaser.GameObjects.Text;
    private agentAPText!: Phaser.GameObjects.Text;
    private turnText!: Phaser.GameObjects.Text;
    private turnBg!: Phaser.GameObjects.Graphics;

    private playerHPBar!: Phaser.GameObjects.Graphics;
    private playerHPBarBg!: Phaser.GameObjects.Graphics;
    private agentHPBar!: Phaser.GameObjects.Graphics;
    private agentHPBarBg!: Phaser.GameObjects.Graphics;

    private playerLabel!: Phaser.GameObjects.Text;
    private agentLabel!: Phaser.GameObjects.Text;

    private width = 500;
    private height = 220;

    constructor()
    {
        super("UIScene")
    }

    async create()
    {
        const padding = 20;

        //INFO: Christmas theme
        //NOTE: evergreen, snow, festive red and gold
        const bg = this.add.graphics();

        //INFO: Main background
        //NOTE: deep pine green
        bg.fillStyle(0x14532D, 1);
        bg.fillRect(0, 0, this.width, this.height);

        //INFO: Add snowy texture with random snowflakes
        for (let i = 0; i < 50; i++)
        {
            const dustX = Math.random() * this.width;
            const dustY = Math.random() * this.height;
            const dustSize = Math.random() * 3 + 1;
            bg.fillStyle(0xFFFFFF, Math.random() * 0.35 + 0.15);
            bg.fillCircle(dustX, dustY, dustSize);
        }

        //INFO: Festive red outer border
        bg.lineStyle(5, 0xB91C1C, 1);
        bg.strokeRect(0, 0, this.width, this.height);

        //INFO: Golden inner border
        bg.lineStyle(3, 0xFBBF24, 0.7);
        bg.strokeRect(5, 5, this.width - 10, this.height - 10);

        //INFO: Golden corner ornaments
        //NOTE: festive star-like accents
        const cornerSize = 12;
        const cornerColor = 0xFBBF24;
        const corners = [
            [10, 10], [this.width - 10 - cornerSize, 10],
            [10, this.height - 10 - cornerSize], [this.width - 10 - cornerSize, this.height - 10 - cornerSize]
        ];

        corners.forEach(([x, y]) =>
        {
            //INFO: Diamond shape for ancient look
            bg.fillStyle(cornerColor, 0.7);
            bg.fillRect(x, y + cornerSize/2 - 2, cornerSize, 4);
            bg.fillRect(x + cornerSize/2 - 2, y, 4, cornerSize);
        });

        //INFO: Turn indicator
        //NOTE: ancient papyrus banner style
        this.turnBg = this.add.graphics();
        const turnBgWidth = 280;
        const turnBgHeight = 50;
        const turnX = (this.width - turnBgWidth) / 2;

        //INFO: Festive red banner background
        this.turnBg.fillStyle(0x991B1B, 1);
        this.turnBg.fillRect(turnX, padding, turnBgWidth, turnBgHeight);

        //INFO: Golden border
        this.turnBg.lineStyle(4, 0xFBBF24, 0.9);
        this.turnBg.strokeRect(turnX, padding, turnBgWidth, turnBgHeight);

        //INFO: Inner gold border
        this.turnBg.lineStyle(2, 0xFDE68A, 0.6);
        this.turnBg.strokeRect(turnX + 4, padding + 4, turnBgWidth - 8, turnBgHeight - 8);

        //INFO: Turn text
        //NOTE: ancient style
        this.turnText = this.makeText(
            this.width / 2,
            padding + turnBgHeight / 2,
            'PLAYER TURN',
            '#FFFFFF',
            'bold 28px'
        ).setOrigin(0.5);

        //INFO: Faded outline
        this.turnText.setStroke('#1c1c1c', 2);

        //INFO: Layout configuration
        const labelY = padding + 60;
        const barY = padding + 85;
        const barX = 40;
        const barWidth = 180;
        const barHeight = 24;
        const apGap = 35;
        const apY = barY + apGap;

        // ============================================
        // ===           PLAYER SECTION             ===
        // ============================================
        //NOTE: festive Christmas style
        this.playerLabel = this.makeText(barX, labelY+16, 'PLAYER', '#FFFFFF', 'bold 18px');
        this.playerLabel.setStroke('#0B3B24', 2);

        //INFO: Player HP Bar
        //NOTE: festive style
        this.playerHPBarBg = this.add.graphics();

        //INFO: Outer border
        //NOTE: golden border
        this.playerHPBarBg.lineStyle(4, 0xFBBF24, 0.9);
        this.playerHPBarBg.strokeRect(barX, barY+16, barWidth, barHeight);

        //INFO: Inner background
        //NOTE: dark evergreen
        this.playerHPBarBg.fillStyle(0x0B3B24, 1);
        this.playerHPBarBg.fillRect(barX + 4, barY + 4+16, barWidth - 8, barHeight - 8);

        this.playerHPBar = this.add.graphics();

        //INFO: Player AP
        //NOTE: golden festive stars
        this.playerAPText = this.makeText(barX, apY+16, 'AP: ★★★★★', '#FDE68A', "bold 18px");
        this.playerAPText.setStroke('#0B3B24', 2);
        this.playerAPText.setLetterSpacing(7); //NOTE: Add spacing between stars


        // ============================================
        // ===            AGENT SECTION             ===
        // ============================================
        //NOTE: festive Christmas style
        const agentBarX = this.width - barWidth - 40;
        this.agentLabel = this.makeText(agentBarX, labelY+16, 'AGENT', '#FFFFFF', 'bold 18px');
        this.agentLabel.setStroke('#0B3B24', 2);

        //INFO: Agent HP Bar
        //NOTE: festive style
        this.agentHPBarBg = this.add.graphics();

        //INFO: Outer border
        //NOTE: golden border
        this.agentHPBarBg.lineStyle(4, 0xFBBF24, 0.9);
        this.agentHPBarBg.strokeRect(agentBarX, barY+16, barWidth, barHeight);

        //INFO: Inner background
        //NOTE: dark evergreen
        this.agentHPBarBg.fillStyle(0x0B3B24, 1);
        this.agentHPBarBg.fillRect(agentBarX + 4, barY + 4+16, barWidth - 8, barHeight - 8);

        this.agentHPBar = this.add.graphics();

        //INFO: Agent AP
        //NOTE: golden festive stars
        this.agentAPText = this.makeText(agentBarX, apY+16, 'AP: ★★★★★', '#FDE68A', "bold 18px");
        this.agentAPText.setStroke('#0B3B24', 2);
        this.agentAPText.setLetterSpacing(7);


        //INFO: Initialize the UI for player and agent data
        this.scene.get("MainScene").events.once("init", (data: {player: IPlayer, agent: IPlayer}) =>
        {
            this.setPlayerStats(data.player?.hp ?? 0, data.player?.actionPoints ?? 0)
            this.setAgentStats(data.agent.hp, data.agent.actionPoints)
            this.setTurnText("PLAYER TURN")
        });

        //INFO: listen to "playerMoved" events
        this.scene.get("MainScene").events.on("playerMoved", (player: IPlayer)=>
        {
            this.setPlayerStats(player?.hp ?? 0, player?.actionPoints ?? 0)
        });

        //INFO: listen to turn events
        this.scene.get("MainScene").events.on("playerTurn", ()=>{this.setTurnText("PLAYER TURN")})
        this.scene.get("MainScene").events.on("agentTurn", ()=>{this.setTurnText("AGENT TURN")})


        //INFO: listen to "agentMoved" events
        this.scene.get("MainScene").events.on("agentMoved", (data: IPlayer)=>
        {
            this.setAgentStats(data.hp, data.actionPoints)
        });

        //INFO: listen to "updatePlayerStats" events
        this.scene.get("MainScene").events.on("updatePlayerStats", (playerData: IPlayer | null)=>
        {
            this.setPlayerStats(playerData?.hp ?? 0, playerData?.actionPoints ?? 0)
        });

        //INFO: listen to "updateAgentStats" events
        this.scene.get("MainScene").events.on("updateAgentStats", (agentData: IPlayer | null)=>
        {
            this.setAgentStats(agentData?.hp??0, agentData?.actionPoints??0)
        });
    }

    //INFO: Stats update methods

    public setPlayerStats(hp: number, ap: number)
    {
        const maxHP = 100;
        const padding = 20;
        const barY = padding + 85;
        const barX = 40;
        const barWidth = 180;
        const barHeight = 24;

        //INFO: Update HP bar
        //NOTE: festive gold color
        this.updateBar(this.playerHPBar, hp, maxHP, 0xD4AF37, barWidth, barHeight, barX, barY);

        //INFO: AP display with stars
        this.playerAPText.setText('AP: ' + '★'.repeat(ap));
    }


    public setAgentStats(hp: number, ap: number)
    {
        const maxHP = 100;
        const padding = 20;
        const barY = padding + 85;
        const barWidth = 180;
        const barX = this.width - barWidth - 40;
        const barHeight = 24;

        //INFO: Update HP bar
        //NOTE: festive red color
        this.updateBar(this.agentHPBar, hp, maxHP, 0xDC2626, barWidth, barHeight, barX, barY);

        //INFO: AP display with stars
        this.agentAPText.setText('AP: ' + '★'.repeat(ap));
    }

    public setTurnText(turn: string)
    {
        this.turnText.setText(turn);

        //INFO: Christmas theme
        //NOTE: festive red for player, evergreen for agent
        const isPlayerTurn = turn === "PLAYER TURN";
        const bgColor = isPlayerTurn ? 0x991B1B : 0x166534;
        const borderColor = 0xFBBF24;
        const innerColor = 0xFDE68A;

        this.turnText.setColor('#FFFFFF');
        this.turnText.setStroke('#0B3B24', 2);

        //INFO: Redraw banner
        //NOTE: ancient papyrus style
        this.turnBg.clear();
        const padding = 20;
        const turnBgWidth = 280;
        const turnBgHeight = 50;
        const turnX = (this.width - turnBgWidth) / 2;

        //INFO: Aged papyrus background
        this.turnBg.fillStyle(bgColor, 1);
        this.turnBg.fillRect(turnX, padding, turnBgWidth, turnBgHeight);

        //INFO: Worn border
        this.turnBg.lineStyle(4, borderColor, 0.8);
        this.turnBg.strokeRect(turnX, padding, turnBgWidth, turnBgHeight);

        //INFO: Inner faded border
        this.turnBg.lineStyle(2, innerColor, 0.5);
        this.turnBg.strokeRect(turnX + 4, padding + 4, turnBgWidth - 8, turnBgHeight - 8);

        //INFO: Subtle pulse
        this.tweens.add({
            targets: this.turnText,
            scale: 1.05,
            duration: 300,
            yoyo: true,
            ease: 'Sine.easeInOut'
        });
    }


    private updateBar(
        bar: Phaser.GameObjects.Graphics,
        value: number,
        maxValue: number,
        color: number,
        width: number,
        height: number,
        x: number,
        y: number
    ) {
        bar.clear();

        const fillWidth = Math.max(0, (value / maxValue) * (width - 8));

        if (fillWidth > 0)
        {
            //INFO: Base HP fill
            //NOTE: festive colors (gold/red)
            bar.fillStyle(color, 1);
            bar.fillRect(x + 4, y + 4+16, fillWidth, height - 8);

            //INFO: Dusty texture overlay
            bar.fillStyle(0xFFFFFF, 0.2);
            bar.fillRect(x + 4, y + 4+16, fillWidth, 2);

            //INFO: Darker bottom edge for depth
            bar.fillStyle(0x000000, 0.15);
            bar.fillRect(x + 4, y + height - 6+16, fillWidth, 2);

            //INFO: Warning flash when low HP
            const healthPercent = value / maxValue;
            if (healthPercent < 0.3)
            {
                this.tweens.add({
                    targets: bar,
                    alpha: 0.7,
                    duration: 600,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
            } else
            {
                bar.alpha = 1;
            }
        }
    }

    makeText(x: number, y: number, text: string, color: string, size = '24px')
    {
        return this.add.text(x, y, text,
        {
            fontFamily: 'Arial',
            fontSize: size,
            color: color,
            stroke: '#0B3B24',
            strokeThickness: 10,
            letterSpacing: 1
        }).setScrollFactor(0);
    };


    update(time: number, delta: number): void
    {

    }
}
