const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User, EmailCode } = require('../models');
const mailer = require('../mailer');
const auth = require('../middleware/auth');
require('dotenv').config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret';
const FRONT_BASE_URL =
	process.env.FRONT_BASE_URL || 'http://localhost:3000/verify';

// Crear usuario y enviar email de verificación
router.post('/', async (req, res) => {
	try {
		const { firstName, lastName, email, password, country, image } = req.body;
		if (!firstName || !lastName || !email || !password)
			return res.status(400).json({ error: 'Faltan datos' });

		const hashed = await bcrypt.hash(password, 10);
		const user = await User.create({
			firstName,
			lastName,
			email,
			password: hashed,
			country,
			image,
		});

		const code = crypto.randomBytes(32).toString('hex');
		await EmailCode.create({ code, userId: user.id });

		const { previewUrl } = await mailer.sendVerificationEmail(
			email,
			FRONT_BASE_URL,
			code,
		);

		return res
			.status(201)
			.json({
				message: 'Usuario creado. Revisa tu correo para verificar.',
				previewUrl,
			});
	} catch (err) {
		if (err.name === 'SequelizeUniqueConstraintError')
			return res.status(400).json({ error: 'Email ya registrado' });
		console.error(err);
		return res.status(500).json({ error: 'Error al crear usuario' });
	}
});

// Verificar código
router.get('/verify/:code', async (req, res) => {
	try {
		const { code } = req.params;
		const emailCode = await EmailCode.findOne({ where: { code } });
		if (!emailCode) return res.status(401).json({ error: 'Código inválido' });

		const user = await User.findByPk(emailCode.userId);
		if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

		user.isVerified = true;
		await user.save();
		await emailCode.destroy();

		return res.json({ message: 'Usuario verificado correctamente' });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: 'Error en verificación' });
	}
});

// Login
router.post('/login', async (req, res) => {
	try {
		const { email, password } = req.body;
		if (!email || !password)
			return res.status(400).json({ error: 'Faltan credenciales' });

		const user = await User.findOne({ where: { email } });
		if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

		const ok = await bcrypt.compare(password, user.password);
		if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });

		if (!user.isVerified)
			return res.status(401).json({ error: 'Usuario no verificado' });

		const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

		const userData = {
			id: user.id,
			firstName: user.firstName,
			lastName: user.lastName,
			email: user.email,
			country: user.country,
			image: user.image,
			isVerified: user.isVerified,
		};
		return res.json({ user: userData, token });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ error: 'Error en login' });
	}
});

// Rutas protegidas
router.get('/me', auth, async (req, res) => {
	const user = req.user;
	const userData = {
		id: user.id,
		firstName: user.firstName,
		lastName: user.lastName,
		email: user.email,
		country: user.country,
		image: user.image,
		isVerified: user.isVerified,
	};
	res.json(userData);
});

router.get('/', auth, async (req, res) => {
	const users = await User.findAll();
	const resUsers = users.map((u) => ({
		id: u.id,
		firstName: u.firstName,
		lastName: u.lastName,
		email: u.email,
		country: u.country,
		image: u.image,
		isVerified: u.isVerified,
	}));
	res.json(resUsers);
});

router.get('/:id', auth, async (req, res) => {
	const { id } = req.params;
	const user = await User.findByPk(id);
	if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
	const userData = {
		id: user.id,
		firstName: user.firstName,
		lastName: user.lastName,
		email: user.email,
		country: user.country,
		image: user.image,
		isVerified: user.isVerified,
	};
	res.json(userData);
});

router.delete('/:id', auth, async (req, res) => {
	const { id } = req.params;
	const user = await User.findByPk(id);
	if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
	await user.destroy();
	res.json({ message: 'Usuario eliminado' });
});

router.put('/:id', auth, async (req, res) => {
	try {
		const { id } = req.params;
		const { firstName, lastName, email, password, country, image } = req.body;
		const user = await User.findByPk(id);
		if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

		if (firstName !== undefined) user.firstName = firstName;
		if (lastName !== undefined) user.lastName = lastName;
		if (email !== undefined) user.email = email;
		if (country !== undefined) user.country = country;
		if (image !== undefined) user.image = image;
		if (password) user.password = await bcrypt.hash(password, 10);

		await user.save();
		const userData = {
			id: user.id,
			firstName: user.firstName,
			lastName: user.lastName,
			email: user.email,
			country: user.country,
			image: user.image,
			isVerified: user.isVerified,
		};
		res.json(userData);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Error al actualizar' });
	}
});

module.exports = router;
