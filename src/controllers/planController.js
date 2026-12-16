const { MembershipPlan } = require('../models');

exports.listPlans = async (req, res, next) => {
  try {
    const plans = await MembershipPlan.findAll({ order: [['price', 'ASC']] });
    return res.json(plans);
  } catch (err) {
    return next(err);
  }
};
