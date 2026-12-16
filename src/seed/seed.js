const {
  sequelize,
  Member,
  MembershipPlan,
  Trainer,
  GymClass,
  ClassBooking,
  Payment,
} = require('../models');

const CHUNK_SIZE = 500;

// Small deterministic PRNG so every environment gets identical sample data.
function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES = ['Aarav', 'Maria', 'Liam', 'Sofia', 'Noah', 'Emma', 'Ravi', 'Chen', 'Fatima', 'Lucas',
  'Olivia', 'Mateo', 'Aisha', 'Hiro', 'Ines', 'Omar', 'Priya', 'Jonas', 'Zoe', 'Diego'];
const LAST_NAMES = ['Patel', 'Garcia', 'Smith', 'Kim', 'Silva', 'Nguyen', 'Brown', 'Khan', 'Rossi', 'Muller',
  'Sato', 'Ivanov', 'Lopez', 'Cohen', 'Dubois', 'Singh', 'Jones', 'Costa', 'Novak', 'Haddad'];
const CLASS_TITLES = ['Morning Yoga', 'HIIT Blast', 'Spin Cycle', 'Strength Basics', 'Pilates Flow',
  'Boxing Fit', 'Zumba Party', 'Core Power', 'Mobility Lab', 'CrossFit Intro'];
const SPECIALTIES = ['Yoga', 'HIIT', 'Cycling', 'Strength', 'Pilates', 'Boxing', 'Dance', 'Mobility'];

const PLANS = [
  { id: 1, name: 'Monthly', duration_days: 30, price: 49.99 },
  { id: 2, name: 'Quarterly', duration_days: 90, price: 129.99 },
  { id: 3, name: 'Annual', duration_days: 365, price: 449.99 },
  { id: 4, name: 'Student', duration_days: 30, price: 29.99 },
];

async function insertInChunks(model, rows) {
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    await model.bulkCreate(rows.slice(i, i + CHUNK_SIZE), { logging: false });
  }
}

async function seedDatabase(options = {}) {
  const memberCount = options.members || 2000;
  const classCount = options.classes || 80;
  const paymentCount = options.payments || 5000;
  const random = createRandom(42);
  const pick = (list) => list[Math.floor(random() * list.length)];

  await insertInChunks(MembershipPlan, PLANS);

  const trainers = [];
  for (let i = 1; i <= 12; i += 1) {
    trainers.push({ id: i, name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`, specialty: SPECIALTIES[i % SPECIALTIES.length] });
  }
  await insertInChunks(Trainer, trainers);

  const members = [];
  const activeMemberIds = [];
  for (let i = 1; i <= memberCount; i += 1) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const roll = random();
    let status = roll < 0.6 ? 'active' : roll < 0.75 ? 'inactive' : 'expired';
    let phone = `+1-555-${String(1000 + i).padStart(4, '0')}`;
    if (i % 40 === 0) {
      phone = 'N/A';
      status = 'expired';
    }
    if (status === 'active') activeMemberIds.push(i);
    members.push({
      id: i,
      full_name: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      phone,
      membership_status: status,
      plan_id: PLANS[Math.floor(random() * PLANS.length)].id,
      joined_at: new Date(Date.UTC(2024, 0, 1) + Math.floor(random() * 700) * 86400000),
    });
  }
  await insertInChunks(Member, members);

  const classes = [];
  const bookings = [];
  const firstClassDay = Date.UTC(2027, 0, 4, 6, 0, 0);
  let bookingId = 1;
  for (let c = 1; c <= classCount; c += 1) {
    const capacity = 15 + Math.floor(random() * 21);
    const filled = Math.floor(capacity * (0.5 + random() * 0.4));
    const attendees = new Set();
    while (attendees.size < filled) {
      attendees.add(activeMemberIds[Math.floor(random() * activeMemberIds.length)]);
    }
    for (const memberId of attendees) {
      bookings.push({
        id: bookingId,
        member_id: memberId,
        class_id: c,
        booking_status: 'confirmed',
        booked_at: new Date(firstClassDay - Math.floor(random() * 10) * 86400000),
      });
      bookingId += 1;
    }
    classes.push({
      id: c,
      title: `${CLASS_TITLES[c % CLASS_TITLES.length]} #${c}`,
      trainer_id: 1 + (c % 12),
      schedule_time: new Date(firstClassDay + (c - 1) * 8 * 3600000),
      max_capacity: capacity,
      booked_count: filled,
    });
  }
  await insertInChunks(GymClass, classes);
  await insertInChunks(ClassBooking, bookings);

  const payments = [];
  const yearStart = Date.UTC(2026, 0, 1);
  for (let i = 1; i <= paymentCount; i += 1) {
    const plan = PLANS[Math.floor(random() * PLANS.length)];
    const roll = random();
    payments.push({
      id: i,
      member_id: 1 + Math.floor(random() * memberCount),
      plan_id: plan.id,
      amount: plan.price,
      payment_date: new Date(yearStart + Math.floor(random() * 350 * 24 * 60) * 60000),
      status: roll < 0.92 ? 'completed' : roll < 0.97 ? 'failed' : 'refunded',
    });
  }
  await insertInChunks(Payment, payments);

  return {
    plans: PLANS.length,
    trainers: trainers.length,
    members: members.length,
    classes: classes.length,
    bookings: bookings.length,
    payments: payments.length,
  };
}

module.exports = { seedDatabase, PLANS };
