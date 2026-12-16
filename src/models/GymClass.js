const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GymClass = sequelize.define(
  'GymClass',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    trainer_id: { type: DataTypes.INTEGER },
    schedule_time: { type: DataTypes.DATE, allowNull: false },
    max_capacity: { type: DataTypes.INTEGER, allowNull: false },
    booked_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'GymClasses', timestamps: false }
);

module.exports = GymClass;
