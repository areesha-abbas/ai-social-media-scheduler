import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Clock, Mail, Send, Trash2, RefreshCw, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PageLayout } from "@/components/layout/PageLayout";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Reminder {
  id: string;
  email: string;
  content: string | null;
  reminder_time: string;
  reminder_date: string | null;
  is_daily: boolean;
  is_active: boolean;
  created_at: string;
}

export default function SchedulePost() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [content, setContent] = useState("");
  const [email, setEmail] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [isDaily, setIsDaily] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pre-fill email from user profile
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Fetch reminders on mount
  useEffect(() => {
    if (user) {
      fetchReminders();
    } else if (!authLoading) {
      setIsLoading(false);
    }
  }, [user, authLoading]);

  const fetchReminders = async () => {
    try {
      const { data, error } = await supabase
        .from("reminders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReminders(data || []);
    } catch (error: any) {
      console.error("Error fetching reminders:", error);
      toast.error("Failed to load reminders");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    if (!reminderTime) {
      toast.error("Please select a time for your reminder");
      return;
    }

    if (!isDaily && !reminderDate) {
      toast.error("Please select a date for your reminder");
      return;
    }

    // Validate future date for one-time reminders
    if (!isDaily) {
      const dateTime = new Date(`${reminderDate}T${reminderTime}`);
      if (dateTime <= new Date()) {
        toast.error("Reminder time must be in the future");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // Save reminder to database with user_id
      const { data, error } = await supabase
        .from("reminders")
        .insert({
          email,
          content: content.trim() || null,
          reminder_time: reminderTime,
          reminder_date: isDaily ? null : reminderDate,
          is_daily: isDaily,
          user_id: user?.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Send immediate confirmation/test email
      const { error: emailError } = await supabase.functions.invoke("send-reminder", {
        body: {
          email,
          content: content.trim() || undefined,
          type: isDaily ? "daily_cron" : "single",
        },
      });

      if (emailError) {
        console.error("Email send error:", emailError);
        toast.warning("Reminder saved but confirmation email failed to send");
      } else {
        toast.success(
          isDaily
            ? "Daily reminder set! You'll receive emails at this time every day."
            : "Reminder set! You'll receive an email at the scheduled time."
        );
      }

      // Add to local state
      setReminders([data, ...reminders]);

      // Reset form
      setContent("");
      setEmail("");
      setReminderDate("");
      setReminderTime("");
      setIsDaily(false);
    } catch (error: any) {
      console.error("Error creating reminder:", error);
      toast.error("Failed to create reminder. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("reminders").delete().eq("id", id);

      if (error) throw error;

      setReminders(reminders.filter((r) => r.id !== id));
      toast.success("Reminder deleted");
    } catch (error: any) {
      console.error("Error deleting reminder:", error);
      toast.error("Failed to delete reminder");
    }
  };

  const handleToggleActive = async (id: string, currentState: boolean) => {
    try {
      const { error } = await supabase
        .from("reminders")
        .update({ is_active: !currentState })
        .eq("id", id);

      if (error) throw error;

      setReminders(
        reminders.map((r) =>
          r.id === id ? { ...r, is_active: !currentState } : r
        )
      );
      toast.success(currentState ? "Reminder paused" : "Reminder activated");
    } catch (error: any) {
      console.error("Error updating reminder:", error);
      toast.error("Failed to update reminder");
    }
  };

  const isReminderPast = (reminder: Reminder): boolean => {
    if (reminder.is_daily) return false; // Daily reminders are never "past"
    if (!reminder.reminder_date) return false;
    
    const reminderDateTime = new Date(`${reminder.reminder_date}T${reminder.reminder_time}`);
    return reminderDateTime < new Date();
  };

  const getStatusBadge = (reminder: Reminder) => {
    // Check if one-time reminder time has passed
    if (!reminder.is_daily && isReminderPast(reminder)) {
      return (
        <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
          <Send className="h-3 w-3 mr-1" />
          Reminder Sent
        </Badge>
      );
    }
    
    if (!reminder.is_active) {
      return (
        <Badge className="bg-muted text-muted-foreground border-border">
          Paused
        </Badge>
      );
    }
    if (reminder.is_daily) {
      return (
        <Badge className="bg-primary/10 text-primary border-primary/20">
          <RefreshCw className="h-3 w-3 mr-1" />
          Daily
        </Badge>
      );
    }
    return (
      <Badge className="bg-warning/10 text-warning border-warning/20">
        One-time
      </Badge>
    );
  };

  const formatReminderTime = (reminder: Reminder) => {
    const [hours, minutes] = reminder.reminder_time.split(":");
    const timeDate = new Date();
    timeDate.setHours(parseInt(hours), parseInt(minutes));
    const formattedTime = format(timeDate, "h:mm a");

    if (reminder.is_daily) {
      return `Every day at ${formattedTime}`;
    }
    if (reminder.reminder_date) {
      return format(new Date(reminder.reminder_date), "MMM d, yyyy") + ` at ${formattedTime}`;
    }
    return formattedTime;
  };

  // Show login prompt if not authenticated
  if (!authLoading && !user) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-md mx-auto text-center">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary mb-6 shadow-glow">
              <Bell className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-4">
              Sign in to Set Reminders
            </h1>
            <p className="text-muted-foreground mb-8">
              Create an account or sign in to set up personalized posting reminders.
            </p>
            <Button
              variant="gradient"
              size="lg"
              onClick={() => navigate("/auth")}
              className="gap-2"
            >
              <LogIn className="h-5 w-5" />
              Sign In / Sign Up
            </Button>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary mb-6 shadow-glow">
              <Bell className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Posting Reminders
            </h1>
            <p className="text-lg text-muted-foreground">
              Set up email reminders to never forget to post on social media
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="bg-card rounded-2xl border border-border shadow-custom-md p-6 md:p-8 animate-fade-in-up">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Set Up Reminder
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Mail className="h-4 w-4 inline mr-1" />
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* Daily Toggle */}
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    <div>
                      <Label htmlFor="daily-toggle" className="text-sm font-medium">
                        Daily Reminder
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Get reminded every day at the same time
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="daily-toggle"
                    checked={isDaily}
                    onCheckedChange={setIsDaily}
                  />
                </div>

                {/* Date (only for one-time) */}
                {!isDaily && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      <Bell className="h-4 w-4 inline mr-1" />
                      Reminder Date
                    </label>
                    <Input
                      type="date"
                      value={reminderDate}
                      onChange={(e) => setReminderDate(e.target.value)}
                      min={format(new Date(), "yyyy-MM-dd")}
                    />
                  </div>
                )}

                {/* Time */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Clock className="h-4 w-4 inline mr-1" />
                    Reminder Time
                  </label>
                  <Input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    required
                  />
                </div>

                {/* Custom Message (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Custom Message (Optional)
                  </label>
                  <Textarea
                    placeholder="Add a personal note to your reminder..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[80px] resize-none"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Leave empty for random motivational reminders
                  </p>
                </div>

                {/* Submit */}
                <Button
                  variant="gradient"
                  size="lg"
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Setting up...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      {isDaily ? "Set Daily Reminder" : "Set Reminder"}
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Reminders List */}
            <div
              className="animate-fade-in-up"
              style={{ animationDelay: "0.1s" }}
            >
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Your Reminders ({reminders.length})
              </h2>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {isLoading ? (
                  <div className="bg-card rounded-xl border border-border p-8 text-center">
                    <RefreshCw className="h-8 w-8 text-muted-foreground mx-auto mb-3 animate-spin" />
                    <p className="text-muted-foreground">Loading reminders...</p>
                  </div>
                ) : reminders.length === 0 ? (
                  <div className="bg-card rounded-xl border border-border p-8 text-center">
                    <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">
                      No reminders set yet. Create your first reminder!
                    </p>
                  </div>
                ) : (
                  reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className={`bg-card rounded-xl border border-border shadow-custom-sm p-5 hover:shadow-custom-md transition-shadow ${
                        !reminder.is_active ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        {getStatusBadge(reminder)}
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={reminder.is_active}
                            onCheckedChange={() =>
                              handleToggleActive(reminder.id, reminder.is_active)
                            }
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(reminder.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Mail className="h-4 w-4" />
                        <span>{reminder.email}</span>
                      </div>

                      {reminder.content && (
                        <p className="text-foreground text-sm leading-relaxed mb-3 line-clamp-2">
                          {reminder.content}
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatReminderTime(reminder)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
