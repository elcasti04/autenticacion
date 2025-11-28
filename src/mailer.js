const nodemailer = require('nodemailer');
require('dotenv').config();

let transporterPromise = null;

async function getTransporter() {
	if (transporterPromise) return transporterPromise;

	const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

	if (SMTP_HOST && SMTP_USER) {
		transporterPromise = nodemailer.createTransport({
			host: SMTP_HOST,
			port: Number(SMTP_PORT) || 587,
			auth: {
				user: SMTP_USER,
				pass: SMTP_PASS,
			},
		});
		return transporterPromise;
	}

	// Crear cuenta Ethereal para pruebas
	transporterPromise = (async () => {
		const testAccount = await nodemailer.createTestAccount();
		return nodemailer.createTransport({
			host: 'smtp.ethereal.email',
			port: 587,
			auth: {
				user: testAccount.user,
				pass: testAccount.pass,
			},
		});
	})();

	return transporterPromise;
}

async function sendVerificationEmail(to, frontBaseUrl, code) {
	const transporter = await getTransporter();
	const verifyLink = `${frontBaseUrl}/${code}`;

	const info = await transporter.sendMail({
		from: 'no-reply@example.com',
		to,
		subject: 'Verifica tu email',
		text: `Por favor verifica tu email haciendo clic en: ${verifyLink}`,
		html: `<p>Por favor verifica tu email haciendo clic en: <a href="${verifyLink}">${verifyLink}</a></p>`,
	});

	// Si es ethereal, devolver URL de previsualización
	const previewUrl = nodemailer.getTestMessageUrl(info);
	return { info, previewUrl };
}

module.exports = {
	sendVerificationEmail,
};
