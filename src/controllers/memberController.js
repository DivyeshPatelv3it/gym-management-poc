const { QueryTypes } = require('sequelize');
const { sequelize, Member, MembershipPlan, Payment } = require('../models');

const MAX_PAGE_SIZE = 200;

exports.registerMember = async (req, res, next) => {
  try {
    const { full_name, email, phone, plan_id } = req.body;
    if (!full_name || !email || !phone) {
      return res.status(400).json({ error: 'full_name, email and phone are required' });
    }

    const existing = await Member.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'A member with this email already exists' });
    }

    if (plan_id) {
      const plan = await MembershipPlan.findByPk(plan_id);
      if (!plan) {
        return res.status(404).json({ error: 'Membership plan not found' });
      }
    }

    const member = await Member.create({
      full_name,
      email,
      phone,
      plan_id: plan_id || null,
      membership_status: 'inactive',
      joined_at: new Date(),
    });
    return res.status(201).json(member);
  } catch (err) {
    return next(err);
  }
};

exports.listMembers = async (req, res, next) => {
  try {
    const { status, email } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, MAX_PAGE_SIZE);
    const offset = parseInt(req.query.offset, 10) || 0;

    const where = {};
    if (status) where.membership_status = status;
    if (email) where.email = email;

    const members = await Member.findAll({ where, order: [['id', 'ASC']], limit, offset });
    return res.json(members);
  } catch (err) {
    return next(err);
  }
};

exports.getMember = async (req, res, next) => {
  try {
    const member = await Member.findByPk(req.params.id, {
      include: [{ model: MembershipPlan, as: 'plan' }],
    });
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }
    return res.json(member);
  } catch (err) {
    return next(err);
  }
};

exports.searchMembers = async (req, res, next) => {
  try {
    const name = req.query.name || '';
    const members = await sequelize.query(
      `SELECT * FROM Members WHERE full_name LIKE '%${name}%' ORDER BY full_name LIMIT 50`,
      { type: QueryTypes.SELECT }
    );
    return res.json(members);
  } catch (err) {
    return next(err);
  }
};

exports.renewMembership = async (req, res, next) => {
  try {
    const member = await Member.findByPk(req.params.id);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    const planId = req.body.plan_id || member.plan_id;
    const plan = planId ? await MembershipPlan.findByPk(planId) : null;
    if (!plan) {
      return res.status(400).json({ error: 'A valid plan_id is required to renew' });
    }

    const payment = await Payment.create({
      member_id: member.id,
      plan_id: plan.id,
      amount: plan.price,
      payment_date: new Date(),
      status: 'completed',
    });

    member.membership_status = 'active';
    member.plan_id = plan.id;
    await member.save();

    return res.json({ member, payment });
  } catch (err) {
    return next(err);
  }
};
