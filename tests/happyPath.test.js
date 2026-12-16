const request = require('supertest');
const app = require('../src/app');
const { sequelize, MembershipPlan, Trainer, GymClass, Payment } = require('../src/models');

const PLAN_PRICES = { 1: 49.99, 2: 129.99 };

async function registerMember(suffix, planId) {
  const res = await request(app).post('/api/members').send({
    full_name: `Test Member ${suffix}`,
    email: `member.${suffix}@example.com`,
    phone: '+1-555-0100',
    plan_id: planId,
  });
  expect(res.status).toBe(201);
  return res.body;
}

async function createActiveMember(suffix, planId = 1) {
  const member = await registerMember(suffix, planId);
  const res = await request(app).post(`/api/members/${member.id}/renew`).send({ plan_id: planId });
  expect(res.status).toBe(200);
  return res.body.member;
}

beforeAll(async () => {
  await sequelize.sync({ force: true });
  await MembershipPlan.bulkCreate([
    { id: 1, name: 'Monthly', duration_days: 30, price: PLAN_PRICES[1] },
    { id: 2, name: 'Quarterly', duration_days: 90, price: PLAN_PRICES[2] },
  ]);
  await Trainer.create({ id: 1, name: 'Jordan Reyes', specialty: 'Yoga' });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Gym Management happy path', () => {
  test('registers a member as inactive and rejects a duplicate email', async () => {
    const member = await registerMember('register', 1);
    expect(member.membership_status).toBe('inactive');
    expect(member.plan_id).toBe(1);

    const duplicate = await request(app).post('/api/members').send({
      full_name: 'Someone Else',
      email: 'member.register@example.com',
      phone: '+1-555-0101',
    });
    expect(duplicate.status).toBe(409);

    const fetched = await request(app).get(`/api/members/${member.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.plan.name).toBe('Monthly');

    const missing = await request(app).get('/api/members/999999');
    expect(missing.status).toBe(404);
  });

  test('assigns a plan on renewal, activating the member and recording a payment', async () => {
    const member = await registerMember('renew', 1);

    const res = await request(app).post(`/api/members/${member.id}/renew`).send({ plan_id: 2 });
    expect(res.status).toBe(200);
    expect(res.body.member.membership_status).toBe('active');
    expect(res.body.member.plan_id).toBe(2);
    expect(Number(res.body.payment.amount)).toBeCloseTo(PLAN_PRICES[2], 2);

    const payments = await Payment.count({ where: { member_id: member.id } });
    expect(payments).toBe(1);

    const noPlan = await request(app).post(`/api/members/${member.id}/renew`).send({ plan_id: 999 });
    expect(noPlan.status).toBe(400);
  });

  test('books a single class and enforces capacity and duplicate rules', async () => {
    const created = await request(app).post('/api/classes').send({
      title: 'Test Yoga',
      trainer_id: 1,
      schedule_time: '2027-02-01T07:00:00.000Z',
      max_capacity: 2,
    });
    expect(created.status).toBe(201);
    const classId = created.body.id;

    const first = await createActiveMember('book-1');
    const second = await createActiveMember('book-2');
    const third = await createActiveMember('book-3');

    const booked = await request(app).post(`/api/classes/${classId}/book`).send({ member_id: first.id });
    expect(booked.status).toBe(201);
    expect(booked.body.booking_status).toBe('confirmed');
    expect((await GymClass.findByPk(classId)).booked_count).toBe(1);

    const repeat = await request(app).post(`/api/classes/${classId}/book`).send({ member_id: first.id });
    expect(repeat.status).toBe(409);

    expect((await request(app).post(`/api/classes/${classId}/book`).send({ member_id: second.id })).status).toBe(201);
    const full = await request(app).post(`/api/classes/${classId}/book`).send({ member_id: third.id });
    expect(full.status).toBe(409);
    expect(full.body.error).toMatch(/full/i);

    const inactive = await registerMember('inactive-booker', 1);
    const rejected = await request(app).post(`/api/classes/${classId}/book`).send({ member_id: inactive.id });
    expect(rejected.status).toBe(403);
  });

  test('shows the class schedule with trainer and remaining spots', async () => {
    const res = await request(app).get('/api/classes/schedule');
    expect(res.status).toBe(200);

    const entry = res.body.find((c) => c.title === 'Test Yoga');
    expect(entry).toBeDefined();
    expect(entry.trainer).toBe('Jordan Reyes');
    expect(entry.max_capacity).toBe(2);
    expect(entry.confirmed_bookings).toBe(2);
    expect(entry.spots_left).toBe(0);
  });

  test('searches and lists members, lists payments by date and reports revenue', async () => {
    const search = await request(app).get('/api/members/search').query({ name: 'Test Member renew' });
    expect(search.status).toBe(200);
    expect(search.body).toHaveLength(1);
    expect(search.body[0].email).toBe('member.renew@example.com');

    const active = await request(app).get('/api/members').query({ status: 'active', limit: 100 });
    expect(active.status).toBe(200);
    expect(active.body.length).toBeGreaterThanOrEqual(4);
    expect(active.body.every((m) => m.membership_status === 'active')).toBe(true);

    const byEmail = await request(app).get('/api/members').query({ email: 'member.book-1@example.com' });
    expect(byEmail.body).toHaveLength(1);

    const today = new Date();
    const from = new Date(today.getTime() - 86400000).toISOString();
    const to = new Date(today.getTime() + 86400000).toISOString();
    const payments = await request(app).get('/api/payments').query({ from, to });
    expect(payments.status).toBe(200);
    expect(payments.body).toHaveLength(4);

    const report = await request(app).get('/api/reports/revenue');
    expect(report.status).toBe(200);
    expect(report.body.paymentCount).toBe(4);
    const expected = 3 * PLAN_PRICES[1] + PLAN_PRICES[2];
    expect(report.body.totalRevenue).toBeCloseTo(expected, 2);
    expect(report.body.byPlan.Monthly).toBeCloseTo(3 * PLAN_PRICES[1], 2);
    expect(report.body.byPlan.Quarterly).toBeCloseTo(PLAN_PRICES[2], 2);
  });
});
