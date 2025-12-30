package com.AI_Project.Server.controller;

import java.util.HashMap;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.AI_Project.Server.models.Agent;
import com.AI_Project.Server.models.Game.GameStatus;
import com.AI_Project.Server.models.GameState.Action;
import com.AI_Project.Server.models.Map;
import com.AI_Project.Server.models.Player;
import com.AI_Project.Server.models.Position;
import com.AI_Project.Server.services.GameServices;

@RestController
@CrossOrigin(origins = "*")
public class GameController 
{

    @Autowired
    private GameServices gameServices;

    @GetMapping("/map")
    public Map getMap()
    {
        return this.gameServices.getMap();
    }

    @GetMapping("/player")
    public Player getPlayer()
    {
        return this.gameServices.getPlayer();
    }

    @GetMapping("/agent")
    public Agent getAgent()
    {
        return this.gameServices.getAgent();
    }

    @PostMapping("/input")
    public Position handleMovement(@RequestBody HashMap<String, String> value)
    {
        return this.gameServices.handleMovement(value.get("direction"));
    }
    
    @PostMapping("/end")
    public void endTurn()
    {
        this.gameServices.endTurn();
    }


    @PostMapping("/movements")
    public List<Action> getAgentMovements()
    {   
        System.out.println("recieved request");
        System.out.println("caculating...");
        return this.gameServices.getAgentMovements();
    }

    @PostMapping("/fire")
    public void fire()
    {
        this.gameServices.fire();
    }

    @GetMapping("/game-status")
    public GameStatus getGameStatus()
    {
        return this.gameServices.getGameStatus();
    }

    @PostMapping("/reset")
    public void resetGame()
    {
        this.gameServices.resetGame();
    }

}
