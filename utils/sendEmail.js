const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Send booking confirmation to customer
const sendBookingConfirmation = async (booking) => {
  const transporter = createTransporter();
  
  const branchName = booking.branch === 'naran' ? 'Naran' : 'Besar';
  const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: booking.email,
    subject: '🌙 Booking Confirmation - Moon Restaurant',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #1a472a 0%, #2d5a3d 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .header p { color: rgba(255,255,255,0.9); margin: 10px 0 0 0; }
          .content { padding: 40px 30px; }
          .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
          .details-box { background-color: #f8f9fa; border-radius: 12px; padding: 25px; margin: 25px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e9ecef; }
          .detail-row:last-child { border-bottom: none; }
          .detail-label { color: #666; font-weight: 500; }
          .detail-value { color: #1a472a; font-weight: 600; }
          .footer { background-color: #f8f9fa; padding: 30px; text-align: center; }
          .footer p { color: #666; margin: 5px 0; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌙 Moon Restaurant</h1>
            <p>Booking Confirmation</p>
          </div>
          <div class="content">
            <p class="greeting">Dear ${booking.name},</p>
            <p>Thank you for choosing Moon Restaurant! Your booking request has been received and is being processed.</p>
            
            <div class="details-box">
              <div class="detail-row">
                <span class="detail-label">Branch</span>
                <span class="detail-value">${branchName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date</span>
                <span class="detail-value">${formattedDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time</span>
                <span class="detail-value">${booking.time}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Guests</span>
                <span class="detail-value">${booking.guests} people</span>
              </div>
              ${booking.occasion ? `
              <div class="detail-row">
                <span class="detail-label">Occasion</span>
                <span class="detail-value">${booking.occasion.charAt(0).toUpperCase() + booking.occasion.slice(1)}</span>
              </div>
              ` : ''}
            </div>
            
            <p>We will contact you shortly to confirm your reservation. If you have any questions, please don't hesitate to reach out.</p>
            <p>We look forward to serving you!</p>
            <p style="margin-top: 30px;">Warm regards,<br><strong>Moon Restaurant Team</strong></p>
          </div>
          <div class="footer">
            <p>📍 Moon Restaurant - ${branchName} Branch</p>
            <p>📞 Contact us for any queries</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// Send booking notification to restaurant
const sendBookingNotification = async (booking) => {
  const transporter = createTransporter();
  
  const branchName = booking.branch === 'naran' ? 'Naran' : 'Besar';
  const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: process.env.RESTAURANT_EMAIL,
    subject: `🔔 New Booking Request - ${branchName} Branch`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 8px; }
          .header { background-color: #1a472a; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .header h2 { color: #ffffff; margin: 0; }
          .content { padding: 30px; }
          .info-table { width: 100%; border-collapse: collapse; }
          .info-table td { padding: 12px; border-bottom: 1px solid #eee; }
          .info-table td:first-child { font-weight: bold; color: #666; width: 40%; }
          .message-box { background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🔔 New Booking Request</h2>
          </div>
          <div class="content">
            <table class="info-table">
              <tr><td>Customer Name</td><td>${booking.name}</td></tr>
              <tr><td>Email</td><td>${booking.email}</td></tr>
              <tr><td>Phone</td><td>${booking.phone}</td></tr>
              <tr><td>Branch</td><td>${branchName}</td></tr>
              <tr><td>Date</td><td>${formattedDate}</td></tr>
              <tr><td>Time</td><td>${booking.time}</td></tr>
              <tr><td>Number of Guests</td><td>${booking.guests}</td></tr>
              <tr><td>Occasion</td><td>${booking.occasion || 'Not specified'}</td></tr>
            </table>
            ${booking.message ? `
            <div class="message-box">
              <strong>Special Requests:</strong><br>
              ${booking.message}
            </div>
            ` : ''}
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendBookingConfirmation,
  sendBookingNotification,
};
