import express from "express";
import { authRequired } from "../middleware/auth.js";
import Reservation from "../models/Reservation.js";
import Room from "../models/Room.js";
import User from "../models/User.js";
import { toCSV } from "../utils/csv.js";
import { buildICS } from "../utils/ics.js";
import { buildMonthlyReport } from "../utils/report.js";
import path from "path";
import fs from "fs";

const router = express.Router();

router.get("/reservations.csv", authRequired, async (req,res) => {
  const where = req.user.role === "admin" ? {} : { userId: req.user.id };
  const items = await Reservation.findAll({ include: [Room, User], where, order: [["id","DESC"]] });
  const rows = items.map(i => ({
    id: i.id,
    createdBy: i.User?.email,
    room: i.Room?.name,
    location: i.Room?.location,
    start: i.start?.toISOString(),
    end: i.end?.toISOString(),
    status: i.status,
    purpose: i.purpose || "",
    seriesId: i.seriesId || ""
  }));
  const csv = toCSV(rows);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=reservations.csv");
  res.send(csv);
});

router.get("/reservation/:id.ics", authRequired, async (req,res)=>{
  const r = await Reservation.findByPk(req.params.id, { include:[Room, User] });
  if (!r) return res.status(404).send("Not Found");
  if (req.user.role !== "admin" && r.userId !== req.user.id) return res.status(403).send("Forbidden");

  const content = buildICS({
    uid: `CNPS-${r.id}@cnps.local`,
    title: `Réservation ${r.Room?.name}`,
    start: new Date(r.start),
    end: new Date(r.end),
    location: `${r.Room?.name} — ${r.Room?.location}`,
    description: r.purpose || ""
  });
  res.setHeader("Content-Type", "text/calendar");
  res.setHeader("Content-Disposition", `attachment; filename=reservation-${r.id}.ics`);
  res.send(content);
});

router.get("/report.pdf", authRequired, async (req,res)=>{
  const d = new Date();
  const frm = new Date(d.getFullYear(), d.getMonth(), 1);
  const to = new Date(d.getFullYear(), d.getMonth()+1, 0, 23,59,59);

  const [items, users, rooms, reservations, approved] = await Promise.all([
    Reservation.findAll({ include:[Room], where: { start: { $gte: frm }, end: { $lte: to } } }),
    User.count(), Room.count(), Reservation.count(), Reservation.count({ where: { status:"approved" } })
  ]).catch(async ()=>{
    // Fallback for $gte syntax on some dialects
    const { Op } = await import("sequelize");
    return Promise.all([
      Reservation.findAll({ include:[Room], where: { start: { [Op.gte]: frm }, end: { [Op.lte]: to } } }),
      User.count(), Room.count(), Reservation.count(), Reservation.count({ where: { status:"approved" } })
    ]);
  });

  const rows = items.map(i => ({
    id: i.id,
    room: i.Room?.name,
    start: new Date(i.start).toLocaleString(),
    end: new Date(i.end).toLocaleString(),
    status: i.status
  }));

  const tmp = path.join(process.cwd(), `report-${Date.now()}.pdf`);
  await buildMonthlyReport({ path: tmp, monthLabel: d.toLocaleString('fr-FR', { month:'long', year:'numeric' }), stats: { users, rooms, reservations, approved }, rows });
  res.setHeader("Content-Type","application/pdf");
  res.setHeader("Content-Disposition","attachment; filename=rapport-cnps.pdf");
  fs.createReadStream(tmp).pipe(res).on("finish", ()=> fs.unlink(tmp, ()=>{}));
});

export default router;
