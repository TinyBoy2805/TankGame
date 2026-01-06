
export default class Preloader extends Phaser.Scene
{
    constructor()
    {
        super("Preloader")
    }

    preload()
    {
          this.load.image("tile1", "/imgs/tile1.png");

          this.load.spritesheet('tile2', '/imgs/tile2.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })
          this.load.spritesheet('tile3', '/imgs/tile3.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })
          this.load.spritesheet('rock', '/imgs/rock.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })
          this.load.spritesheet('rock2', '/imgs/rock2.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })
          this.load.spritesheet('cactus', '/imgs/cactus.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })
          this.load.spritesheet('tumbleweed', '/imgs/tumbleweed.png',
          {
               frameWidth: 32,
               frameHeight: 32
          })

          this.load.image('arrow', '/imgs/play.png')
          this.load.image('arrow-up',  '/imgs/arrow-up.png')
          this.load.image('arrow-down',  '/imgs/arrow-down.png')
          this.load.image('arrow-right',  '/imgs/arrow-right.png')
          this.load.image('arrow-left',  '/imgs/arrow-left.png')
          this.load.image('attack',  '/imgs/attack.png')
          this.load.image('end', '/imgs/end_button1.png')
          this.load.image('player', '/imgs/player.png')
          this.load.image('agent', '/imgs/agent.png')
          this.load.image('bullet', '/imgs/bullet.png')

          // Create particle texture programmatically for impact effects
          //sand effect
          const graphics = this.add.graphics();
          graphics.fillStyle(0xffffff, 1); //color fill
          graphics.fillCircle(4, 4, 4); // pos(x,y) + radius
          graphics.generateTexture('particle', 8, 8);
          graphics.destroy();

    }

    async create()
    {
        await document.fonts.load('32px "PixelZone"')
        this.scene.start('RootScene')
          // this.scene.start('GameOverScene')
          // this.scene.start("UIScene")
          // this.scene.start("ButtonScene")

    }

    update()
    {

    }

}

