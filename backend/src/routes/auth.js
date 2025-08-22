import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

function strong(pw){
  return typeof pw === "string" && /[A-Z]/.test(pw) && /[0-9]/.test(pw) && pw.length >= 8;
}

router.post("/register", async (req,res) => {
  try {
    const { email, password, role, department, phone } = req.body;
    if (!strong(password)) return res.status(400).json({ message: "Mot de passe faible (min 8, 1 maj, 1 chiffre)" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hash, role: role || "user", department, phone });
    res.json({ id: user.id, email: user.email, role: user.role });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/login", async (req,res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(401).json({ message: "Identifiants invalides" });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Identifiants invalides" });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || "supersecretjwt", { expiresIn: "2h" });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, department: user.department, phone: user.phone, avatarUrl: user.avatarUrl } });
});

export default router;
