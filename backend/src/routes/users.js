import express from "express";
import { authRequired, isAdmin } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/", authRequired, isAdmin, async (req,res)=>{
  const list = await User.findAll({ attributes:["id","email","role","department","phone","avatarUrl"] });
  res.json(list);
});

router.put("/:id", authRequired, async (req,res)=>{
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
  if (req.user.role !== "admin" && req.user.id !== user.id) return res.status(403).json({ message: "Interdit" });
  const { department, phone, avatarUrl } = req.body;
  await user.update({ department, phone, avatarUrl });
  res.json({ id:user.id, email:user.email, role:user.role, department:user.department, phone:user.phone, avatarUrl:user.avatarUrl });
});

export default router;
