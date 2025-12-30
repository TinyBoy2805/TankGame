package com.AI_Project.Server.models;


public class Map 
{
    private int mapRows = 20;
    private int mapCols = 20;
    
    // Redesigned terrain for balanced layout
    // Player spawns at (5, 5), Agent spawns at (14, 14)
    // Terrain creates tactical cover and pathways
    private Position[] terrain = {
            // Top-left quadrant (around player area but not blocking spawn)
            new Position(2, 2),
            new Position(3, 2),
            new Position(2, 3),
            new Position(7, 3),
            new Position(8, 3),
            new Position(3, 4),
            new Position(7, 4),
            new Position(1, 6),
            new Position(2, 6),
            new Position(8, 6),
            new Position(9, 6),
            
            // Top-right quadrant
            new Position(12, 2),
            new Position(13, 2),
            new Position(17, 3),
            new Position(18, 3),
            new Position(12, 4),
            new Position(18, 4),
            new Position(15, 5),
            new Position(16, 5),
            
            // Center area (strategic cover)
            new Position(9, 9),
            new Position(10, 9),
            new Position(9, 10),
            new Position(11, 10),
            new Position(10, 11),
            new Position(11, 11),
            
            // Bottom-left quadrant
            new Position(2, 13),
            new Position(3, 13),
            new Position(6, 14),
            new Position(7, 14),
            new Position(2, 15),
            new Position(3, 16),
            new Position(4, 16),
            new Position(1, 17),
            new Position(5, 18),
            new Position(6, 18),
            
            // Bottom-right quadrant (around agent area but not blocking spawn)
            new Position(12, 12),
            new Position(12, 13),
            new Position(16, 13),
            new Position(17, 13),
            new Position(11, 15),
            new Position(16, 15),
            new Position(17, 15),
            new Position(12, 16),
            new Position(18, 16),
            new Position(15, 17),
            new Position(16, 17),
            new Position(13, 18),
            new Position(18, 18),
            
            // Edge obstacles for variety
            new Position(0, 5),
            new Position(19, 8),
            new Position(0, 14),
            new Position(19, 15)
    };



    private int[][] mapGrid = new int[mapRows][mapCols];

    public Map()
    {

    }

    public void render()
    {
        for(int i=0; i<this.mapRows; i++)
        {
            for(int j=0; j<this.mapCols; j++)
            {
                this.mapGrid[i][j] = 0;
            }
        }

        for(Position pos: this.terrain)
        {
            int x = pos.getX();
            int y = pos.getY();
            this.mapGrid[y][x] = 1;
        }
    }

    public int[][] getMapGrid()
    {
        return this.mapGrid;
    }

    public boolean isTerrain(Position pos)
    {
        int x = pos.getX();
        int y = pos.getY();

        for(Position terr: this.terrain)
        {
            if(x == terr.getX() && y == terr.getY()) return true;
        }
        return false;
    }



    public boolean canMoveTo(Position des, Position targetPos)
    {
        int x = des.getX();
        int y = des.getY();

        if (x < 0 || y < 0 || x >= mapCols || y >= mapRows) return false;

        if(isTerrain(des)) return false;

        if(targetPos != null && x == targetPos.getX() && y == targetPos.getY()) return false;


        return true;
    }

    public int getMapRows() {
        return mapRows;
    }

    public int getMapCols() {
        return mapCols;
    }

    public Position[] getTerrain() {
        return terrain;
    }

    public boolean isValidPosition(Position adjacent)
    {
        if (adjacent == null) return false;
        
        int x = adjacent.getX();
        int y = adjacent.getY();
        
        // Check bounds first
        if (x < 0 || y < 0 || x >= mapCols || y >= mapRows) return false;

        return this.mapGrid[y][x] == 0;
    }
}

