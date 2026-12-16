const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Trainer = sequelize.define(
  'Trainer',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    specialty: { type: DataTypes.STRING },
  },
  { tableName: 'Trainers', timestamps: false }
);

module.exports = Trainer;
