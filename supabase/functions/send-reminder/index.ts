import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Reminder message variations
const reminderMessages = [
  "⏰ Time to post! Your audience is waiting for your amazing content!",
  "🚀 Posting time! Let's share something incredible today!",
  "📱 Hey! It's your reminder to post on social media. Make it count!",
  "✨ Social media reminder: Your followers are eager to hear from you!",
  "🎯 Ding ding! Time to connect with your audience. Post now!",
  "💡 Creative reminder: Share your thoughts with the world today!",
  "🌟 Time to shine on social media! Your post awaits.",
  "📣 Posting alert! Keep your content game strong!",
  "🔔 Reminder: Your social media presence matters. Post something awesome!",
  "💪 You've got this! Time to create and share engaging content.",
  "🎨 Time to be creative! Your followers are ready for new content.",
  "📲 Social media calling! It's time to engage your audience.",
  "🌈 Brighten someone's day with a great post! Time to share.",
  "⭐ Reminder: Consistency is key. Time for your scheduled post!",
  "🎉 Posting time! Make today's content unforgettable.",
  "💫 Your audience awaits! Time to deliver amazing content.",
  "📢 Time to speak up! Share your voice on social media.",
  "🏆 Be a champion today! Post your content now.",
  "🔥 Hot reminder: It's time to post and engage!",
  "💬 Connect with your community now! Posting time has arrived.",
];

function getRandomReminderMessage(): string {
  return reminderMessages[Math.floor(Math.random() * reminderMessages.length)];
}

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ReminderRequest {
  email: string;
  content?: string;
  type?: "single" | "daily_cron";
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      console.log("Missing or invalid authorization header");
      return new Response(
        JSON.stringify({ error: "Unauthorized: Missing authentication token" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create Supabase client with the user's token
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify the JWT and get user claims
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.log("Invalid token:", claimsError?.message);
      return new Response(
        JSON.stringify({ error: "Unauthorized: Invalid authentication token" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const userId = claimsData.claims.sub;
    const userEmail = claimsData.claims.email;
    console.log(`Authenticated user: ${userId}, email: ${userEmail}`);

    // Parse request body
    const { email, content, type = "single" }: ReminderRequest = await req.json();

    // Validate email format
    if (!email || typeof email !== "string") {
      return new Response(
        JSON.stringify({ error: "Email address is required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Verify the email belongs to the authenticated user or their reminders
    // First check if email matches the authenticated user's email
    if (trimmedEmail.toLowerCase() !== userEmail?.toLowerCase()) {
      // If not the user's email, verify they have a reminder with this email
      const { data: reminderCheck, error: reminderError } = await supabase
        .from("reminders")
        .select("id")
        .eq("user_id", userId)
        .eq("email", trimmedEmail)
        .limit(1);

      if (reminderError) {
        console.error("Error checking reminder ownership:", reminderError);
        return new Response(
          JSON.stringify({ error: "Failed to verify email ownership" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      if (!reminderCheck || reminderCheck.length === 0) {
        console.log(`User ${userId} tried to send email to unauthorized address: ${trimmedEmail}`);
        return new Response(
          JSON.stringify({ error: "You can only send reminders to your own email address" }),
          { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    }

    console.log(`Sending reminder to: ${trimmedEmail}, type: ${type}`);

    // Sanitize content - limit length and remove potential harmful characters
    const sanitizedContent = content 
      ? content.trim().slice(0, 500) 
      : undefined;

    const reminderMessage = sanitizedContent || getRandomReminderMessage();

    const emailResponse = await resend.emails.send({
      from: "Social Media Scheduler <onboarding@resend.dev>",
      to: [trimmedEmail],
      subject: "⏰ Time to Post on Social Media!",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f9; padding: 40px 20px; margin: 0;">
          <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);">
            <div style="padding: 40px; text-align: center;">
              <div style="font-size: 48px; margin-bottom: 20px;">📱</div>
              <h1 style="color: white; margin: 0 0 20px 0; font-size: 28px; font-weight: bold;">
                Time to Post!
              </h1>
              <p style="color: rgba(255,255,255,0.9); font-size: 18px; line-height: 1.6; margin: 0 0 30px 0;">
                ${reminderMessage.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
              </p>
              <div style="background: rgba(255,255,255,0.2); border-radius: 12px; padding: 20px; margin-bottom: 30px;">
                <p style="color: white; font-size: 14px; margin: 0;">
                  💡 <strong>Pro tip:</strong> Engage with your audience within the first hour of posting for maximum reach!
                </p>
              </div>
              <a href="#" style="display: inline-block; background: white; color: #667eea; padding: 14px 32px; border-radius: 50px; text-decoration: none; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                Start Posting Now →
              </a>
            </div>
            <div style="background: rgba(0,0,0,0.1); padding: 20px; text-align: center;">
              <p style="color: rgba(255,255,255,0.7); font-size: 12px; margin: 0;">
                This is a reminder from your AI Social Media Scheduler.
                <br>
                Stay consistent, stay connected! 🌟
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-reminder function:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred while sending the reminder" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
