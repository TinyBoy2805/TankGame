package com.AI_Project.Server.models.state;

import com.AI_Project.Server.models.*;
import com.AI_Project.Server.models.GameState.*;

import java.util.List;

public class AgentTurnState implements IState
{
    private Game game;
    public AgentTurnState(Game game)
    {
        this.game = game;
    }

    @Override
    public void enterGame()
    {
        System.out.println("Agent turn!!!");

        Agent agent = this.game.getAgent();
        System.out.println("Agent AP BEFORE resetAP: " + agent.getActionPoints());
        agent.resetAP();
        System.out.println("Agent AP AFTER resetAP: " + agent.getActionPoints());

    }

    @Override
    public void executeGame()
    {
        Player player = this.game.getPlayer();
        Map map = this.game.getMap();
        Agent agent = this.game.getAgent();

        System.out.println("Agent executeGame - AP at start: " + agent.getActionPoints());

        List<GameState.Action> bestCombo = this.game.getBestAgentCombo();
        this.game.setLastAgentActions(bestCombo);


        //do the real thing
        if(bestCombo != null)
        {
            for (Action action : bestCombo)
            {
                if(action == Action.FIRE)
                {

                    if(agent.isTargetInFireRange(player.getPos()) && agent.getActionPoints() >= 0)
                    {
                        agent.fire(player);
                    } else
                    {
                        System.out.println("FIRE action executed but target not in range - AP still consumed");
                    }
                }
                else if(action != Action.END)
                {
                    agent.makeMove(action, map, player.getPos());
                }
            }
        }
        
        System.out.println("Agent executeGame - AP at end: " + agent.getActionPoints());
        
        this.game.change(new PlayerTurnState(this.game));
    }

    @Override
    public void exitGame()
    {

    }


}
