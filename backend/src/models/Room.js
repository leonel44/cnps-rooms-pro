import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Room = sequelize.define("Room", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  capacity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 4 },
  location: { type: DataTypes.STRING, allowNull: false, defaultValue: "Siège CNPS" },
  equipment: { type: DataTypes.STRING, allowNull: false, defaultValue: "" }, // comma separated
  status: { type: DataTypes.ENUM("active","inactive"), defaultValue: "active" }
}, { tableName: "rooms" });

export default Room;
