def get_base_html(title: str, content: str) -> str:
    """Returns the base HTML wrapper for all emails."""
    return f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>{title}</title>
        <style>
            body {{
                margin: 0;
                padding: 0;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: #0e0f10;
                color: #e3e3e3;
            }}
            .container {{
                max-width: 600px;
                margin: 0 auto;
                padding: 40px 20px;
            }}
            .card {{
                background-color: #1a1c1e;
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 24px;
                padding: 40px;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
            }}
            .logo {{
                width: 48px;
                height: 48px;
                background-color: #ffffff;
                border-radius: 12px;
                display: inline-block;
                text-align: center;
                line-height: 48px;
                font-size: 28px;
                font-weight: bold;
                font-style: italic;
                color: #8b5cf6;
                margin-bottom: 24px;
            }}
            .heading {{
                font-size: 24px;
                font-weight: 900;
                margin: 0 0 20px 0;
                color: #ffffff;
            }}
            .text {{
                font-size: 16px;
                line-height: 1.6;
                color: #a3a3a3;
                margin: 0 0 24px 0;
            }}
            .highlight {{
                color: #ffffff;
                font-weight: 600;
            }}
            .button {{
                display: inline-block;
                background: linear-gradient(135deg, #8b5cf6, #b5179e);
                color: #ffffff !important;
                text-decoration: none;
                font-weight: bold;
                padding: 16px 32px;
                border-radius: 12px;
                font-size: 16px;
                margin-top: 10px;
                margin-bottom: 30px;
            }}
            .footer {{
                margin-top: 40px;
                text-align: center;
                font-size: 14px;
                color: #666666;
            }}
            .divider {{
                height: 1px;
                background-color: rgba(255, 255, 255, 0.1);
                margin: 30px 0;
            }}
            .ticket-box {{
                background-color: #0e0f10;
                border: 1px solid rgba(255, 255, 255, 0.05);
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 24px;
            }}
            .ticket-label {{
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 1px;
                color: #8b5cf6;
                font-weight: bold;
                margin-bottom: 8px;
            }}
            .ticket-text {{
                font-size: 15px;
                color: #e3e3e3;
                line-height: 1.5;
                margin: 0;
            }}
            .otp-code {{
                display: inline-block;
                background-color: #0e0f10;
                border: 1px dashed rgba(255, 255, 255, 0.2);
                padding: 16px 24px;
                border-radius: 8px;
                font-size: 32px;
                font-weight: bold;
                letter-spacing: 4px;
                color: #ffffff;
                margin: 20px 0;
            }}
            .alert-box {{
                background-color: rgba(239, 68, 68, 0.1);
                border-left: 4px solid #ef4444;
                padding: 16px;
                border-radius: 0 8px 8px 0;
                margin-top: 24px;
            }}
            .alert-text {{
                margin: 0;
                font-size: 14px;
                color: #fca5a5;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="card">
                <div class="logo">b</div>
                {content}
            </div>
            <div class="footer">
                &copy; 2026 BrewMind AI. All rights reserved.<br>
                <span style="opacity: 0.7;">BrewContent AI Inc, San Francisco, CA</span>
            </div>
        </div>
    </body>
    </html>
    """

def get_ticket_email_html(ticket_ref: str, question: str) -> str:
    """Email sent to users when their ticket is escalated to support."""
    content = f"""
    <h1 class="heading">We've received your request.</h1>
    <p class="text">Hello,</p>
    <p class="text">Thank you for reaching out to BrewMind support. Our AI agent has escalated your request to our human experts. We are looking into this and will get back to you shortly.</p>
    
    <div class="ticket-box">
        <div class="ticket-label">Ticket Reference: {ticket_ref}</div>
        <div class="ticket-label" style="margin-top: 16px; color: #666;">Your Question:</div>
        <p class="ticket-text">{question}</p>
    </div>
    
    <p class="text">You can reply directly to this email to add more information to your ticket.</p>
    <p class="text">Best regards,<br><span class="highlight">The BrewMind Team</span></p>
    """
    return get_base_html("Support Ticket Received", content)


# ==========================================
# SUPABASE ACTIVE AUTHENTICATION TEMPLATES
# ==========================================

def get_supabase_signup_html() -> str:
    """1. Confirm Sign Up"""
    content = """
    <h1 class="heading">Welcome to BrewMind AI</h1>
    <p class="text">Hello,</p>
    <p class="text">Thank you for creating an account! You're just one step away from unlocking the ultimate AI content platform. Please confirm your email address by clicking the button below.</p>
    
    <a href="{{ .ConfirmationURL }}" class="button">Confirm Email Address</a>
    
    <div class="divider"></div>
    
    <p class="text" style="font-size: 14px;">If you didn't create an account with BrewMind, you can safely ignore this email.</p>
    """
    return get_base_html("Confirm your email address", content)

def get_supabase_invite_html() -> str:
    """2. Invite User"""
    content = """
    <h1 class="heading">You've been invited!</h1>
    <p class="text">Hello,</p>
    <p class="text">You have been invited to join BrewMind AI, the advanced content generation platform. Click the button below to accept your invitation and set up your account.</p>
    
    <a href="{{ .ConfirmationURL }}" class="button">Accept Invitation</a>
    
    <div class="divider"></div>
    
    <p class="text" style="font-size: 14px;">If you weren't expecting this invitation, you can simply ignore this email.</p>
    """
    return get_base_html("You have been invited to BrewMind AI", content)

def get_supabase_magic_link_html() -> str:
    """3. Magic Link / OTP"""
    content = """
    <h1 class="heading">Your Magic Link</h1>
    <p class="text">Hello,</p>
    <p class="text">Click the button below to securely sign in to your BrewMind account without a password.</p>
    
    <a href="{{ .ConfirmationURL }}" class="button">Log In to BrewMind</a>
    
    <p class="text">Alternatively, you can enter the following one-time password (OTP) on the login screen:</p>
    
    <div style="text-align: center;">
        <span class="otp-code">{{ .Token }}</span>
    </div>
    
    <div class="divider"></div>
    
    <p class="text" style="font-size: 14px;">This link and code will expire shortly. If you didn't request a login link, you can safely ignore this email.</p>
    """
    return get_base_html("Log in to BrewMind AI", content)

def get_supabase_change_email_html() -> str:
    """4. Change Email Address"""
    content = """
    <h1 class="heading">Confirm Email Change</h1>
    <p class="text">Hello,</p>
    <p class="text">We received a request to change the email address associated with your BrewMind account to this one. Please confirm the change by clicking the button below.</p>
    
    <a href="{{ .ConfirmationURL }}" class="button">Confirm New Email</a>
    
    <div class="divider"></div>
    
    <div class="alert-box">
        <p class="alert-text">If you did not request this change, please ignore this email and contact our support team immediately.</p>
    </div>
    """
    return get_base_html("Confirm your new email address", content)

def get_supabase_reset_html() -> str:
    """5. Reset Password"""
    content = """
    <h1 class="heading">Reset Your Password</h1>
    <p class="text">Hello,</p>
    <p class="text">We received a request to reset the password for your BrewMind account. No changes have been made yet.</p>
    
    <p class="text">To choose a new password, click the button below:</p>
    
    <a href="{{ .ConfirmationURL }}" class="button">Reset Password</a>
    
    <div class="divider"></div>
    
    <p class="text" style="font-size: 14px;">If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
    """
    return get_base_html("Reset your password", content)

def get_supabase_reauthentication_html() -> str:
    """6. Reauthentication"""
    content = """
    <h1 class="heading">Verify Your Identity</h1>
    <p class="text">Hello,</p>
    <p class="text">You are trying to perform a sensitive operation on your BrewMind account. Please use the verification code below to confirm it's really you.</p>
    
    <div style="text-align: center;">
        <span class="otp-code">{{ .Token }}</span>
    </div>
    
    <div class="divider"></div>
    
    <div class="alert-box">
        <p class="alert-text">If you did not initiate this action, please secure your account by changing your password immediately.</p>
    </div>
    """
    return get_base_html("Verify your identity", content)


# ==========================================
# SUPABASE NOTIFICATION TEMPLATES (PASSIVE)
# ==========================================

def get_supabase_password_changed_html() -> str:
    """7. Password Changed"""
    content = """
    <h1 class="heading">Security Alert: Password Changed</h1>
    <p class="text">Hello,</p>
    <p class="text">This is a security notification to inform you that the password for your BrewMind account has been successfully updated.</p>
    
    <p class="text">No further action is required if you made this change.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't change your password?</strong> Your account may be compromised. Please reset your password immediately and contact support.</p>
    </div>
    """
    return get_base_html("Your password has been changed", content)

def get_supabase_email_changed_html() -> str:
    """8. Email Address Changed"""
    content = """
    <h1 class="heading">Security Alert: Email Changed</h1>
    <p class="text">Hello,</p>
    <p class="text">This is a security notification to inform you that the email address associated with your BrewMind account has been successfully updated.</p>
    
    <p class="text">Future communications and login attempts will use your new email address.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't authorize this change?</strong> Your account may be compromised. Please contact BrewMind support immediately.</p>
    </div>
    """
    return get_base_html("Your email address has been changed", content)

def get_supabase_phone_changed_html() -> str:
    """9. Phone Number Changed"""
    content = """
    <h1 class="heading">Security Alert: Phone Number Updated</h1>
    <p class="text">Hello,</p>
    <p class="text">This is a security notification to inform you that the phone number associated with your BrewMind account has been updated.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't authorize this change?</strong> Please review your account settings and contact support if necessary.</p>
    </div>
    """
    return get_base_html("Your phone number has been updated", content)

def get_supabase_signin_linked_html() -> str:
    """10. Sign-in Method Linked"""
    content = """
    <h1 class="heading">New Sign-in Method Linked</h1>
    <p class="text">Hello,</p>
    <p class="text">A new sign-in method (such as Google or GitHub) has been successfully linked to your BrewMind account.</p>
    
    <p class="text">You can now use this method to log in to your account securely.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't link a new account?</strong> Please review your security settings immediately.</p>
    </div>
    """
    return get_base_html("A new sign-in method was linked to your account", content)

def get_supabase_signin_removed_html() -> str:
    """11. Sign-in Method Removed"""
    content = """
    <h1 class="heading">Sign-in Method Removed</h1>
    <p class="text">Hello,</p>
    <p class="text">A sign-in method has been removed from your BrewMind account.</p>
    
    <p class="text">You will no longer be able to use that specific method to access your account.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't remove this method?</strong> Please review your account security settings.</p>
    </div>
    """
    return get_base_html("A sign-in method was removed from your account", content)

def get_supabase_mfa_added_html() -> str:
    """12. MFA Method Added"""
    content = """
    <h1 class="heading">MFA Enabled</h1>
    <p class="text">Hello,</p>
    <p class="text">Multi-Factor Authentication (MFA) has been successfully enabled on your BrewMind account. This adds an extra layer of security to your login process.</p>
    
    <p class="text">From now on, you'll need to provide an authentication code when signing in.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't enable MFA?</strong> Someone may have gained access to your account. Please contact support immediately.</p>
    </div>
    """
    return get_base_html("MFA has been enabled on your account", content)

def get_supabase_mfa_removed_html() -> str:
    """13. MFA Method Removed"""
    content = """
    <h1 class="heading">Security Alert: MFA Disabled</h1>
    <p class="text">Hello,</p>
    <p class="text">Multi-Factor Authentication (MFA) has been disabled on your BrewMind account. Your account is now less secure.</p>
    
    <p class="text">We recommend re-enabling MFA as soon as possible to keep your account safe.</p>
    
    <div class="alert-box">
        <p class="alert-text"><strong>Didn't disable MFA?</strong> Your account may be severely compromised. Please reset your password and contact support immediately.</p>
    </div>
    """
    return get_base_html("MFA has been disabled on your account", content)
