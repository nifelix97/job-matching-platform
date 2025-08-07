import nodemailer from "nodemailer"

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    // Debug: Log environment variables (remove in production)
    console.log('Email Config Debug:', {
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      user: process.env.EMAIL_USER?.substring(0, 3) + '***', // Hide full email
      passSet: !!process.env.EMAIL_PASS,
      from: process.env.EMAIL_FROM,
      allEnvKeys: Object.keys(process.env).filter(key => key.startsWith('EMAIL_'))
    })

    // Check if email credentials are properly configured
    const hasValidConfig = process.env.EMAIL_HOST && 
                          process.env.EMAIL_USER && 
                          process.env.EMAIL_PASS &&
                          process.env.EMAIL_USER !== 'your-email@gmail.com' &&
                          process.env.EMAIL_PASS !== 'your-app-password'

    if (!hasValidConfig) {
      console.warn('⚠️  Email credentials not configured. Please update your .env file with real email credentials.')
      console.warn('📧 Instructions: https://myaccount.google.com/apppasswords')
    }

    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify()
      return true
    } catch (error) {
      console.error('Email service connection failed:', error)
      return false
    }
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'JobMatch Rwanda <noreply@jobmatchrwanda.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }

      const info = await this.transporter.sendMail(mailOptions)
      console.log('Email sent successfully:', info.messageId)
    } catch (error) {
      console.error('Email sending failed:', error)
      throw new Error('Failed to send email')
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`
    
    const htmlTemplate = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password - JobMatch Rwanda</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
            <p>JobMatch Rwanda</p>
          </div>
          <div class="content">
            <h2>Hello there!</h2>
            <p>We received a request to reset your password for your JobMatch Rwanda account.</p>
            <p>Click the button below to create a new password:</p>
            
            <a href="${resetUrl}" class="button">Reset My Password</a>
            
            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul>
                <li>This link will expire in <strong>1 hour</strong></li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Your password will remain unchanged until you click the link above</li>
              </ul>
            </div>
            
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px; font-family: monospace;">
              ${resetUrl}
            </p>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #dee2e6;">
            
            <p><strong>Need help?</strong></p>
            <p>If you're having trouble resetting your password, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>© 2024 JobMatch Rwanda. All rights reserved.</p>
            <p>This email was sent to ${email}</p>
          </div>
        </div>
      </body>
    </html>
    `

    const textTemplate = `
Password Reset Request - JobMatch Rwanda

Hello there!

We received a request to reset your password for your JobMatch Rwanda account.

To reset your password, please visit this link:
${resetUrl}

IMPORTANT:
- This link will expire in 1 hour
- If you didn't request this reset, please ignore this email
- Your password will remain unchanged until you visit the link above

Need help? Contact our support team.

© 2024 JobMatch Rwanda. All rights reserved.
This email was sent to ${email}
    `

    await this.sendEmail({
      to: email,
      subject: '🔐 Reset Your Password - JobMatch Rwanda',
      html: htmlTemplate,
      text: textTemplate,
    })
  }
}

export const emailService = new EmailService()
