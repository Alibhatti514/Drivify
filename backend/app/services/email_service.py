from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from app.core.config import settings
from pydantic import EmailStr
import os
from tempfile import NamedTemporaryFile

conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

fast_mail = FastMail(conf)

support_conf = ConnectionConfig(
    MAIL_USERNAME=settings.SUPPORT_MAIL_USERNAME,
    MAIL_PASSWORD=settings.SUPPORT_MAIL_PASSWORD,
    MAIL_FROM=settings.SUPPORT_MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

fast_mail_support = FastMail(support_conf)

async def send_verification_email(email: EmailStr, token: str):
    verification_link = f"{settings.BACKEND_URL}/api/auth/verify/{token}"

    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0" 
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo / Brand -->
                            <tr>
                                <td align="center" style="font-size:28px; font-weight:bold; color:#2c3e50;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:20px 0; font-size:20px; color:#333;">
                                    Verify Your Account
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    Welcome to <b>Drivify</b>! <br><br>
                                    You're just one step away from unlocking seamless car rentals.
                                    Please confirm your email address by clicking the button below:
                                </td>
                            </tr>

                            <!-- Button -->
                            <tr>
                                <td align="center" style="padding:25px 0;">
                                    <a href="{verification_link}" 
                                       style="background-color:#27ae60; color:#ffffff; padding:12px 25px; 
                                              text-decoration:none; border-radius:6px; font-weight:bold; display:inline-block;">
                                        Verify My Account
                                    </a>
                                </td>
                            </tr>

                            <!-- Fallback -->
                            <tr>
                                <td style="font-size:12px; color:#888;">
                                    If the button doesn't work, copy and paste this link into your browser:
                                    <br>
                                    <a href="{verification_link}" style="color:#3498db;">{verification_link}</a>
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:30px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="🚗 Verify Your Drivify Account",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html
    )

    await fast_mail.send_message(message)

async def send_otp_email(email: EmailStr, otp: str):
    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0"
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo -->
                            <tr>
                                <td align="center" style="font-size:26px; font-weight:bold; color:#2c3e50;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:15px 0; font-size:20px; color:#333;">
                                    Security Verification
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    We received a request to update your profile.  
                                    To keep your account secure, please use the verification code below:
                                </td>
                            </tr>

                            <!-- OTP Box -->
                            <tr>
                                <td align="center" style="padding:25px 0;">
                                    <div style="
                                        font-size:28px;
                                        font-weight:bold;
                                        letter-spacing:6px;
                                        background:#f1f3f5;
                                        padding:15px 25px;
                                        display:inline-block;
                                        border-radius:8px;
                                        color:#2c3e50;">
                                        {otp}
                                    </div>
                                </td>
                            </tr>

                            <!-- Expiry -->
                            <tr>
                                <td align="center" style="font-size:13px; color:#888;">
                                    ⏳ This code will expire in <b>1 minute</b>.
                                </td>
                            </tr>

                            <!-- Warning -->
                            <tr>
                                <td style="padding-top:20px; font-size:12px; color:#999; line-height:1.5;">
                                    If you did not request this, please ignore this email or contact support immediately.
                                    Never share your OTP with anyone for your safety.
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:25px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="🔐 Your Drivify OTP Code",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html
    )

    await fast_mail.send_message(message)

async def send_forgot_password_email(email: EmailStr, token: str):
    reset_link = f"{settings.FRONTEND_URL}/reset-password/{token}"

    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0"
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo -->
                            <tr>
                                <td align="center" style="font-size:26px; font-weight:bold; color:#2c3e50;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:15px 0; font-size:20px; color:#333;">
                                    Reset Your Password
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    We received a request to reset your password.  
                                    Click the button below to securely set a new password.
                                </td>
                            </tr>

                            <!-- Button -->
                            <tr>
                                <td align="center" style="padding:25px 0;">
                                    <div style="background-color:#e67e22; color:#ffffff; padding:15px 30px; 
                                               text-decoration:none; border-radius:6px; font-weight:bold; 
                                               display:inline-block; font-size: 24px; letter-spacing: 4px;">
                                        {token}
                                    </div>
                                </td>
                            </tr>

                            <!-- Fallback -->
                            <tr>
                                <td style="font-size:12px; color:#888;">
                                    This code is valid for exactly 15 minutes. 
                                    If you did not request this, you can safely ignore this email.
                                </td>
                            </tr>

                            <!-- Warning -->
                            <tr>
                                <td style="padding-top:20px; font-size:12px; color:#999; line-height:1.5;">
                                    If you did not request a password reset, please ignore this email.  
                                    Your account remains secure and no changes will be made.
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:25px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="🔑 Reset Your Drivify Password",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html
    )

    await fast_mail.send_message(message)

async def send_invoice_email(email: EmailStr, pdf_bytes: bytes, filename: str):
    # Save PDF temporarily with exact user filename
    file_path = f"/tmp/{filename}"
    with open(file_path, "wb") as f:
        f.write(pdf_bytes)

    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0"
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo -->
                            <tr>
                                <td align="center" style="font-size:26px; font-weight:bold; color:#2c3e50;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:15px 0; font-size:20px; color:#333;">
                                    Your Rental Invoice
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    Thank you for choosing <b>Drivify</b>! <br><br>
                                    We hope you had a smooth and comfortable ride.  
                                    Your invoice is attached to this email for your reference.
                                </td>
                            </tr>

                            <!-- Highlight -->
                            <tr>
                                <td align="center" style="padding:20px 0;">
                                    <div style="
                                        background:#ecf9f1;
                                        color:#27ae60;
                                        padding:12px 18px;
                                        border-radius:6px;
                                        font-weight:bold;
                                        display:inline-block;">
                                        ✅ Payment Successful
                                    </div>
                                </td>
                            </tr>

                            <!-- Extra Info -->
                            <tr>
                                <td style="font-size:13px; color:#666; line-height:1.6;">
                                    📄 You can download and keep this invoice for your records. <br>
                                    💬 If you have any questions, our support team is always here to help.
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:25px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="🧾 Your Drivify Invoice",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html,
        attachments=[file_path]
    )

    await fast_mail.send_message(message)
    
    # Cleanup physical temp duplicate securely
    try:
        import os
        os.remove(file_path)
    except Exception:
        pass

async def send_booking_otp_email(email: EmailStr, otp: str):
    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0"
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo -->
                            <tr>
                                <td align="center" style="font-size:26px; font-weight:bold; color:#2c3e50;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:15px 0; font-size:20px; color:#333;">
                                    Booking Confirmation
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    You're almost done! <br><br>
                                    To securely confirm your car rental booking, please enter the verification code below:
                                </td>
                            </tr>

                            <!-- OTP Box -->
                            <tr>
                                <td align="center" style="padding:25px 0;">
                                    <div style="
                                        font-size:30px;
                                        font-weight:bold;
                                        letter-spacing:8px;
                                        background:#f1f3f5;
                                        padding:15px 25px;
                                        display:inline-block;
                                        border-radius:8px;
                                        color:#2c3e50;">
                                        {otp}
                                    </div>
                                </td>
                            </tr>

                            <!-- Expiry -->
                            <tr>
                                <td align="center" style="font-size:13px; color:#888;">
                                    ⏳ This code will expire in <b>1 minute</b>.
                                </td>
                            </tr>

                            <!-- Security Note -->
                            <tr>
                                <td style="padding-top:20px; font-size:12px; color:#999; line-height:1.5;">
                                    For your security, do not share this code with anyone.  
                                    If you did not initiate this booking, please ignore this email or contact support immediately.
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:25px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="🚗 Your Drivify Booking OTP Code",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html
    )

    await fast_mail.send_message(message)

async def send_fine_email(email: EmailStr, model: str, days: int, fine: float):
    html_content = f"""
    <html>
        <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f6f8;">
            <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
                <tr>
                    <td align="center">
                        <table width="500" cellpadding="0" cellspacing="0"
                               style="background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 5px 15px rgba(0,0,0,0.08);">

                            <!-- Logo -->
                            <tr>
                                <td align="center" style="font-size:26px; font-weight:bold; color:#c0392b;">
                                    🚗 Drivify
                                </td>
                            </tr>

                            <!-- Title -->
                            <tr>
                                <td align="center" style="padding:15px 0; font-size:20px; color:#333;">
                                    ⚠️ Overdue Rental Alert
                                </td>
                            </tr>

                            <!-- Message -->
                            <tr>
                                <td style="font-size:14px; color:#555; line-height:1.6;">
                                    Your rental for the <b>{model}</b> is overdue by <b>{days} day(s)</b>. <br><br>
                                    A penalty of <b>PKR {fine}</b> has been applied to your account. 
                                    Please settle this balance immediately via your dashboard to avoid further charges.
                                </td>
                            </tr>

                            <!-- Action Button -->
                            <tr>
                                <td align="center" style="padding:25px 0;">
                                    <a href="{settings.FRONTEND_URL}/dashboard" 
                                       style="background-color:#c0392b; color:#ffffff; padding:12px 25px; 
                                              text-decoration:none; border-radius:6px; font-weight:bold; display:inline-block;">
                                        Clear Balance Now
                                    </a>
                                </td>
                            </tr>

                            <!-- Warning -->
                            <tr>
                                <td style="padding-top:15px; font-size:12px; color:#999; line-height:1.5;">
                                    Ignoring this notice may result in additional penalties or legal action.  
                                    Contact support if you believe this is an error.
                                </td>
                            </tr>

                            <!-- Footer -->
                            <tr>
                                <td style="padding-top:25px; font-size:12px; color:#aaa; text-align:center;">
                                    © 2026 Drivify Car Rental <br>
                                    Drive Smart. Drive Easy.
                                </td>
                            </tr>

                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
    """

    message = MessageSchema(
        subject="⚠️ URGENT: Drivify Overdue Fine Issued",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html
    )

    await fast_mail.send_message(message)

async def send_subscription_email(email: EmailStr):
    body_html = """
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <p>Dear Valued Customer,</p>
        <p>Welcome to <strong>Drivify Car Rental</strong> – we’re thrilled to have you on board!</p>
        <p>Thank you for subscribing to our newsletter. You’ve just unlocked access to a smarter, smoother, and more affordable way to travel. Whether you're planning a quick city ride, a weekend getaway, or a long road trip, Drivify is here to drive your journey forward.</p>
        
        <h3 style="color: #0d6efd; margin-top: 25px;">🚘 Why Choose Drivify?</h3>
        <ul style="list-style-type: none; padding-left: 0;">
            <li style="margin-bottom: 8px;">✔️ Wide range of vehicles – from budget-friendly to luxury rides</li>
            <li style="margin-bottom: 8px;">✔️ Affordable daily, weekly, and monthly rental plans</li>
            <li style="margin-bottom: 8px;">✔️ Easy booking process – anytime, anywhere</li>
            <li style="margin-bottom: 8px;">✔️ Reliable service with well-maintained cars</li>
        </ul>

        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 5px solid #198754; margin: 25px 0;">
            <h4 style="margin-top: 0; color: #198754;">🎉 Exclusive Welcome Offer</h4>
            <p style="margin-bottom: 0;">As a new subscriber, enjoy a special discount on your first booking with us. Use code: <strong style="color: #0d6efd; font-size: 1.1em;">WELCOME10</strong> and hit the road for less!</p>
        </div>

        <h4 style="color: #6c757d; margin-top: 25px;">📍 Wherever you go, go with comfort.</h4>
        <p>Drivify ensures a hassle-free experience so you can focus on what truly matters – the journey.</p>
        
        <p>Stay tuned for exciting offers, travel tips, and exclusive deals coming your way!</p>
        <p>If you have any questions, feel free to reach out to our support team anytime.</p>
        
        <br>
        <p>Warm regards,<br>
        <strong>Team Drivify</strong><br>
        <em>Drive Smart. Drive Easy.</em></p>
    </div>
    """
    
    message = MessageSchema(
        subject="Welcome to Drivify Car Rental – we’re thrilled to have you on board!",
        recipients=[email],
        body=body_html,
        subtype=MessageType.html
    )
    # Crucially send through the secondary driver natively!
    await fast_mail_support.send_message(message)

async def send_recurring_promo_email(email: EmailStr, coupon_code: str):
    body_html = f"""
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <p>Hello again,</p>
        <p>Ready for your next journey? Let us help make it even more affordable.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 5px solid #0d6efd; margin: 25px 0;">
            <h4 style="margin-top: 0; color: #0d6efd;">🎁 Your Exclusive 5% Discount</h4>
            <p style="margin-bottom: 0;">Here is your unique 5% off promotional code: <strong style="color: #0d6efd; font-size: 1.1em; letter-spacing: 1px;">{coupon_code}</strong></p>
        </div>

        <h4 style="color: #6c757d; margin-top: 25px;">🚘 Why Wait?</h4>
        <p>Apply this exclusive single-use coupon at checkout. Don't let your next adventure wait!</p>
        
        <br>
        <p>Warm regards,<br>
        <strong>Team Drivify</strong><br>
        <em>Drive Smart. Drive Easy.</em></p>
    </div>
    """
    
    message = MessageSchema(
        subject="🎁 Drivify Extra: Here's a 5% off coupon just for you!",
        recipients=[email],
        body=body_html,
        subtype=MessageType.html
    )
    
    await fast_mail_support.send_message(message)
