const nodemailer = require("nodemailer");

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email (type: 'verify' or 'reset' or 'invite')
const sendOTPEmail = async (email, otp, type = "verify", role = "") => {
  try {
    const transporter = createTransporter();
    let subject, text, html;
    if (type === "verify") {
      subject = "Verify your email for EventSpark";
      text = `Your verification code is: ${otp}`;
      html = `<p>Your verification code is: <b>${otp}</b></p>`;
    } else if (type === "reset") {
      subject = "Reset your EventSpark password";
      text = `Your password reset code is: ${otp}`;
      html = `<p>Your password reset code is: <b>${otp}</b></p>`;
    } else if (type === "invite") {
      subject = `Congratulations! You've been added as an ${role} on EventSpark`;
      text = `Congratulations! You have been added as an ${role} on EventSpark.\n\nYour temporary password is: ${otp}\n\nPlease use this password in the 'Reset Password' flow to set your own password and activate your account.`;
      html = `<p>Congratulations! You have been added as an <b>${role}</b> on <b>EventSpark</b>.</p><p>Your temporary password is: <b>${otp}</b></p><p>Please use this password in the <b>Reset Password</b> flow to set your own password and activate your account.</p>`;
    } else if (type === "rolechange") {
      subject = `Your EventSpark role has been updated to ${role}`;
      text = `Your role on EventSpark has been changed. You are now an ${role}.`;
      html = `<p>Your role on <b>EventSpark</b> has been changed. You are now an <b>${role}</b>.</p>`;
    } else {
      subject = "EventSpark Notification";
      text = `Your code is: ${otp}`;
      html = `<p>Your code is: <b>${otp}</b></p>`;
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: subject,
      text: text,
      html: html,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: ", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email: ", error);
    return false;
  }
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Welcome to EventSpark!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; text-align: center;">Welcome to EventSpark!</h2>
          <p>Hello ${name},</p>
          <p>Thank you for signing up with EventSpark! We're excited to have you on board.</p>
          <p>You can now start exploring and creating amazing events.</p>
          <p>Best regards,<br>The EventSpark Team</p>
        </div>
      `,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("Welcome email sent: ", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending welcome email: ", error);
    return false;
  }
};

module.exports = {
  generateOTP,
  sendOTPEmail,
  sendWelcomeEmail,
};