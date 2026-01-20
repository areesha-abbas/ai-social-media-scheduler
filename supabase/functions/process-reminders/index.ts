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
];

function getRandomReminderMessage(): string {
  return reminderMessages[Math.floor(Math.random() * reminderMessages.length)];
}

async function sendReminderEmail(email: string, content?: string): Promise<boolean> {
  const reminderMessage = content || getRandomReminderMessage();
  
  try {
    const emailResponse = await resend.emails.send({
      from: "Social Media Scheduler <onboarding@resend.dev>",
      to: [email],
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
    
    console.log(`Email sent successfully to ${email}:`, emailResponse);
    return true;
  } catch (error) {
    console.error(`Failed to send email to ${email}:`, error);
    return false;
  }
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Processing scheduled reminders...");
    
    // Create Supabase client with service role key for full access
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time in UTC
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // Format: HH:MM
    const currentDate = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    
    // Also check one minute before and after to handle timing edge cases
    const oneMinuteBefore = new Date(now.getTime() - 60000);
    const oneMinuteAfter = new Date(now.getTime() + 60000);
    const timeBefore = oneMinuteBefore.toTimeString().slice(0, 5);
    const timeAfter = oneMinuteAfter.toTimeString().slice(0, 5);
    
    console.log(`Current time: ${currentTime}, Date: ${currentDate}`);
    console.log(`Time window: ${timeBefore} to ${timeAfter}`);

    // Fetch active reminders that are due
    // For daily reminders: check if reminder_time matches current time window
    // For one-time reminders: check if reminder_date is today AND reminder_time matches
    const { data: reminders, error: fetchError } = await supabase
      .from("reminders")
      .select("*")
      .eq("is_active", true);

    if (fetchError) {
      console.error("Error fetching reminders:", fetchError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch reminders" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Found ${reminders?.length || 0} active reminders`);

    const results: { email: string; success: boolean; type: string }[] = [];

    for (const reminder of reminders || []) {
      const reminderTime = reminder.reminder_time?.slice(0, 5); // Ensure HH:MM format
      
      // Check if this reminder is due
      let isDue = false;
      
      if (reminder.is_daily) {
        // Daily reminder: check if current time matches (within 1-minute window)
        isDue = reminderTime === currentTime || 
                reminderTime === timeBefore || 
                reminderTime === timeAfter;
                
        // Also check if already sent today
        if (isDue && reminder.last_sent_at) {
          const lastSentDate = new Date(reminder.last_sent_at).toISOString().split('T')[0];
          if (lastSentDate === currentDate) {
            console.log(`Daily reminder ${reminder.id} already sent today, skipping`);
            isDue = false;
          }
        }
      } else {
        // One-time reminder: check if date is today and time matches
        isDue = reminder.reminder_date === currentDate && 
                (reminderTime === currentTime || 
                 reminderTime === timeBefore || 
                 reminderTime === timeAfter);
                 
        // Check if already sent
        if (isDue && reminder.last_sent_at) {
          console.log(`One-time reminder ${reminder.id} already sent, skipping`);
          isDue = false;
        }
      }

      if (isDue) {
        console.log(`Sending reminder ${reminder.id} to ${reminder.email}`);
        
        const success = await sendReminderEmail(reminder.email, reminder.content);
        results.push({ 
          email: reminder.email, 
          success, 
          type: reminder.is_daily ? "daily" : "one-time" 
        });

        if (success) {
          // Update last_sent_at timestamp
          const { error: updateError } = await supabase
            .from("reminders")
            .update({ last_sent_at: now.toISOString() })
            .eq("id", reminder.id);

          if (updateError) {
            console.error(`Failed to update last_sent_at for reminder ${reminder.id}:`, updateError);
          }
          
          // For one-time reminders, optionally deactivate after sending
          if (!reminder.is_daily) {
            const { error: deactivateError } = await supabase
              .from("reminders")
              .update({ is_active: false })
              .eq("id", reminder.id);
              
            if (deactivateError) {
              console.error(`Failed to deactivate one-time reminder ${reminder.id}:`, deactivateError);
            } else {
              console.log(`Deactivated one-time reminder ${reminder.id}`);
            }
          }
        }
      }
    }

    console.log(`Processed ${results.length} reminders`);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: results.length,
        results 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in process-reminders function:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred while processing reminders" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
