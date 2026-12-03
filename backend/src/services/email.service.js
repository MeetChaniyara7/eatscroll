// sending emails with Nodemailer
//
// - If SMTP_HOST is set in .env, we use that email server (Gmail, Brevo, Mailtrap, ...).
// - If not (normal for development), we use Ethereal: a FAKE email inbox made for testing.
//   Emails are not really delivered; instead we print a "preview" link in the terminal
//   where you can open the email in your browser.

const nodemailer = require('nodemailer');

let transporter = null; // created once, then reused


async function getTransporter() {

    if (transporter) return transporter

    if (process.env.SMTP_HOST) {
        // a real email server from .env
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: Number(process.env.SMTP_PORT) === 465, // port 465 uses SSL
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        })
    } else {
        // no email server set: make a free Ethereal test account
        const testAccount = await nodemailer.createTestAccount()
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        })
        console.log("Emails go to Ethereal (test inbox). Open the preview links printed below to see them.")
    }

    return transporter
}


// send one email
// returns a preview link when using Ethereal (null with a real email server)
async function sendEmail({ to, subject, text, html }) {

    const mailer = await getTransporter()

    const info = await mailer.sendMail({
        from: process.env.EMAIL_FROM || '"eatscroll" <no-reply@eatscroll.app>',
        to,
        subject,
        text, // plain text version for email apps that don't show HTML
        html
    })

    const previewUrl = nodemailer.getTestMessageUrl(info) || null // only works for Ethereal emails
    if (previewUrl) {
        console.log("Email preview:", previewUrl)
    }

    return previewUrl
}


// a simple email with one orange button (used for "verify email" and "reset password")
function buttonEmail(title, message, buttonText, link) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px;">
            <h2 style="color: #1c1917;">${title}</h2>
            <p style="color: #57534e; line-height: 1.5;">${message}</p>
            <a href="${link}" style="display: inline-block; background: #c2410c; color: #ffffff; padding: 12px 22px; border-radius: 999px; text-decoration: none; font-weight: bold;">${buttonText}</a>
            <p style="color: #a8a29e; font-size: 12px; margin-top: 24px;">If the button doesn't work, copy this link into your browser:<br>${link}</p>
        </div>
    `
}


module.exports = {
    sendEmail,
    buttonEmail
}
