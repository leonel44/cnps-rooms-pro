import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";
import Room from "./Room.js";

const Reservation = sequelize.define("Reservation", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  start: { type: DataTypes.DATE, allowNull: false },
  end: { type: DataTypes.DATE, allowNull: false },
  purpose: { type: DataTypes.STRING, allowNull: true },
  status: { type: DataTypes.ENUM("pending","approved","declined","cancelled"), defaultValue: "pending" },
  seriesId: { type: DataTypes.STRING, allowNull: true }, // for recurrence grouping
}, { tableName: "reservations" });

User.hasMany(Reservation, { foreignKey: "userId", onDelete: "CASCADE" });
Reservation.belongsTo(User, { foreignKey: "userId" });

Room.hasMany(Reservation, { foreignKey: "roomId", onDelete: "CASCADE" });
Reservation.belongsTo(Room, { foreignKey: "roomId" });

export default Reservation;
