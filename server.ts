import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";

interface Player {
  id: string;
  name: string;
  rank: string;
  roomsWon: number;
  totalRooms: number;
  mvps: number;
  totalScore: number;
}

let players: Player[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/players", (req, res) => {
    res.json(players);
  });

  app.post("/api/players", (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    
    const newPlayer: Player = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      rank: "Unranked",
      roomsWon: 0,
      totalRooms: 0,
      mvps: 0,
      totalScore: 0,
    };
    players.push(newPlayer);
    res.json(newPlayer);
  });

  app.post("/api/players/:id/update", (req, res) => {
    const { id } = req.params;
    const { roomsWon, totalRooms, mvps, rank } = req.body;
    
    const player = players.find(p => p.id === id);
    if (!player) return res.status(404).json({ error: "Player not found" });

    if (roomsWon !== undefined) player.roomsWon = Math.max(0, player.roomsWon + roomsWon);
    if (totalRooms !== undefined) player.totalRooms = Math.max(0, player.totalRooms + totalRooms);
    if (mvps !== undefined) player.mvps = Math.max(0, player.mvps + mvps);
    if (rank !== undefined) player.rank = rank;
    
    player.totalScore = (player.roomsWon * 2) + player.mvps;
    
    res.json(player);
  });

  app.delete("/api/players/:id", (req, res) => {
    const { id } = req.params;
    const index = players.findIndex(p => p.id === id);
    if (index !== -1) {
      players.splice(index, 1);
      console.log(`Deleted player ${id}`);
    }
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
