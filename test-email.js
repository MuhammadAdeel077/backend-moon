require('dotenv').config();
const nodemailer = require('nodemailer');

const testEmailConnection = async () => {
  console.log('🧪 Testing Email Configuration...\n');
  
  console.log('Configuration:');
  console.log(`  Host: ${process.env.EMAIL_HOST}`);
  console.log(`  Port: ${process.env.EMAIL_PORT}`);
  console.log(`  User: ${process.env.EMAIL_USER}`);
  console.log(`  Pass: ${process.env.EMAIL_PASS ? '***' + process.env.EMAIL_PASS.slice(-4) : 'NOT SET'}`);
  console.log('');

  const port = parseInt(process.env.EMAIL_PORT) || 465;
  const isSecure = port === 465;

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: port,
    secure: isSecure,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: {
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
    },
    debug: true,
    logger: true,
  });

  try {
    console.log('🔍 Verifying connection...');
    await transporter.verify();
    console.log('✅ Connection verified successfully!\n');

    console.log('📧 Sending test email...');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_USER, // Send to yourself
      subject: '✅ Moon Restaurant - Email Test Successful',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #10b981;">✅ Email Configuration Working!</h2>
          <p>Your email setup is working correctly.</p>
          <hr>
          <p><strong>Configuration Details:</strong></p>
          <ul>
            <li>Host: ${process.env.EMAIL_HOST}</li>
            <li>Port: ${port} ${isSecure ? '(SSL)' : '(TLS)'}</li>
            <li>User: ${process.env.EMAIL_USER}</li>
          </ul>
          <hr>
          <p style="color: #666; font-size: 12px;">
            Test sent at: ${new Date().toISOString()}
          </p>
        </div>
      `,
    });

    console.log('✅ Test email sent successfully!');
    console.log(`   Message ID: ${info.messageId}`);
    console.log(`   To: ${process.env.EMAIL_USER}`);
    console.log('\n🎉 Email system is working correctly!');
    console.log('   You can now deploy to Railway.');
    
  } catch (error) {
    console.error('\n❌ Email test failed:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code || 'N/A'}`);
    
    console.log('\n💡 Troubleshooting Tips:');
    
    if (error.code === 'ETIMEDOUT') {
      console.log('   ⚠️  Connection timeout - SMTP port might be blocked');
      console.log('   🔧 Try: Change EMAIL_PORT to 465 (SSL)');
      console.log('   🔧 Or: Use SendGrid/Resend instead of Gmail SMTP');
    }
    
    if (error.code === 'EAUTH' || error.responseCode === 535) {
      console.log('   ⚠️  Authentication failed');
      console.log('   🔧 Check: EMAIL_PASS is correct Gmail App Password');
      console.log('   🔧 Check: 2-Step Verification is enabled on Gmail');
      console.log('   🔧 Get new password: https://myaccount.google.com/apppasswords');
    }
    
    if (error.code === 'ENOTFOUND') {
      console.log('   ⚠️  Cannot resolve smtp.gmail.com');
      console.log('   🔧 Check: Internet connection');
      console.log('   🔧 Check: DNS settings');
    }
    
    console.log('\n📖 See EMAIL_SETUP_RAILWAY.md for detailed solutions');
    process.exit(1);
  }
};

testEmailConnection();
