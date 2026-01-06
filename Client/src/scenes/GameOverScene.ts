
import CustomButton from "../components/CustomButton";
import { AudioManager } from "../managers/AudioManager";


    // ====================
    // === GAMEOVER SCENE ===
    // ====================


export default class GameOverScene extends Phaser.Scene
{
    private gameStatus: string = "ONGOING";
    private audioManager: AudioManager;

    constructor()
    {
        super("GameOverScene");
        this.audioManager = AudioManager.getInstance();
    }

    init(data: { status: string })
    {
        this.gameStatus = data.status;
    }

    create()
    {
        //INFO: Use full screen dimensions
        const screenWidth = this.scale.width;
        const screenHeight = this.scale.height;
        const centerX = screenWidth / 2;
        const centerY = screenHeight / 2;

        //INFO: Full screen desert sand overlay
        //NOTE: darker for better readability
        const overlay = this.add.graphics();
        overlay.fillStyle(0x1a1410, 0.97); //NOTE: Very dark brown for full screen
        overlay.fillRect(0, 0, screenWidth, screenHeight);

        //INFO: Determine result
        const isVictory = this.gameStatus === "PLAYER_WIN";
        const isDraw = this.gameStatus === "DRAW";

        //INFO: Play appropriate sound based on result
        if (isVictory)
        {
            this.audioManager.playVictory();
        } else if (isDraw)
        {
            this.audioManager.playDraw();
        } else
        {
            this.audioManager.playDefeat();
        }

        //INFO: Main panel
        //NOTE: Desert theme colors, larger for full screen
        const panel = this.add.graphics();
        const panelWidth = Math.min(screenWidth * 0.7, 800);
        const panelHeight = Math.min(screenHeight * 0.6, 500);
        const panelX = (screenWidth - panelWidth) / 2;
        const panelY = (screenHeight - panelHeight) / 2;

        //NOTE: Victory = Golden, Draw = Sand, Defeat = Rust red
        const borderColor = isVictory ? 0xd4a574 : (isDraw ? 0xc9a872 : 0x8b4513);

        //INFO: Outer glow - subtle sandy glow
        panel.fillStyle(borderColor, 0.2);
        panel.fillRoundedRect(panelX - 5, panelY - 5, panelWidth + 10, panelHeight + 10, 25);

        //INFO: Weathered parchment/paper background
        panel.fillStyle(0x2d2416, 0.98); //NOTE: Dark tan
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 20);

        //INFO: Main weathered border
        panel.lineStyle(6, borderColor, 1);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 20);

        //INFO: Inner worn accent border
        panel.lineStyle(3, borderColor, 0.5);
        panel.strokeRoundedRect(panelX + 8, panelY + 8, panelWidth - 16, panelHeight - 16, 18);

        //INFO: Desert corner decorations
        //NOTE: like old scrolls - larger
        const cornerSize = 30;
        panel.lineStyle(4, borderColor, 0.8);

        //INFO: Top corners
        panel.lineBetween(panelX + 20, panelY + 20, panelX + 20 + cornerSize, panelY + 20);
        panel.lineBetween(panelX + 20, panelY + 20, panelX + 20, panelY + 20 + cornerSize);
        panel.lineBetween(panelX + panelWidth - 20, panelY + 20, panelX + panelWidth - 20 - cornerSize, panelY + 20);
        panel.lineBetween(panelX + panelWidth - 20, panelY + 20, panelX + panelWidth - 20, panelY + 20 + cornerSize);

        //INFO: Bottom corners
        panel.lineBetween(panelX + 20, panelY + panelHeight - 20, panelX + 20 + cornerSize, panelY + panelHeight - 20);
        panel.lineBetween(panelX + 20, panelY + panelHeight - 20, panelX + 20, panelY + panelHeight - 20 - cornerSize);
        panel.lineBetween(panelX + panelWidth - 20, panelY + panelHeight - 20, panelX + panelWidth - 20 - cornerSize, panelY + panelHeight - 20);
        panel.lineBetween(panelX + panelWidth - 20, panelY + panelHeight - 20, panelX + panelWidth - 20, panelY + panelHeight - 20 - cornerSize);

        //INFO: Result title with desert theme
        const titleText = isDraw ? "DRAW!" : (isVictory ? "VICTORY!" : "DEFEAT!");

        //NOTE: Victory = Gold, Draw = Sandy tan, Defeat = Rusty red
        const titleColor = isVictory ? '#f1d323ff' : (isDraw ? '#c9a872' : '#df6332ff');
        const title = this.add.text(centerX, centerY - 60, titleText,
        {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: '96px',
            color: titleColor,
            stroke: '#060a08ff',
            strokeThickness: 10,
            fontStyle: 'bold',
            letterSpacing: 3
        });
        title.setOrigin(0.5);
        title.setShadow(4, 4, '#1c1c1c', 12, false, true);

        //INFO: Subtle pulsing
        title.setAlpha(1);
        this.tweens.add({
            targets: title,
            alpha: 0.85,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        //INFO: Subtitle message
        let subtitleText = "";
        if (isVictory)
        {
            subtitleText = "You defeated the AI!";
        } else if (isDraw)
        {
            subtitleText = "Both players eliminated!";
        } else
        {
            subtitleText = "The AI has won!";
        }

        const subtitle = this.add.text(centerX, centerY + 40, subtitleText,
        {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: '42px',
            color: '#f7e598ff',
            stroke: '#1a1410',
            strokeThickness: 6,
            letterSpacing: 2
        });
        subtitle.setOrigin(0.5);
        subtitle.setShadow(2, 2, '#1c1c1c', 5, false, true);

        //INFO: Desert-themed restart button
        this.createButton(centerX, centerY + 140, "PLAY AGAIN", () =>
        {
            this.restartGame();
        });
    }

    private createButton(x: number, y: number, text: string, callback: () => void)
    {
        const button = this.add.graphics();
        const width = 280;
        const height = 75;

        //INFO: Outer sandy glow
        button.fillStyle(0x4d3215, 0.2);
        button.fillRoundedRect(x - width / 2 - 2, y - height / 2 - 2, width + 4, height + 4, 12);

        // //INFO: Weathered tan background
        button.fillStyle(0x4a3f2e, 0.95);
        button.fillRoundedRect(x - width / 2, y - height / 2, width, height, 10);

        // //INFO: Golden/tan border
        button.lineStyle(4, 0xd4a574, 1);
        button.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 10);

        const buttonText = this.add.text(x, y, text,
        {
            fontFamily: 'Pixelzone, Arial, sans-serif',
            fontSize: '32px',
            color: '#e0a45eff',
            fontStyle: 'bold',
            letterSpacing: 3
        });
        buttonText.setOrigin(0.5);
        buttonText.setShadow(2, 2, '#1c1c1c', 6, false, true);

        //INFO: Make interactive zone
        const zone = this.add.zone(x, y, width, height);
        zone.setInteractive({ useHandCursor: true });

        //INFO: Simple click handler
        //NOTE: No hover effects

        zone.on('pointerdown', () =>
        {
            //INFO: Play button click sound
            this.audioManager.playButtonClick();

            //INFO: Simple press animation
            this.tweens.add({
                targets: [button, buttonText],
                duration: 100,
                yoyo: true,
                onComplete: callback
            });
        });
    }

    private async restartGame()
    {
        try
        {
            const response = await fetch('http://localhost:8080/reset',
            {
                method: 'POST',
                headers:
                {
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok)
            {
                console.log("Game reset successful!");

                //INFO: Reload the page to completely restart the game
                window.location.reload();
            } else
            {
                console.error("Failed to reset game");
            }
        } catch (error)
        {
            console.error("Error resetting game:", error);
        }
    }
}
