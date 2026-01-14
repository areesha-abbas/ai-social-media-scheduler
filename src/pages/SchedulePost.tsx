import { useState } from "react";
import { Calendar, Clock, ImagePlus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PageLayout } from "@/components/layout/PageLayout";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";

interface ScheduledPost {
  id: string;
  content: string;
  scheduledDate: Date;
  image?: string;
  status: "pending" | "reminded" | "posted";
}

export default function SchedulePost() {
  const [content, setContent] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [posts, setPosts] = useState<ScheduledPost[]>([
    // Demo posts for showcase
    {
      id: "1",
      content: "🚀 Exciting news coming soon! Stay tuned for our biggest announcement yet. #ComingSoon #Innovation",
      scheduledDate: new Date(Date.now() + 86400000), // Tomorrow
      status: "pending",
    },
    {
      id: "2",
      content: "Happy Monday everyone! Let's make this week count. 💪 #MondayMotivation",
      scheduledDate: new Date(Date.now() + 172800000), // Day after tomorrow
      status: "reminded",
    },
  ]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Please enter post content");
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      toast.error("Please select a date and time");
      return;
    }

    const dateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    
    if (dateTime <= new Date()) {
      toast.error("Scheduled time must be in the future");
      return;
    }

    const newPost: ScheduledPost = {
      id: Date.now().toString(),
      content,
      scheduledDate: dateTime,
      image: imagePreview || undefined,
      status: "pending",
    };

    setPosts([newPost, ...posts]);
    
    // Reset form
    setContent("");
    setScheduledDate("");
    setScheduledTime("");
    setImagePreview(null);

    toast.success("Post scheduled successfully!");
    
    // TODO: Integrate with backend API (Supabase) to store scheduled posts
    // TODO: Set up email/notification reminders via edge functions
  };

  const handleDelete = (id: string) => {
    setPosts(posts.filter((post) => post.id !== id));
    toast.success("Post deleted");
    
    // TODO: Delete from backend database
  };

  const getStatusBadge = (status: ScheduledPost["status"]) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-warning/10 text-warning border-warning/20">Pending</Badge>;
      case "reminded":
        return <Badge className="bg-primary/10 text-primary border-primary/20">Reminded</Badge>;
      case "posted":
        return <Badge className="bg-success/10 text-success border-success/20">Posted</Badge>;
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary mb-6 shadow-glow">
              <Calendar className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Schedule a Post
            </h1>
            <p className="text-lg text-muted-foreground">
              Plan your content ahead and never miss the perfect posting time
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="bg-card rounded-2xl border border-border shadow-custom-md p-6 md:p-8 animate-fade-in-up">
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Create New Post
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Content */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Post Content
                  </label>
                  <Textarea
                    placeholder="What do you want to share?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[120px] resize-none"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {content.length} / 280 characters
                  </p>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      Date
                    </label>
                    <Input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      min={format(new Date(), "yyyy-MM-dd")}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Time
                    </label>
                    <Input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                    />
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <ImagePlus className="h-4 w-4 inline mr-1" />
                    Image (Optional)
                  </label>
                  <div className="relative">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex items-center justify-center h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors"
                    >
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-full w-full object-cover rounded-xl"
                        />
                      ) : (
                        <div className="text-center text-muted-foreground">
                          <ImagePlus className="h-6 w-6 mx-auto mb-1" />
                          <span className="text-sm">Click to upload</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Submit */}
                <Button variant="gradient" size="lg" type="submit" className="w-full">
                  <Send className="h-5 w-5" />
                  Schedule Post
                </Button>
              </form>
            </div>

            {/* Scheduled Posts List */}
            <div className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
              <h2 className="text-xl font-semibold text-foreground mb-6">
                Scheduled Posts ({posts.length})
              </h2>
              
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {posts.length === 0 ? (
                  <div className="bg-card rounded-xl border border-border p-8 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">
                      No posts scheduled yet. Create your first post!
                    </p>
                  </div>
                ) : (
                  posts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-card rounded-xl border border-border shadow-custom-sm p-5 hover:shadow-custom-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        {getStatusBadge(post.status)}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(post.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <p className="text-foreground text-sm leading-relaxed mb-3 line-clamp-3">
                        {post.content}
                      </p>
                      
                      {post.image && (
                        <img
                          src={post.image}
                          alt="Post preview"
                          className="w-full h-24 object-cover rounded-lg mb-3"
                        />
                      )}
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {format(post.scheduledDate, "MMM d, yyyy 'at' h:mm a")}
                        </span>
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
