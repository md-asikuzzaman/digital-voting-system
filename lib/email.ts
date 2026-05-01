import nodemailer from "nodemailer";

// Create transporter with Gmail SMTP configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.APP_PASSWORD,
  },
});

/**
 * Generate a random 6-digit verification code
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send verification code to user email
 */
export async function sendVerificationCode(
  email: string,
  code: string,
  electionTitle: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: `Vote Verification Code - ${electionTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Vote Verification</h1>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
            <p style="color: #374151; font-size: 16px; margin: 0 0 20px 0;">
              You have requested to cast your vote in the election: <strong>${electionTitle}</strong>
            </p>
            
            <p style="color: #6b7280; font-size: 14px; margin: 0 0 30px 0;">
              To complete your vote, please enter the verification code below:
            </p>
            
            <div style="background: white; border: 2px solid #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
              <p style="color: #374151; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px;">Your Verification Code</p>
              <h2 style="color: #10b981; font-size: 40px; font-weight: bold; margin: 0; letter-spacing: 5px; font-family: 'Courier New', monospace;">
                ${code}
              </h2>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin: 0 0 20px 0;">
              <strong>Important:</strong> This code will expire in 10 minutes. Do not share this code with anyone.
            </p>
            
            <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              If you did not request this code, please ignore this email and your vote will not be recorded.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Error sending verification email:", error);
    return {
      success: false,
      error: "Failed to send verification code. Please try again later.",
    };
  }
}

/**
 * Send vote confirmation email
 */
export async function sendVoteConfirmation(
  email: string,
  candidateName: string,
  electionTitle: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: `Vote Confirmed - ${electionTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">✓ Vote Confirmed</h1>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
            <p style="color: #374151; font-size: 16px; margin: 0 0 20px 0;">
              Your vote has been successfully recorded!
            </p>
            
            <div style="background: white; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 10px 0;">
                <strong>Election:</strong> ${electionTitle}
              </p>
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                <strong>Candidate:</strong> ${candidateName}
              </p>
            </div>
            
            <p style="color: #9ca3af; font-size: 12px; margin: 0; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px;">
              Thank you for participating in this election!
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Error sending vote confirmation email:", error);
    return { success: false };
  }
}
