const nodemailer = require('nodemailer');

function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

function buildEmailHtml({ name, requirement, trackingToken, baseUrl }) {
  const clickUrl = `${baseUrl}/api/track/click/${trackingToken}?redirect=${encodeURIComponent('https://yourwebsite.com')}`;
  const pixelUrl = `${baseUrl}/api/track/open/${trackingToken}`;

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#2563eb;padding:32px 40px;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:600;">Thank You for Reaching Out</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              <p style="margin:0 0 16px;color:#18181b;font-size:16px;line-height:1.6;">Hi ${name},</p>
              <p style="margin:0 0 16px;color:#52525b;font-size:16px;line-height:1.6;">Thank you for reaching out to us.</p>
              <p style="margin:0 0 16px;color:#52525b;font-size:16px;line-height:1.6;">We received your requirement:</p>
              <blockquote style="margin:0 0 24px;padding:16px 20px;background:#f4f4f5;border-left:4px solid #2563eb;color:#3f3f46;font-size:15px;line-height:1.5;border-radius:0 4px 4px 0;">"${requirement}"</blockquote>
              <p style="margin:0 0 32px;color:#52525b;font-size:16px;line-height:1.6;">Our team will get back to you shortly.</p>
              <a href="${clickUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:6px;font-size:16px;font-weight:600;">Learn More</a>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-top:1px solid #e4e4e7;">
              <p style="margin:0;color:#a1a1aa;font-size:13px;text-align:center;">&copy; 2026 Lead Management System. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  <img src="${pixelUrl}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;" />
</body>
</html>`;
}

async function sendLeadEmail({ name, email, requirement, trackingToken }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('EMAIL_USER or EMAIL_PASS not set — skipping email send');
    return { sent: false, reason: 'Email credentials not configured' };
  }

  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
  const transporter = createTransporter();

  await transporter.sendMail({
    from: `"Lead Management" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `We received your request, ${name}!`,
    html: buildEmailHtml({ name, requirement, trackingToken, baseUrl }),
  });

  return { sent: true };
}

module.exports = { sendLeadEmail, buildEmailHtml };
