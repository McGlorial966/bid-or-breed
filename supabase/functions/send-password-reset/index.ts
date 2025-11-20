
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PasswordResetRequest {
  email: string;
}

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
    
    const { email }: PasswordResetRequest = await req.json();

    // Input validation
    if (!email || typeof email !== 'string') {
      return new Response(
        JSON.stringify({ 
          error: 'Email is required',
          success: false 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate email format
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 255) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid email format',
          success: false 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Generate reset token using our database function
    const { data: tokenData, error: tokenError } = await supabase
      .rpc('create_password_reset_token', { user_email: trimmedEmail });

    if (tokenError) {
      // Log error but return generic message to prevent email enumeration
      console.error('Error generating reset token:', tokenError);
      return new Response(
        JSON.stringify({ 
          message: 'If an account exists with this email, a password reset link has been sent.',
          success: true
        }),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    if (!tokenData || !tokenData.token) {
      // Return generic message to prevent email enumeration
      return new Response(
        JSON.stringify({ 
          message: 'If an account exists with this email, a password reset link has been sent.',
          success: true
        }),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const resetToken = tokenData;
    const resetUrl = `${req.headers.get('origin')}/reset-password/${resetToken}`;

    // Send password reset email
    const emailResponse = await resend.emails.send({
      from: 'Bid & Breed <noreply@bidandbreed.com>',
      to: [trimmedEmail],
      subject: 'Reset Your Bid & Breed Password',
      html: `
        <div style="max-width: 600px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;">
          <div style="background: linear-gradient(135deg, #1a5f3f 0%, #2d8f5f 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Bid & Breed</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Password Reset Request</p>
          </div>
          
          <div style="background: white; padding: 40px 30px; border-left: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb;">
            <h2 style="color: #1a5f3f; margin: 0 0 20px 0; font-size: 24px;">Reset Your Password</h2>
            
            <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 25px 0;">
              We received a request to reset your password for your <strong>Bid & Breed</strong> account. 
              Click the button below to create a new password.
            </p>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${resetUrl}" 
                 style="background: linear-gradient(135deg, #1a5f3f 0%, #2d8f5f 100%); 
                        color: white; 
                        text-decoration: none; 
                        padding: 15px 30px; 
                        border-radius: 8px; 
                        font-weight: 600; 
                        font-size: 16px; 
                        display: inline-block;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                Reset Password
              </a>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #fbbf24;">
              <p style="color: #92400e; font-size: 14px; margin: 0; font-weight: 500;">
                ⚠️ <strong>Important:</strong> This link will expire in 1 hour for security reasons.
              </p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin: 25px 0 0 0;">
              If you didn't request this password reset, you can safely ignore this email. 
              Your password will remain unchanged.
            </p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; text-align: center; border: 1px solid #e5e7eb; border-top: none;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              © 2024 Bid & Breed. All rights reserved.<br>
              If you're having trouble clicking the button, copy and paste this URL into your browser:<br>
              <span style="color: #1a5f3f; word-break: break-all;">${resetUrl}</span>
            </p>
          </div>
        </div>
      `,
    });

    // Return generic success message to prevent email enumeration
    return new Response(
      JSON.stringify({ 
        message: 'If an account exists with this email, a password reset link has been sent.',
        success: true
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    console.error('Unexpected error:', error);
    // Return generic error to prevent information leakage
    return new Response(
      JSON.stringify({ 
        error: 'An error occurred processing your request',
        success: false
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
};

serve(handler);
