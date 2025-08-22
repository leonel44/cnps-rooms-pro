import PDFDocument from "pdfkit";
import fs from "fs";

export async function buildMonthlyReport({ path, monthLabel, stats, rows }){
  const doc = new PDFDocument({ margin: 40, size: "A4" });
  const stream = fs.createWriteStream(path);
  doc.pipe(stream);

  doc.fontSize(20).text("CNPS — Rapport Réservations", { align: "center" });
  doc.moveDown(0.5);
  doc.fontSize(12).text(`Période: ${monthLabel}`, { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`Utilisateurs: ${stats.users}    Salles: ${stats.rooms}    Réservations: ${stats.reservations}    Approuvées: ${stats.approved}`);
  doc.moveDown();

  // Table header
  doc.fontSize(12).text("Liste des réservations", { underline: true });
  doc.moveDown(0.5);
  const cols = [40, 120, 220, 340, 420];
  doc.fontSize(10).text("#", cols[0]).text("Salle", cols[1]).text("Début", cols[2]).text("Fin", cols[3]).text("Statut", cols[4]);
  doc.moveDown(0.2);
  doc.moveTo(40, doc.y).lineTo(550, doc.y).stroke();

  rows.slice(0, 100).forEach(r => {
    doc.moveDown(0.1);
    doc.text(String(r.id), cols[0]);
    doc.text(r.room, cols[1]);
    doc.text(r.start, cols[2]);
    doc.text(r.end, cols[3]);
    doc.text(r.status, cols[4]);
  });

  doc.end();
  await new Promise(res => stream.on("finish", res));
}
