const nodemailer = require('nodemailer');
const senEmail = async (options) => {
    // 1. tao transporter
    const transporter = nodemailer.createTransport({
        host: "sandbox.smtp.mailtrap.io",
        port: 2525,
        auth: {
            user: "bd2e0744372e7a",
            pass: "39119209ba483c"
         }
    });
    // 2. cau hinh email
    const message = {
        from: "VLSC Shop <noreply@vlsc.edu.vn>",
        to: options.email,
        subject: options.subject,
        text: options.message
    };
    // 3. gui email
    await transporter.sendMail(message);
};
module.exports = senEmail;