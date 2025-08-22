import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sequelize from "./config/database.js";
import "./models/User.js";
import "./models/Room.js";
import "./models/Reservation.js";
import "./models/ActivityLog.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import roomRoutes from "./routes/rooms.js";
import reservationRoutes from "./routes/reservations.js";
import statsRoutes from "./routes/stats.js";
import exportRoutes from "./routes/export.js";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Room from "./models/Room.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req,res)=> res.json({ ok:true, service:"cnps-rooms-pro-backend" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/export", exportRoutes);

const PORT = process.env.PORT || 4002;

async function start(){
  try{
    await sequelize.authenticate();
    console.log("✅ MySQL connecté");
    await sequelize.sync({ alter: true });
    console.log("✅ Tables synchronisées");

    const count = await User.count();
    if (count === 0){
      const adminPass = await bcrypt.hash("Admin1234", 10);
      const userPass = await bcrypt.hash("User1234", 10);
      await User.bulkCreate([
        { email: "admin@cnps.com", password: adminPass, role: "admin", department:"DSI", phone:"+237 650000000" },
        { email: "user@cnps.com", password: userPass, role: "user", department:"RH", phone:"+237 651111111" },
      ]);
      await Room.bulkCreate([
        { name: "Salle Azur", capacity: 10, location: "Siège - 2e étage", equipment: "TV,Projecteur,Tableau", status: "active" },
        { name: "Salle Safran", capacity: 6, location: "Siège - 3e étage", equipment: "TV,Tableau", status: "active" },
        { name: "Salle Emeraude", capacity: 20, location: "Annexe - 1er étage", equipment: "Projecteur,Sonorisation", status: "active" }
      ]);
      console.log("🌱 Données initiales créées");
    }
  }catch(e){
    console.error("❌ Erreur MySQL:", e.message);
  }

  app.listen(PORT, ()=> console.log(`🚀 Backend sur http://localhost:${PORT}`));
}

start();
