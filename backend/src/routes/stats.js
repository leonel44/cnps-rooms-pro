import express from "express";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";
import Room from "../models/Room.js";
import Reservation from "../models/Reservation.js";
import { Op } from "sequelize";

const router = express.Router();

router.get("/", authRequired, async (req,res) => {
  const [users, rooms, reservations, approved] = await Promise.all([
    User.count(),
    Room.count(),
    Reservation.count(),
    Reservation.count({ where: { status: "approved" } }),
  ]);
  res.json({ users, rooms, reservations, approved });
});

router.get("/occupancy", authRequired, async (req,res)=>{
  // crude occupancy rate: approved / total per room
  const rooms = await Room.findAll();
  const out = [];
  for (const room of rooms){
    const total = await Reservation.count({ where:{ roomId: room.id } });
    const approved = await Reservation.count({ where:{ roomId: room.id, status:"approved" } });
    out.push({ room: room.name, total, approved });
  }
  res.json(out);
});

export default router;
