const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const storage =
	process.env.DATABASE_STORAGE ||
	path.join(__dirname, '..', '..', 'database.sqlite');

const sequelize = new Sequelize({
	dialect: 'sqlite',
	storage,
	logging: false,
});

const User = require('./user')(sequelize);
const EmailCode = require('./emailCode')(sequelize);

User.hasMany(EmailCode, { foreignKey: 'userId', onDelete: 'CASCADE' });
EmailCode.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
	sequelize,
	User,
	EmailCode,
};
