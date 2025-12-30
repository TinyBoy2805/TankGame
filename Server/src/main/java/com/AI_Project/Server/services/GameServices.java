package com.AI_Project.Server.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.AI_Project.Server.models.Agent;
import com.AI_Project.Server.models.Game;
import com.AI_Project.Server.models.Game.GameStatus;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Map;
import com.AI_Project.Server.models.Player;
import com.AI_Project.Server.models.Position;



@Service
public class GameServices 
{

    private Game game = Game.getInstance();

    public Map getMap()
    {
        return game.getMap();
    }

    public Player getPlayer()
    {
        return game.getPlayer();
    }

    public Agent getAgent()
    {
        return game.getAgent();
    }

    public Position handleMovement(String direction)
    {
        return this.game.handleMove(direction);
    }

    public void endTurn()
    {
        this.game.handleEndTurn();
    }

    public List<Action> getAgentMovements()
    {
        System.out.println("service recieved request");
        this.game.agentThinking();
        return this.game.getLastAgentActions();
    }

    public void fire()
    {
        this.game.handleFire();
    }

    public GameStatus getGameStatus()
    {
        return this.game.checkGameOver();
    }

    public void resetGame()
    {
        this.game.resetGame();
    }

}
