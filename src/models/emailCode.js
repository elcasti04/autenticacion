const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const EmailCode = sequelize.define(
		'EmailCode',
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			code: {
				type: DataTypes.STRING,
				allowNull: false,
				unique: true,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
		},
		{
			tableName: 'EmailCodes',
			timestamps: true,
		},
	);

	return EmailCode;
};
