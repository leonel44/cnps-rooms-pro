import express from "express";
import Room from "../models/Room.js";
import { authRequired, isAdmin } from "../middleware/auth.js";
import { Op } from "sequelize";

const router = express.Router();

router.get("/", authRequired, async (req,res) => {
  const { q, status, minCap } = req.query;
  const where = {};
  if (status) where.status = status;
  if (minCap) where.capacity = { [Op.gte]: Number(minCap) };
  if (q) where[Op.or] = [{ name: { [Op.like]: `%${q}%` } }, { location: { [Op.like]: `%${q}%` } }];
  const rooms = await Room.findAll({ where, order: [["id","DESC"]] });
  res.json(rooms);
});

router.post("/", authRequired, isAdmin, async (req,res) => {
  try {
    const room = await Room.create(req.body);
    res.json(room);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.put("/:id", authRequired, isAdmin, async (req,res) => {
  const room = await Room.findByPk(req.params.id);
  if (!room) return res.status(404).json({ message: "Salle introuvable" });
  await room.update(req.body);
  res.json(room);
});

router.delete("/:id", authRequired, isAdmin, async (req,res) => {
  const room = await Room.findByPk(req.params.id);
  if (!room) return res.status(404).json({ message: "Salle introuvable" });
  await room.destroy();
  res.json({ success: true });
});

export default router;
