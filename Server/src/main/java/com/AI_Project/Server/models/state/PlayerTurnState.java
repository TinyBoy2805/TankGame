package com.AI_Project.Server.models.state;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.*;

public class PlayerTurnState implements IState
{
    private Game game;
    public PlayerTurnState(Game game)
    {
        this.game = game;
    }

    @Override
    public void enterGame()
    {
        System.out.println("Player turn");
        Player player = this.game.getPlayer();
        player.resetAP();

    }

    @Override
    public void executeGame()
    {

    }

    @Override
    public void exitGame()
    {

    }

    @Override
    public Position handleMove(String direction)
    {
        Player player = this.game.getPlayer();
        Map map = this.game.getMap();
        Agent agent = this.game.getAgent();
        player.makeMove(direction, map, agent.getPos());
        if(player.getActionPoints() <= 0)
        {
            this.game.change(new AgentTurnState(this.game));
        }
        return player.getPos();
    }

    @Override
    public void handleFire()
    {
        Player player = this.game.getPlayer();
        Agent agent = this.game.getAgent();
        boolean readyToFire = player.isTargetInFireRange(agent.getPos());
        if(readyToFire)
        {
            player.fire();
            agent.takeDamage(GameState.BulletDamage.NORMAL_BULLET.dmg);
        }else player.fire();

        if(player.getActionPoints() <= 0)
        {
            this.game.change(new AgentTurnState(this.game));
        }
    }

    @Override
    public void handleEndTurn()
    {
        this.game.change(new AgentTurnState(this.game));
    }


}
