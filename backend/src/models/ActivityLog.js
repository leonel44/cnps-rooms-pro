import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const ActivityLog = sequelize.define("ActivityLog", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userEmail: { type: DataTypes.STRING },
  action: { type: DataTypes.STRING },
  details: { type: DataTypes.TEXT },
}, { tableName: "activity_logs" });

export default ActivityLog;
