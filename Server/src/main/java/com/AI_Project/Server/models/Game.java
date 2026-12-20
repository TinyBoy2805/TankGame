package com.AI_Project.Server.models;

import java.util.List;

import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.state.AgentTurnState;
import com.AI_Project.Server.models.state.IState;
import com.AI_Project.Server.models.state.PlayerTurnState;

public class Game
{
    public enum GameStatus
    {
        ONGOING,
        PLAYER_WIN,
        AGENT_WIN,
        DRAW
    }

    private static Game instance;

    private Player player;
    private Agent agent;
    private Agent agent2;
    private Map map;

    private IState currentTurnState;

    private List<Action> lastAgentActions;

    private GameStatus gameStatus;

    private Game()
    {
        map = new Map();
        map.render();
        player = new Player(new Position(5,5));
        agent = new Agent(new Position(9,8));
        this.currentTurnState = new PlayerTurnState(this);
        this.currentTurnState.enterGame();
        this.gameStatus = GameStatus.ONGOING;
    }

    public static Game getInstance()
    {
        if(instance == null)
        {
            instance = new Game();
        }
        return instance;
    }


    public void change(IState newState)
    {
        if(this.currentTurnState != null) this.currentTurnState.exitGame();
        this.currentTurnState = newState;
        this.currentTurnState.enterGame();
    }


    public void setLastAgentActions(List<Action> actions)
    {
        this.lastAgentActions = actions;
    }

    public List<Action> getLastAgentActions()
    {
        return this.lastAgentActions;
    }

    public Position handleMove(String direction)
    {
        return this.currentTurnState.handleMove(direction);
    }

    public void handleFire()
    {
        this.currentTurnState.handleFire();
    }

    public void handleEndTurn()
    {
        this.currentTurnState.handleEndTurn();
    }

    public void agentThinking()
    {
        if(this.currentTurnState instanceof AgentTurnState)
        {
            this.currentTurnState.executeGame();
        }
    }


    public List<Action> getBestAgentCombo()
    {
        List<Action> bestCombo = null;

        // System.out.println("=== getBestAgentCombo START ===");
        // System.out.println("Real agent AP: " + this.agent.getActionPoints());
        // System.out.println("Real player HP: " + this.player.getHp());
        // System.out.println("Real agent HP: " + this.agent.getHp());

        GameState current = new GameState(this.player, this.agent, this.map,false);

        // System.out.println("GameState copy agent AP: " + current.getAgent().getActionPoints());
        // System.out.println("GameState copy player HP: " + current.getPlayer().getHp());
        // System.out.println("GameState copy agent HP: " + current.getAgent().getHp());
        // System.out.println("===============================");

        bestCombo = this.agent.getBestComboBasic(current);
        // System.out.println("bestCombo: " + bestCombo);

        this.agent.compareMinimax(current, this.map);

        return bestCombo;
    }



    public Player getPlayer()
    {
        return this.player;
    }
    public Agent getAgent()
    {
        return this.agent;
    }
    public Map getMap()
    {
        return this.map;
    }

    public GameStatus getGameStatus()
    {
        return this.gameStatus;
    }

    public GameStatus checkGameOver()
    {
        if (this.gameStatus != GameStatus.ONGOING)
        {
            return this.gameStatus;
        }

        boolean playerAlive = this.player.getHp() > 0;
        boolean agentAlive = this.agent.getHp() > 0;

        if (!playerAlive && !agentAlive)
        {
            this.gameStatus = GameStatus.DRAW;
        } else if (!playerAlive)
        {
            this.gameStatus = GameStatus.AGENT_WIN;
        } else if (!agentAlive)
        {
            this.gameStatus = GameStatus.PLAYER_WIN;
        }

        return this.gameStatus;
    }

    public void resetGame()
    {
        // Reset player
        this.player = new Player(new Position(5, 5));

        // Reset agent
        this.agent = new Agent(new Position(9, 8));

        // Reset map
        this.map = new Map();
        this.map.render();

        // Reset turn state to player
        this.currentTurnState = new PlayerTurnState(this);
        this.currentTurnState.enterGame();

        // Reset game status
        this.gameStatus = GameStatus.ONGOING;

        // Clear last agent actions
        this.lastAgentActions = null;

        System.out.println("Game has been reset!");
    }

}




