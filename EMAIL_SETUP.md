# Email Configuration Guide

The forgot password functionality requires email configuration to send password reset links to users.

## Quick Setup (Gmail - Recommended for Development)

### 1. Enable 2-Factor Authentication
- Go to your Google Account settings
- Enable 2-Factor Authentication if not already enabled

### 2. Generate App Password
- Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
- Select "Mail" and "Other (custom name)"
- Enter "JobMatch Rwanda" as the name
- Copy the generated 16-character password

### 3. Update Environment Variables
Edit `backend/.env` file:

```bash
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-16-character-app-password
EMAIL_FROM=JobMatch Rwanda <noreply@jobmatchrwanda.com>
```

### 4. Test the Configuration
1. Restart the backend server: `npm run dev`
2. Look for this message: "✅ Email service connected successfully"
3. Test forgot password with a real email address

## Alternative Email Providers

### SendGrid (Production Recommended)
```bash
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your-sendgrid-api-key
EMAIL_FROM=JobMatch Rwanda <noreply@yourdomain.com>
```

### Outlook/Hotmail
```bash
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
EMAIL_FROM=JobMatch Rwanda <noreply@yourdomain.com>
```

## Development Mode Fallback

If email is not configured, the system will:
- Still generate and store reset tokens
- Log the reset token to the console for testing
- Return the token in the API response (development only)

You can manually test password reset by:
1. Triggering forgot password
2. Copying the token from console logs
3. Manually visiting: `http://localhost:3000/auth/reset-password?token=YOUR_TOKEN`

## Production Considerations

1. **Use a dedicated email service** (SendGrid, AWS SES, Mailgun)
2. **Set up proper DNS records** (SPF, DKIM, DMARC)
3. **Use a custom domain** for the FROM address
4. **Monitor email delivery** and bounce rates
5. **Remove development token logging**

## Troubleshooting

### "Email service connection failed"
- Check your email credentials
- Verify 2FA and app password for Gmail
- Check firewall/network restrictions

### "Authentication failed"
- For Gmail: Make sure you're using an app password, not your regular password
- For other providers: Verify username/password combination

### Emails going to spam
- Set up proper SPF/DKIM records
- Use a reputable email service
- Include unsubscribe links
- Use a consistent FROM address

## Security Notes

- Never commit real email credentials to version control
- Use environment variables for all sensitive data
- Regularly rotate email service passwords
- Monitor for suspicious email activity
- Implement rate limiting on password reset requests
