const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/;

const Member = sequelize.define(
  'Member',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    full_name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING },
    membership_status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'inactive',
      validate: { isIn: [['active', 'inactive', 'expired']] },
    },
    plan_id: { type: DataTypes.INTEGER },
    joined_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'Members',
    timestamps: false,
    validate: {
      activeMembersNeedValidPhone() {
        if (this.membership_status === 'active' && !PHONE_PATTERN.test(this.phone || '')) {
          throw new Error('Active members must have a valid phone number');
        }
      },
    },
  }
);

module.exports = Member;
