import { useState } from "react";
import { Sparkles, Copy, RefreshCw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageLayout } from "@/components/layout/PageLayout";
import { toast } from "sonner";

// Mock AI-generated captions for demo purposes
const mockCaptions = [
  "✨ Embrace the journey, not just the destination. Every step forward is a victory worth celebrating! 🚀 #Motivation #Growth",
  "💡 Innovation isn't just about new ideas—it's about bringing them to life. What will you create today? 🌟 #Innovation #Creativity",
  "🌅 New day, new opportunities. Rise and shine with purpose! ☀️ #MorningMotivation #Success",
  "🎯 Focus on progress, not perfection. Small steps lead to big achievements! 💪 #Goals #Mindset",
  "🌿 Take a moment to appreciate how far you've come. You're doing better than you think! 🙌 #SelfCare #Positivity",
];

export default function AICaptionGenerator() {
  const [topic, setTopic] = useState("");
  const [generatedCaption, setGeneratedCaption] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic or context");
      return;
    }

    setIsGenerating(true);
    
    // Simulate API call delay
    // TODO: Replace with actual AI API call (e.g., OpenAI, Anthropic)
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // For demo, pick a random mock caption
    const randomCaption = mockCaptions[Math.floor(Math.random() * mockCaptions.length)];
    setGeneratedCaption(randomCaption);
    setIsGenerating(false);
    toast.success("Caption generated successfully!");
  };

  const handleCopy = async () => {
    if (!generatedCaption) return;
    
    await navigator.clipboard.writeText(generatedCaption);
    setCopied(true);
    toast.success("Caption copied to clipboard!");
    
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    if (topic.trim()) {
      handleGenerate();
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary mb-6 shadow-glow">
              <Sparkles className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              AI Caption Generator
            </h1>
            <p className="text-lg text-muted-foreground">
              Enter a topic or context and let AI create the perfect caption for your post
            </p>
          </div>

          {/* Input Section */}
          <div className="bg-card rounded-2xl border border-border shadow-custom-md p-6 md:p-8 mb-8 animate-fade-in-up">
            <label className="block text-sm font-medium text-foreground mb-3">
              Enter topic or context
            </label>
            <Textarea
              placeholder="e.g., Product launch announcement, Monday motivation, Behind the scenes of our team..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-[120px] resize-none text-base mb-4"
            />
            <Button
              variant="gradient"
              size="lg"
              className="w-full"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Generate Caption
                </>
              )}
            </Button>
          </div>

          {/* Output Section */}
          {generatedCaption && (
            <div className="bg-card rounded-2xl border border-border shadow-custom-md p-6 md:p-8 animate-scale-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Generated Caption
                </h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRegenerate}
                    disabled={isGenerating}
                  >
                    <RefreshCw className={`h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} />
                    Regenerate
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {generatedCaption}
                </p>
              </div>

              <p className="text-xs text-muted-foreground mt-4 text-center">
                {/* TODO: Replace with actual API integration notice */}
                💡 This is a demo caption. Connect an AI API for personalized results.
              </p>
            </div>
          )}

          {/* Tips Section */}
          <div className="mt-12 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <h3 className="text-lg font-semibold text-foreground mb-4 text-center">
              Tips for Better Captions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: "Be Specific", desc: "Include details about your content for more relevant captions" },
                { title: "Set the Tone", desc: "Mention if you want it professional, casual, or humorous" },
                { title: "Add Context", desc: "Include your target audience or platform preferences" },
              ].map((tip) => (
                <div
                  key={tip.title}
                  className="p-4 rounded-xl bg-card border border-border text-center"
                >
                  <h4 className="font-medium text-foreground mb-1">{tip.title}</h4>
                  <p className="text-sm text-muted-foreground">{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
