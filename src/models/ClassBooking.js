const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassBooking = sequelize.define(
  'ClassBooking',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    member_id: { type: DataTypes.INTEGER, allowNull: false },
    class_id: { type: DataTypes.INTEGER, allowNull: false },
    booking_status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'confirmed' },
    booked_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { tableName: 'ClassBookings', timestamps: false }
);

module.exports = ClassBooking;
