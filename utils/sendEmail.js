const nodemailer = require('nodemailer');

const createTransporter = () => {
  // For Gmail on Railway/cloud platforms, use port 465 with SSL
  const port = parseInt(process.env.EMAIL_PORT) || 465;
  const isSecure = port === 465; // Use SSL for port 465, TLS for 587

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: port,
    secure: isSecure, // true for 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Additional settings for cloud platforms like Railway
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
    socketTimeout: 15000,
    pool: true, // Use connection pooling
    maxConnections: 5,
    maxMessages: 100,
    // TLS options for better compatibility
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
    },
    // Retry options
    debug: process.env.NODE_ENV === 'development',
    logger: process.env.NODE_ENV === 'development',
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

// Send booking approval email to customer
const sendBookingApproval = async (booking) => {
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
    subject: '✅ Booking Approved - Moon Restaurant',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .header p { color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 18px; }
          .content { padding: 40px 30px; }
          .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
          .success-message { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center; }
          .success-message h2 { color: #065f46; margin: 0 0 10px 0; }
          .success-message p { color: #047857; margin: 0; }
          .details-box { background-color: #f8f9fa; border-radius: 12px; padding: 25px; margin: 25px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e9ecef; }
          .detail-row:last-child { border-bottom: none; }
          .detail-label { color: #666; font-weight: 500; }
          .detail-value { color: #1a472a; font-weight: 600; }
          .note-box { background-color: #fff7ed; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .note-box p { color: #92400e; margin: 0; }
          .footer { background-color: #f8f9fa; padding: 30px; text-align: center; }
          .footer p { color: #666; margin: 5px 0; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌙 Moon Restaurant</h1>
            <p>Booking Approved!</p>
          </div>
          <div class="content">
            <p class="greeting">Dear ${booking.name},</p>
            
            <div class="success-message">
              <h2>✅ Your Reservation is Confirmed!</h2>
              <p>We're excited to welcome you to Moon Restaurant</p>
            </div>
            
            <p>Great news! Your booking has been approved and confirmed. We look forward to providing you with an exceptional dining experience.</p>
            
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
            
            ${booking.approvalNote ? `
            <div class="note-box">
              <p><strong>Special Note from Restaurant:</strong><br>${booking.approvalNote}</p>
            </div>
            ` : ''}
            
            <p><strong>Important Reminders:</strong></p>
            <ul>
              <li>Please arrive 10 minutes before your reservation time</li>
              <li>If you need to cancel, please notify us at least 24 hours in advance</li>
              <li>For any changes or questions, feel free to contact us</li>
            </ul>
            
            <p style="margin-top: 30px;">We can't wait to serve you!</p>
            <p>Warm regards,<br><strong>Moon Restaurant Team</strong></p>
          </div>
          <div class="footer">
            <p>📍 Moon Restaurant - ${branchName} Branch</p>
            <p>📞 Contact us: ${process.env.RESTAURANT_PHONE || 'Contact information'}</p>
            <p>✉️ Email: ${process.env.RESTAURANT_EMAIL || 'restaurant@moonrestaurant.com'}</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// Send booking rejection email to customer
const sendBookingRejection = async (booking) => {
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
    subject: '❌ Booking Update - Moon Restaurant',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
          .header p { color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 18px; }
          .content { padding: 40px 30px; }
          .greeting { font-size: 18px; color: #333; margin-bottom: 20px; }
          .sorry-message { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center; }
          .sorry-message h2 { color: #991b1b; margin: 0 0 10px 0; }
          .sorry-message p { color: #b91c1c; margin: 0; }
          .details-box { background-color: #f8f9fa; border-radius: 12px; padding: 25px; margin: 25px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e9ecef; }
          .detail-row:last-child { border-bottom: none; }
          .detail-label { color: #666; font-weight: 500; }
          .detail-value { color: #333; font-weight: 600; }
          .reason-box { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .reason-box p { color: #92400e; margin: 0; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #1a472a 0%, #2d5a3d 100%); color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: 600; }
          .footer { background-color: #f8f9fa; padding: 30px; text-align: center; }
          .footer p { color: #666; margin: 5px 0; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌙 Moon Restaurant</h1>
            <p>Booking Update</p>
          </div>
          <div class="content">
            <p class="greeting">Dear ${booking.name},</p>
            
            <div class="sorry-message">
              <h2>We're Sorry</h2>
              <p>Unfortunately, we cannot accommodate your booking request</p>
            </div>
            
            <p>Thank you for your interest in dining with us. We regret to inform you that we're unable to confirm your reservation for the requested date and time.</p>
            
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
            </div>
            
            ${booking.approvalNote ? `
            <div class="reason-box">
              <p><strong>Reason:</strong><br>${booking.approvalNote}</p>
            </div>
            ` : ''}
            
            <p><strong>We'd love to see you another time!</strong></p>
            <p>Please consider:</p>
            <ul>
              <li>Trying a different date or time</li>
              <li>Checking availability at our other branch</li>
              <li>Contacting us directly for alternative options</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'https://moonrestaurant.com'}/reservation" class="cta-button">
                Make Another Reservation
              </a>
            </div>
            
            <p style="margin-top: 30px;">We appreciate your understanding and hope to serve you soon!</p>
            <p>Warm regards,<br><strong>Moon Restaurant Team</strong></p>
          </div>
          <div class="footer">
            <p>📍 Moon Restaurant - ${branchName} Branch</p>
            <p>📞 Contact us: ${process.env.RESTAURANT_PHONE || 'Contact information'}</p>
            <p>✉️ Email: ${process.env.RESTAURANT_EMAIL || 'restaurant@moonrestaurant.com'}</p>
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
  sendBookingApproval,
  sendBookingRejection,
};
