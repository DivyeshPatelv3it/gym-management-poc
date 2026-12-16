const { Payment, MembershipPlan } = require('../models');

const round2 = (value) => Math.round(value * 100) / 100;

exports.getRevenueReport = async (req, res, next) => {
  try {
    const from = req.query.from ? new Date(req.query.from) : null;
    const to = req.query.to ? new Date(req.query.to) : null;

    const payments = await Payment.findAll();
    const plans = await MembershipPlan.findAll();
    const planNames = {};
    for (const plan of plans) {
      planNames[plan.id] = plan.name;
    }

    let totalRevenue = 0;
    let paymentCount = 0;
    const byPlan = {};
    const byMonth = {};

    for (const payment of payments) {
      if (payment.status !== 'completed') continue;

      const paidAt = new Date(payment.payment_date);
      if (from && paidAt < from) continue;
      if (to && paidAt > to) continue;

      const amount = Number(payment.amount);
      const planName = planNames[payment.plan_id] || 'Unknown';
      const month = paidAt.toISOString().slice(0, 7);

      totalRevenue += amount;
      paymentCount += 1;
      byPlan[planName] = round2((byPlan[planName] || 0) + amount);
      byMonth[month] = round2((byMonth[month] || 0) + amount);
    }

    return res.json({ totalRevenue: round2(totalRevenue), paymentCount, byPlan, byMonth });
  } catch (err) {
    return next(err);
  }
};
