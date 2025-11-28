const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
	const User = sequelize.define(
		'User',
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			firstName: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			lastName: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			email: {
				type: DataTypes.STRING,
				allowNull: false,
				unique: true,
				validate: { isEmail: true },
			},
			password: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			country: {
				type: DataTypes.STRING,
			},
			image: {
				type: DataTypes.STRING,
			},
			// En la DB la columna se llamará 'isVerify' pero en JS la usamos como 'isVerified'
			isVerified: {
				type: DataTypes.BOOLEAN,
				defaultValue: false,
				field: 'isVerify',
			},
		},
		{
			tableName: 'Users',
			timestamps: true,
		},
	);

	return User;
};
