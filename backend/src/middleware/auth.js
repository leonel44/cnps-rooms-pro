import jwt from "jsonwebtoken";

export function authRequired(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ message: "Token requis" });
  const token = auth.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "supersecretjwt");
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Token invalide" });
  }
}

export function isAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Accès refusé" });
  next();
}
