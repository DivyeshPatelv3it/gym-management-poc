const { Op } = require('sequelize');
const { Payment } = require('../models');

const MAX_PAGE_SIZE = 500;

exports.listPayments = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, MAX_PAGE_SIZE);

    const payments = await Payment.findAll({
      where: { payment_date: { [Op.between]: [new Date(from), new Date(to)] } },
      order: [['payment_date', 'DESC']],
      limit,
    });
    return res.json(payments);
  } catch (err) {
    return next(err);
  }
};
