const path = require('path');
const { Sequelize } = require('sequelize');

const storage = process.env.DB_STORAGE || path.join(process.cwd(), 'gym.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  logging: process.env.DB_LOGGING === 'false' ? false : console.log,
});

module.exports = sequelize;
