const express = require('express');
const { sequelize } = require('./models');
const usersRouter = require('./routes/users');
require('dotenv').config();

const app = express();
app.use(express.json());

app.use('/users', usersRouter);

app.get('/', (req, res) =>
	res.json({ message: 'API de autenticación funcionando' }),
);

const PORT = process.env.PORT || 3000;

async function start() {
	try {
		await sequelize.sync();
		app.listen(PORT, () =>
			console.log(`Server escuchando en http://localhost:${PORT}`),
		);
	} catch (err) {
		console.error('Error iniciando la app', err);
		process.exit(1);
	}
}

start();
