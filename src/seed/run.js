const { sequelize, Member } = require('../models');
const { seedDatabase } = require('./seed');

async function main() {
  await sequelize.sync();
  if ((await Member.count({ logging: false })) > 0) {
    console.log('Database already contains data. Delete gym.sqlite to re-seed.');
    return;
  }
  const summary = await seedDatabase();
  console.log('Seed complete:', summary);
}

main()
  .then(() => sequelize.close())
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
