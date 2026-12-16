const { GymClass, Member, ClassBooking } = require('../models');

exports.createClass = async (req, res, next) => {
  try {
    const { title, trainer_id, schedule_time, max_capacity } = req.body;
    if (!title || !schedule_time || !max_capacity) {
      return res.status(400).json({ error: 'title, schedule_time and max_capacity are required' });
    }
    const gymClass = await GymClass.create({
      title,
      trainer_id: trainer_id || null,
      schedule_time,
      max_capacity,
      booked_count: 0,
    });
    return res.status(201).json(gymClass);
  } catch (err) {
    return next(err);
  }
};

exports.getSchedule = async (req, res, next) => {
  try {
    const classes = await GymClass.findAll({ order: [['schedule_time', 'ASC']] });

    const schedule = [];
    for (const gymClass of classes) {
      const trainer = await gymClass.getTrainer();
      const bookings = await gymClass.getBookings({ where: { booking_status: 'confirmed' } });

      schedule.push({
        id: gymClass.id,
        title: gymClass.title,
        schedule_time: gymClass.schedule_time,
        trainer: trainer ? trainer.name : null,
        max_capacity: gymClass.max_capacity,
        confirmed_bookings: bookings.length,
        spots_left: gymClass.max_capacity - bookings.length,
      });
    }
    return res.json(schedule);
  } catch (err) {
    return next(err);
  }
};

exports.bookClass = async (req, res, next) => {
  try {
    const { member_id } = req.body;
    if (!member_id) {
      return res.status(400).json({ error: 'member_id is required' });
    }

    const gymClass = await GymClass.findByPk(req.params.classId);
    if (!gymClass) {
      return res.status(404).json({ error: 'Class not found' });
    }

    const member = await Member.findByPk(member_id);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }
    if (member.membership_status !== 'active') {
      return res.status(403).json({ error: 'Only active members can book classes' });
    }

    const existing = await ClassBooking.findOne({
      where: { member_id: member.id, class_id: gymClass.id, booking_status: 'confirmed' },
    });
    if (existing) {
      return res.status(409).json({ error: 'Member has already booked this class' });
    }

    if (gymClass.booked_count >= gymClass.max_capacity) {
      return res.status(409).json({ error: 'Class is full' });
    }

    const booking = await ClassBooking.create({
      member_id: member.id,
      class_id: gymClass.id,
      booking_status: 'confirmed',
      booked_at: new Date(),
    });

    gymClass.booked_count = gymClass.booked_count + 1;
    await gymClass.save();

    return res.status(201).json(booking);
  } catch (err) {
    return next(err);
  }
};
