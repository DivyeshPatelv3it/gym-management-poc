const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MembershipPlan = sequelize.define(
  'MembershipPlan',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    duration_days: { type: DataTypes.INTEGER, allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  },
  { tableName: 'MembershipPlans', timestamps: false }
);

module.exports = MembershipPlan;
