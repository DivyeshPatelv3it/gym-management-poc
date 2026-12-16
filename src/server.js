const app = require('./app');
const { sequelize, Member } = require('./models');
const { seedDatabase } = require('./seed/seed');

const PORT = process.env.PORT || 3000;

async function start() {
  await sequelize.sync();

  if ((await Member.count({ logging: false })) === 0) {
    console.log('Empty database detected - seeding sample data...');
    const summary = await seedDatabase();
    console.log('Seed complete:', summary);
  }

  app.listen(PORT, () => {
    console.log(`Gym Management API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
