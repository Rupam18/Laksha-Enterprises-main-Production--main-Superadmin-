package com.application.poultrypro360.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@poultrypro360.com}")
    private String fromEmail;

    @Value("${app.name:PoultryPro360}")
    private String appName;

    @Value("${spring.profiles.active:default}")
    private String activeProfile;

    public void sendOTPEmail(String toEmail, String otp) {
        try {
            // Check if email is properly configured
            if (fromEmail == null || fromEmail.isEmpty() || fromEmail.equals("your-email@gmail.com")) {
                log.warn("Email service not configured properly. OTP would be sent to: {} with code: {}", toEmail, otp);
                return;
            }

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail, appName);
            helper.setTo(toEmail);
            helper.setSubject(appName + " - Email Verification Code");
            helper.setText(buildOTPEmailBody(otp), true); // true indicates HTML content
            
            mailSender.send(message);
            log.info("OTP email sent successfully to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send OTP email to: {}. Error: {}", toEmail, e.getMessage());
            if ("dev".equalsIgnoreCase(activeProfile)) {
                log.warn("DEVELOPMENT OTP FALLBACK - The OTP code for {} is: {}", toEmail, otp);
            }
            // Don't throw exception to prevent application startup failure
            // In production, you might want to use a fallback notification method
        }
    }

    private String buildOTPEmailBody(String otp) {
        return String.format("""
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Verification - %s</title>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
                    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
                    .header { background: linear-gradient(135deg, #fdbd0a 0%%, #e0a907 100%%); padding: 40px 30px; text-align: center; }
                    .logo { color: #ffffff; font-size: 28px; font-weight: bold; margin: 0; }
                    .content { padding: 40px 30px; }
                    .title { color: #1f2937; font-size: 24px; font-weight: bold; margin: 0 0 20px 0; text-align: center; }
                    .subtitle { color: #6b7280; font-size: 16px; margin: 0 0 30px 0; text-align: center; }
                    .otp-container { background: linear-gradient(135deg, #fef3c7 0%%, #fde68a 100%%); border: 2px solid #f59e0b; border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0; }
                    .otp-code { font-size: 36px; font-weight: bold; color: #92400e; letter-spacing: 8px; margin: 10px 0; font-family: 'Courier New', monospace; }
                    .otp-label { color: #92400e; font-size: 14px; font-weight: 600; margin: 0; }
                    .info-box { background-color: #f3f4f6; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0; border-radius: 0 8px 8px 0; }
                    .info-text { color: #374151; font-size: 14px; margin: 0; line-height: 1.6; }
                    .footer { background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb; }
                    .footer-text { color: #6b7280; font-size: 14px; margin: 0 0 10px 0; }
                    .footer-link { color: #f59e0b; text-decoration: none; font-weight: 600; }
                    .footer-link:hover { text-decoration: underline; }
                    .divider { height: 1px; background: linear-gradient(90deg, transparent, #e5e7eb, transparent); margin: 30px 0; }
                    .highlight { color: #f59e0b; font-weight: 600; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 class="logo">%s</h1>
                    </div>
                    
                    <div class="content">
                        <h2 class="title">Welcome to %s!</h2>
                        <p class="subtitle">Thank you for joining our poultry management platform</p>
                        
                        <div class="otp-container">
                            <p class="otp-label">Your Email Verification Code</p>
                            <div class="otp-code">%s</div>
                        </div>
                        
                        <div class="info-box">
                            <p class="info-text">
                                <strong>Important:</strong> This verification code will expire in <span class="highlight">10 minutes</span> for security reasons.
                                Please enter this code in the registration form to complete your account setup.
                            </p>
                        </div>
                        
                        <div class="divider"></div>
                        
                        <p class="info-text">
                            If you didn't request this verification code, please ignore this email. 
                            Your account will not be created without completing the verification process.
                        </p>
                    </div>
                    
                    <div class="footer">
                        <p class="footer-text">Best regards,</p>
                        <p class="footer-text">The <strong>%s</strong> Team</p>
                        <p class="footer-text">
                            <a href="#" class="footer-link">Visit our website</a> | 
                            <a href="#" class="footer-link">Contact Support</a>
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """, appName, appName, appName, otp, appName);
    }
}

