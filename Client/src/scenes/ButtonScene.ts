import { api } from "../BaseURL";
import CustomButton from "../components/CustomButton";
import type { IPlayer } from "../types/generalType";
import type MainScene from "./MainScene";


    // ====================
    // === BUTTON SCENE ===
    // ====================

export default class ButtonScene extends Phaser.Scene
{

    private upBtn!: CustomButton
    private downBtn!: CustomButton
    private leftBtn!: CustomButton
    private rightBtn!: CustomButton
    private atkBtn!: CustomButton
    private endBtn!: CustomButton
    private restartBtn!: CustomButton
    private isPlayerTurn: boolean = true
    private currentPlayerAP: number = 5

    constructor()
    {
        super('ButtonScene')
    }

    create()
    {
        const mainScene = this.scene.get('MainScene') as MainScene

        const width = 500;
        const height = 300;
        const x = 0;
        const y = 0;

        //INFO: Christmas theme - evergreen, snow, festive red and gold
        const bg = this.add.graphics();

        //INFO: Main background - deep pine green
        bg.fillStyle(0x14532D, 1);
        bg.fillRect(x, y, width, height);

        //INFO: Add snowy texture
        for (let i = 0; i < 40; i++)
        {
            const dustX = x + Math.random() * width;
            const dustY = y + Math.random() * height;
            const dustSize = Math.random() * 2.5 + 1;
            bg.fillStyle(0xFFFFFF, Math.random() * 0.3 + 0.15);
            bg.fillCircle(dustX, dustY, dustSize);
        }

        //INFO: Festive red outer border
        bg.lineStyle(5, 0xB91C1C, 1);
        bg.strokeRect(x, y, width, height);

        //INFO: Golden inner border
        bg.lineStyle(3, 0xFBBF24, 0.7);
        bg.strokeRect(x + 5, y + 5, width - 10, height - 10);

        //INFO: Golden corner ornaments
        const cornerSize = 12;
        const cornerColor = 0xFBBF24;
        const corners = [
            [x + 10, y + 10], [x + width - 10 - cornerSize, y + 10],
            [x + 10, y + height - 10 - cornerSize], [x + width - 10 - cornerSize, y + height - 10 - cornerSize]
        ];

        corners.forEach(([cx, cy]) => {
            bg.fillStyle(cornerColor, 0.6);
            bg.fillRect(cx, cy + cornerSize/2 - 2, cornerSize, 4);
            bg.fillRect(cx + cornerSize/2 - 2, cy, 4, cornerSize);
        });

        //INFO: Title banner - desert ancient style
        const title = this.add.text(width / 2, 28, 'CONTROLS',
        {
            fontFamily: 'Arial',
            fontSize: '22px',
            color: '#FFFFFF',
            fontStyle: 'bold',
            stroke: '#7F1D1D',
            strokeThickness: 4
        }).setOrigin(0.5);

        console.log('ButtonScene.create');

        //INFO: Movement controls - centered better
        const controlsX = width / 2;
        const controlsY = height / 2 - 10; 
        const btnSize = 55;
        const gap = 8;

        this.upBtn = new CustomButton(this, controlsX, controlsY - btnSize - gap, btnSize, btnSize, "",
        {
            iconKey: "arrow-up",
            iconSize: btnSize,
            onClick: () => this.isPlayerTurn && mainScene.handleMovement("UP")
        });


        this.downBtn = new CustomButton(this, controlsX, controlsY + btnSize + gap, btnSize, btnSize, "",
        {
            iconKey: "arrow-down",
            iconSize: btnSize,
            onClick: () => this.isPlayerTurn && mainScene.handleMovement("DOWN")
        });


        this.leftBtn = new CustomButton(this, controlsX - btnSize - gap, controlsY, btnSize, btnSize, "",
        {
            iconKey: "arrow-left",
            iconSize: btnSize,
            onClick: () => this.isPlayerTurn && mainScene.handleMovement("LEFT")
        });


        this.rightBtn = new CustomButton(this, controlsX + btnSize + gap, controlsY, btnSize, btnSize, "",
        {
            iconKey: "arrow-right",
            iconSize: btnSize,
            onClick: () => this.isPlayerTurn && mainScene.handleMovement("RIGHT")
        });

        this.atkBtn = new CustomButton(this, controlsX, controlsY, btnSize, btnSize, "",
        {
            iconKey: "attack",
            iconSize: btnSize,
            onClick: () => this.isPlayerTurn && mainScene.handleFire(),
            onPointerOver: () =>
            {
                //INFO: Show fire range preview when hovering
                if (this.isPlayerTurn)
                {
                    mainScene.events.emit("showFireRangePreview", true);
                }
            },
            onPointerOut: () =>
            {
                //INFO: Hide fire range preview when not hovering
                mainScene.events.emit("showFireRangePreview", false);
            }
        });

        //INFO: END TURN button - positioned at bottom left
        this.endBtn = new CustomButton(this, 100, height - 35, btnSize * 2.5, btnSize * 0.85, "END TURN",
        {
            onClick: () => this.isPlayerTurn && mainScene.handleMovement("END"),
            fontSize: '16px',
            textColor: '#FFFFFF',
            bgColor: 0x166534
        });

        //INFO: RESTART button
        //NOTE: positioned at bottom right, balanced with END button
        this.restartBtn = new CustomButton(this, width - 100, height - 35, 150, 47, "RESTART",
        {
            onClick: () => this.handleRestart(),
            fontSize: '16px',
            textColor: '#3B2A00',
            bgColor: 0xD4AF37
        });

        //INFO: Listen to turn events
        mainScene.events.on('playerTurn', () =>
        {
            this.isPlayerTurn = true;
            this.enableButtons();
        });

        mainScene.events.on('agentTurn', () =>
        {
            this.isPlayerTurn = false;
            this.disableButtons();
        });

        //INFO: Listen to player stats updates to check AP
        mainScene.events.on('playerMoved', (player: IPlayer) =>
        {
            this.currentPlayerAP = player?.actionPoints ?? 0;
            this.updateAttackButton();
        });

        mainScene.events.on('updatePlayerStats', (player: IPlayer) =>
        {
            this.currentPlayerAP = player?.actionPoints ?? 0;
            this.updateAttackButton();
        });

        mainScene.events.on('init', (data: {player: IPlayer, agent: IPlayer}) =>
        {
            this.currentPlayerAP = data.player?.actionPoints ?? 0;
            this.updateAttackButton();
        });

    }

    private async handleRestart()
    {
        try
        {
            console.log("Restarting game...");

            const response = await api.post('/reset');

            if (response.status = 200)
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

    private enableButtons()
    {
        [this.upBtn, this.downBtn, this.leftBtn, this.rightBtn, this.endBtn].forEach(btn =>
        {
            if (btn)
            {
                btn.setAlpha(1);
                btn.setInteractive();
            }
        });
        this.updateAttackButton();
    }

    private disableButtons()
    {
        [this.upBtn, this.downBtn, this.leftBtn, this.rightBtn, this.atkBtn, this.endBtn].forEach(btn => {
            if (btn)
            {
                btn.setAlpha(0.4);
                btn.disableInteractive();
            }
        });
    }

    private updateAttackButton()
    {
        if (!this.atkBtn) return;

        const mainScene = this.scene.get("MainScene") as MainScene;

        //NOTE: Only enable attack button if player has 2 or more AP and it's player's turn
        if (this.isPlayerTurn && this.currentPlayerAP >= 2)
        {
            this.atkBtn.setAlpha(1);
            this.atkBtn.setInteractive();
        } else
        {
            this.atkBtn.setAlpha(0.4);
            this.atkBtn.disableInteractive();
            //INFO: Hide range preview when button is disabled
            mainScene.events.emit("showFireRangePreview", false);

        }
    }

}
