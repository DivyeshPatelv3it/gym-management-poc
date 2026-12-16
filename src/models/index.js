const sequelize = require('../config/database');
const Member = require('./Member');
const MembershipPlan = require('./MembershipPlan');
const Trainer = require('./Trainer');
const GymClass = require('./GymClass');
const ClassBooking = require('./ClassBooking');
const Payment = require('./Payment');

MembershipPlan.hasMany(Member, { foreignKey: 'plan_id', as: 'members' });
Member.belongsTo(MembershipPlan, { foreignKey: 'plan_id', as: 'plan' });

Trainer.hasMany(GymClass, { foreignKey: 'trainer_id', as: 'classes' });
GymClass.belongsTo(Trainer, { foreignKey: 'trainer_id', as: 'trainer' });

GymClass.hasMany(ClassBooking, { foreignKey: 'class_id', as: 'bookings' });
ClassBooking.belongsTo(GymClass, { foreignKey: 'class_id', as: 'gymClass' });

Member.hasMany(ClassBooking, { foreignKey: 'member_id', as: 'bookings' });
ClassBooking.belongsTo(Member, { foreignKey: 'member_id', as: 'member' });

Member.hasMany(Payment, { foreignKey: 'member_id', as: 'payments' });
Payment.belongsTo(Member, { foreignKey: 'member_id', as: 'member' });

MembershipPlan.hasMany(Payment, { foreignKey: 'plan_id', as: 'payments' });
Payment.belongsTo(MembershipPlan, { foreignKey: 'plan_id', as: 'plan' });

module.exports = {
  sequelize,
  Member,
  MembershipPlan,
  Trainer,
  GymClass,
  ClassBooking,
  Payment,
};
