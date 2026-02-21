# 📧 Email Setup for Railway Deployment

## ⚠️ Common Issue: Connection Timeout on Railway

Railway and most cloud platforms **block or restrict SMTP ports** (25, 587) for security reasons. This causes the `ETIMEDOUT` error you're experiencing.

---

## ✅ Solution 1: Use Gmail with Port 465 (SSL)

### Step 1: Update Environment Variables on Railway

In your Railway project dashboard:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=Moon Restaurant <your-email@gmail.com>
RESTAURANT_EMAIL=admin@moonrestaurant.com
RESTAURANT_PHONE=+1234567890
```

### Step 2: Get Gmail App Password

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable **2-Step Verification** (required)
3. Go to [App Passwords](https://myaccount.google.com/apppasswords)
4. Select **Mail** and **Other (Custom name)**
5. Name it "Moon Restaurant Railway"
6. Copy the 16-character password
7. Use this as `EMAIL_PASS` in Railway

### Step 3: Verify Settings

The code has been updated to use:
- **Port 465** with SSL (more reliable on Railway)
- Connection pooling for better performance
- Increased timeouts for cloud environments
- TLS v1.2+ for security

---

## ✅ Solution 2: Use SendGrid (Recommended for Production)

SendGrid is designed for cloud platforms and has better deliverability.

### Step 1: Sign Up for SendGrid

1. Go to [SendGrid](https://sendgrid.com/)
2. Create free account (100 emails/day free)
3. Verify your sender email
4. Create an API key

### Step 2: Install SendGrid Package

```bash
npm install @sendgrid/mail
```

### Step 3: Update sendEmail.js

Create a new file `utils/sendEmailSendGrid.js`:

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendBookingConfirmation = async (booking) => {
  const branchName = booking.branch === 'naran' ? 'Naran' : 'Besar';
  const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const msg = {
    to: booking.email,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: '🌙 Booking Confirmation - Moon Restaurant',
    html: `<!-- Same HTML template -->`,
  };

  await sgMail.send(msg);
};

module.exports = {
  sendBookingConfirmation,
  sendBookingNotification,
  sendBookingApproval,
  sendBookingRejection,
};
```

### Step 4: Update Railway Environment Variables

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=noreply@moonrestaurant.com
```

---

## ✅ Solution 3: Use Resend (Modern Alternative)

[Resend](https://resend.com/) is a modern email API built for developers.

### Step 1: Sign Up

1. Go to [resend.com](https://resend.com/)
2. Create account (free tier: 100 emails/day)
3. Get API key

### Step 2: Install Resend

```bash
npm install resend
```

### Step 3: Use Resend

```javascript
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

const sendBookingConfirmation = async (booking) => {
  await resend.emails.send({
    from: 'Moon Restaurant <onboarding@resend.dev>',
    to: [booking.email],
    subject: '🌙 Booking Confirmation',
    html: '<!-- HTML template -->',
  });
};
```

### Railway Environment Variables:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
```

---

## ✅ Solution 4: Use Mailgun

### Step 1: Sign Up

1. Go to [Mailgun](https://www.mailgun.com/)
2. Free tier: 5,000 emails/month
3. Get API key and domain

### Step 2: Install Mailgun

```bash
npm install mailgun-js
```

### Step 3: Configure

```javascript
const mailgun = require('mailgun-js');
const mg = mailgun({
  apiKey: process.env.MAILGUN_API_KEY,
  domain: process.env.MAILGUN_DOMAIN,
});

const sendEmail = async (to, subject, html) => {
  const data = {
    from: 'Moon Restaurant <noreply@moonrestaurant.com>',
    to,
    subject,
    html,
  };
  
  await mg.messages().send(data);
};
```

---

## 🔍 Debugging Railway Email Issues

### Check Railway Logs

```bash
railway logs
```

Look for:
- Connection timeout errors
- Authentication failures
- DNS resolution issues

### Test Email Configuration Locally

```javascript
// test-email.js
require('dotenv').config();
const nodemailer = require('nodemailer');

const testEmail = async () => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: true, // port 465
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    await transporter.verify();
    console.log('✅ Email configuration is valid');
    
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: 'test@example.com',
      subject: 'Test Email',
      text: 'Testing email from Railway',
    });
    
    console.log('✅ Test email sent:', info.messageId);
  } catch (error) {
    console.error('❌ Email error:', error);
  }
};

testEmail();
```

Run locally:
```bash
node test-email.js
```

---

## 📋 Comparison: Email Services

| Service | Free Tier | Pros | Cons |
|---------|-----------|------|------|
| **Gmail SMTP** | N/A | Easy setup | Port blocking issues, daily limits |
| **SendGrid** | 100/day | Production-ready, analytics | Setup complexity |
| **Resend** | 100/day | Modern API, simple | New service |
| **Mailgun** | 5000/month | Generous free tier | Complex pricing |

---

## 🎯 Recommended Approach for Railway

**Option 1: Quick Fix (Development)**
- Use Gmail with **port 465**
- Already configured in the updated code
- Set `EMAIL_PORT=465` in Railway

**Option 2: Production Ready**
- Use **SendGrid** or **Resend**
- Better deliverability
- No port blocking issues
- Built for cloud platforms

---

## 🚀 Quick Fix for Railway NOW

1. **Go to Railway Dashboard** → Your Project → Variables

2. **Update these variables:**
   ```
   EMAIL_PORT=465
   ```

3. **Verify Gmail App Password is correct:**
   - Must be 16 characters (no spaces)
   - From Google App Passwords page
   - Not your regular Gmail password

4. **Redeploy:**
   ```bash
   railway up
   ```

5. **Check logs:**
   ```bash
   railway logs
   ```

---

## 🔧 Alternative: Disable Email Temporarily

If you want to deploy without email for now:

```javascript
// In routes/bookings.js and routes/admin.js
// Wrap email sending in try-catch (already done)

try {
  await sendBookingConfirmation(booking);
} catch (emailError) {
  console.error('Email failed:', emailError.message);
  // Continue without failing the request
}
```

The booking will still be created, just no email sent.

---

## 📞 Still Having Issues?

1. **Check Railway Service Logs**: Look for specific error messages
2. **Verify DNS**: Railway might have DNS issues resolving smtp.gmail.com
3. **Try Different Email Service**: SendGrid/Resend work better on Railway
4. **Contact Railway Support**: They can check if SMTP ports are blocked

---

## ✅ Success Indicators

After fixing, you should see:
```
✅ Email sent successfully to customer@email.com
✅ Booking approved and email sent
```

Instead of:
```
❌ Connection timeout
❌ ETIMEDOUT
```

---

**Need help?** Check Railway logs with `railway logs` and verify your EMAIL_PORT=465 is set correctly.
