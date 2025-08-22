import express from "express";
import { Op } from "sequelize";
import Reservation from "../models/Reservation.js";
import Room from "../models/Room.js";
import User from "../models/User.js";
import { authRequired, isAdmin } from "../middleware/auth.js";
import { sendMail } from "../emails/mailer.js";

const router = express.Router();

function parseTime(t){ return t.split(':').map(Number) }

function withinBusinessHours(start, end){
  const confStart = process.env.BUSINESS_START || "08:00";
  const confEnd = process.env.BUSINESS_END || "18:00";
  const [sh,sm] = parseTime(confStart);
  const [eh,em] = parseTime(confEnd);
  const s = new Date(start), e = new Date(end);
  const sMin = s.getHours()*60 + s.getMinutes();
  const eMin = e.getHours()*60 + e.getMinutes();
  const startOK = sMin >= (sh*60+sm);
  const endOK = eMin <= (eh*60+em);
  return startOK && endOK;
}

function isWeekday(d){
  const wdOnly = (process.env.WEEKDAYS_ONLY || "true") === "true";
  if(!wdOnly) return true;
  const day = new Date(d).getDay(); // 0=Sun ... 6=Sat
  return day >= 1 && day <= 5;
}

function durationOk(start,end){
  const minM = Number(process.env.MIN_DURATION_MINUTES || 30);
  const maxM = Number(process.env.MAX_DURATION_MINUTES || 240);
  const diff = (new Date(end) - new Date(start))/60000;
  return diff >= minM && diff <= maxM;
}

async function hasConflict({ roomId, start, end, excludeId=null, statuses=["pending","approved"] }){
  return !!(await Reservation.findOne({
    where: {
      roomId,
      id: excludeId ? { [Op.ne]: excludeId } : { [Op.not]: null },
      status: { [Op.in]: statuses },
      [Op.or]: [
        { start: { [Op.between]: [start, end] } },
        { end: { [Op.between]: [start, end] } },
        { [Op.and]: [{ start: { [Op.lte]: start } }, { end: { [Op.gte]: end } }] }
      ]
    }
  }));
}

// List reservations, optional range
router.get("/", authRequired, async (req,res) => {
  const where = req.user.role === "admin" ? {} : { userId: req.user.id };
  const { frm, to } = req.query;
  if (frm && to) where[Op.and] = [{ start: { [Op.gte]: new Date(frm) } }, { end: { [Op.lte]: new Date(to) } }];
  const list = await Reservation.findAll({ where, include: [Room, User], order: [["start","ASC"]] });
  res.json(list);
});

// Create reservation (+ recurrence)
router.post("/", authRequired, async (req,res) => {
  try {
    const { roomId, start, end, purpose, recurrence } = req.body; // recurrence: { type: 'none'|'daily'|'weekly'|'monthly', count: n }
    const s0 = new Date(start), e0 = new Date(end);

    if (!(isWeekday(s0) && isWeekday(e0))) return res.status(400).json({ message: "Réservations du lundi au vendredi uniquement" });
    if (!withinBusinessHours(s0,e0)) return res.status(400).json({ message: "Créneaux 08:00–18:00 uniquement" });
    if (!durationOk(s0,e0)) return res.status(400).json({ message: "Durée min 30 min, max 4 h" });
    if (e0 <= s0) return res.status(400).json({ message: "Heure de fin doit être > début" });

    const occurrences = [];
    const seriesId = recurrence && recurrence.type && recurrence.type!=="none" ? `SER-${Date.now()}-${Math.random().toString(36).slice(2,7)}` : null;
    const count = recurrence?.count ? Math.min(50, Number(recurrence.count)) : 1;
    const type = recurrence?.type || "none";

    function addInterval(d, i){
      const nd = new Date(d);
      if (type==="daily") nd.setDate(nd.getDate()+i);
      if (type==="weekly") nd.setDate(nd.getDate()+7*i);
      if (type==="monthly") nd.setMonth(nd.getMonth()+i);
      return nd;
    }

    for (let i=0;i<count;i++){
      const s = i===0 ? s0 : addInterval(s0, i);
      const e = i===0 ? e0 : addInterval(e0, i);
      if (!(isWeekday(s) && isWeekday(e))) continue; // skip weekend
      if (await hasConflict({ roomId, start: s, end: e })) {
        return res.status(400).json({ message: `Conflit détecté sur l'occurrence ${i+1}` });
      }
      occurrences.push({ userId: req.user.id, roomId, start: s, end: e, purpose, status: "pending", seriesId });
    }

    const created = await Reservation.bulkCreate(occurrences);
    const user = await User.findByPk(req.user.id);
    const room = await Room.findByPk(roomId);
    await sendMail(user.email, "CNPS — Demande de réservation enregistrée", `<p>Votre demande pour la salle <b>${room.name}</b> a été enregistrée (${created.length} occurrence(s)). Statut: <b>en attente</b>.</p>`);

    res.json({ created });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Cancel own or by admin
router.delete("/:id", authRequired, async (req,res) => {
  const r = await Reservation.findByPk(req.params.id);
  if (!r) return res.status(404).json({ message: "Réservation introuvable" });
  if (req.user.role !== "admin" && r.userId !== req.user.id) return res.status(403).json({ message: "Interdit" });
  await r.update({ status: "cancelled" });
  res.json({ success: true });
});

// Cancel entire series (owner or admin)
router.post("/series/:seriesId/cancel", authRequired, async (req,res)=>{
  const { seriesId } = req.params;
  const where = req.user.role === "admin" ? { seriesId } : { seriesId, userId: req.user.id };
  const rows = await Reservation.findAll({ where });
  for (const r of rows) await r.update({ status: "cancelled" });
  res.json({ success: true, count: rows.length });
});

// Admin approve/decline (single)
router.post("/:id/approve", authRequired, isAdmin, async (req,res)=>{
  const r = await Reservation.findByPk(req.params.id, { include:[Room, User] });
  if (!r) return res.status(404).json({ message: "Réservation introuvable" });

  const s = new Date(r.start), e = new Date(r.end);
  if (await hasConflict({ roomId: r.roomId, start: s, end: e, excludeId: r.id, statuses:["approved"] })) {
    return res.status(400).json({ message: "Conflit avec une réservation approuvée existante." });
  }

  await r.update({ status: "approved" });
  await sendMail(r.User.email, "CNPS — Réservation approuvée", `<p>Votre réservation pour <b>${r.Room.name}</b> du ${s.toLocaleString()} au ${e.toLocaleString()} a été <b>approuvée</b>.</p>`);
  res.json(r);
});

router.post("/:id/decline", authRequired, isAdmin, async (req,res)=>{
  const r = await Reservation.findByPk(req.params.id, { include:[Room, User] });
  if (!r) return res.status(404).json({ message: "Réservation introuvable" });
  await r.update({ status: "declined" });
  await sendMail(r.User.email, "CNPS — Réservation refusée", `<p>Votre réservation pour <b>${r.Room.name}</b> a été <b>refusée</b>.</p>`);
  res.json(r);
});

export default router;
