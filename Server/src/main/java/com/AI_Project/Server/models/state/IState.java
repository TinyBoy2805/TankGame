package com.AI_Project.Server.models.state;

import com.AI_Project.Server.models.Position;

public interface IState
{
    public void enterGame();
    public void executeGame();
    public void exitGame();

    default Position handleMove(String direction)
    {
        throw new UnsupportedOperationException("Cannot move in this state");
    }

    default void handleFire()
    {
        throw new UnsupportedOperationException("Cannot fire in this state");
    }

    default void handleEndTurn()
    {
        throw new UnsupportedOperationException("Cannot end turn in this state");
    }
}
