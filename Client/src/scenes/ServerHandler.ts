import { api } from "../BaseURL";
import type { IPlayer, IPosition } from "../types/generalType";
import type MainScene from "./MainScene";

export default class ServerHandler
{

    private scene: MainScene
    constructor(scene: MainScene)
    {
        this.scene = scene
    }


    //INFO: request move

    async sendMovement(direction: string)
    {
        try
        {
            const res = await api.post("/input", {direction: direction})
            const data: IPosition = res.data
            return data

        }catch(e)
        {
            console.log(e);
        }
    }


    //INFO: request fire

    async fire()
    {
        console.log("Player Fire")
        await api.post('/fire')
    }

    //INFO: request end turn

    async endTurn()
    {
        console.log("Player End")
        await api.post('/end')

        this.scene.animationManager.playerEnd()
    }

    //INFO: get best agent move[] after calculated

    async getAgentMovements(): Promise<string[]>
    {
        const res = await api.post("/movements");
        console.log(res.data)
        return res.data;
    }


    //INFO: this function checks if player runs out of AP to end player's turn immediately

    async isPlayerOutOfAP(): Promise<boolean>
    {
        const playerData = await this.scene.getPlayer()
        const ap = playerData?.actionPoints ?? 0
        return ap <= 0
    }

















}
