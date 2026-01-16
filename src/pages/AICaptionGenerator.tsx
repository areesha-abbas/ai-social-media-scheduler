import { useState } from "react";
import { Sparkles, Copy, RefreshCw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageLayout } from "@/components/layout/PageLayout";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const niches = [
  "Health & Fitness",
  "Personal Finance",
  "Technology & Gadgets",
  "Beauty & Skincare",
  "Travel & Adventure",
  "Food & Recipes",
  "Self-Improvement & Productivity",
  "Parenting & Family",
  "Fashion & Style",
  "Gaming",
  "Education & Online Learning",
  "Mental Health & Wellness",
  "Home Decor & DIY",
  "Pets & Animals",
  "Motivation & Inspiration",
];

// Mock AI-generated captions by niche for demo purposes
const mockCaptionsByNiche: Record<string, string[]> = {
  "Health & Fitness": [
    "💪 Your body can do anything—it's your mind you need to convince. Start today! #FitnessMotivation #HealthyLifestyle",
    "🏃‍♀️ Every workout is progress. Every healthy meal is a choice. Keep pushing! #FitLife #Wellness",
    "🥗 Fuel your body like the machine it is. You deserve to feel amazing! #HealthFirst #WellnessJourney",
  ],
  "Personal Finance": [
    "💰 Financial freedom isn't about having more—it's about needing less. Start building wealth today! #MoneyMindset",
    "📈 The best investment you can make is in yourself. Your future self will thank you! #FinancialLiteracy",
    "🏦 Budget like a boss, save like a pro. Your goals are closer than you think! #PersonalFinance",
  ],
  "Technology & Gadgets": [
    "🚀 Tech isn't just about gadgets—it's about possibilities. What will you create today? #TechLife #Innovation",
    "💻 The future is now, and it fits in your pocket. Stay curious, stay connected! #Gadgets #TechNews",
    "🔮 Every great innovation started as a crazy idea. Keep pushing boundaries! #Technology #FutureTech",
  ],
  "Beauty & Skincare": [
    "✨ Glow from within, shine from without. Your skincare routine is self-care! #SkincareAddict #GlowUp",
    "💄 Beauty is being comfortable in your own skin. Embrace your radiance! #BeautyTips #SelfLove",
    "🌸 Your skin tells your story. Make it beautiful with consistent care! #SkincareRoutine #NaturalBeauty",
  ],
  "Travel & Adventure": [
    "🌍 Life is short. The world is wide. Go explore! ✈️ #Wanderlust #TravelMore",
    "🗺️ Adventure is out there—you just have to take the first step. Where next? #TravelDreams",
    "🏔️ Collect moments, not things. Every journey changes you! #AdventureAwaits #ExploreTheWorld",
  ],
  "Food & Recipes": [
    "🍳 Good food is the foundation of genuine happiness. What's cooking today? #FoodLover #HomeCooking",
    "🥘 Life is too short for boring meals. Spice it up! #FoodieLife #RecipeIdeas",
    "🍰 Cooking is love made visible. Share a meal, share the joy! #FoodPhotography #Yummy",
  ],
  "Self-Improvement & Productivity": [
    "🎯 Small daily improvements lead to stunning results. What's your 1% today? #PersonalGrowth #Productivity",
    "📚 Invest in your mind—it compounds forever! #SelfImprovement #LifelongLearning",
    "⚡ Your only limit is you. Break through! #GrowthMindset #Success",
  ],
  "Parenting & Family": [
    "👨‍👩‍👧‍👦 Family isn't just important—it's everything. Cherish every moment! #FamilyFirst #ParentingLife",
    "🏠 The best gift you can give your children is your time. Present over perfect! #MomLife #DadLife",
    "❤️ Building little humans is the greatest adventure! #ParentingJourney #FamilyLove",
  ],
  "Fashion & Style": [
    "👗 Style says who you are without speaking. What's your fashion story? #OOTD #FashionInspo",
    "👠 Dress like you're already famous. Confidence is your best accessory! #StyleTips #FashionLover",
    "✨ Fashion fades, style is eternal. Own your look! #StreetStyle #FashionBlogger",
  ],
  "Gaming": [
    "🎮 Level up in the game, level up in life. Every challenge makes you stronger! #GamerLife #Gaming",
    "🕹️ In a world of players, be a game-changer! #VideoGames #GamingCommunity",
    "🏆 GG doesn't mean it's over—it means we go again! #Esports #GameOn",
  ],
  "Education & Online Learning": [
    "📖 Learning never stops. Every day is a chance to know more! #EducationMatters #LifelongLearner",
    "💡 The beautiful thing about learning is no one can take it away! #OnlineLearning #StudyTips",
    "🎓 Education is the passport to the future. What are you learning today? #StudentLife #Knowledge",
  ],
  "Mental Health & Wellness": [
    "🧠 Your mental health matters. It's okay to not be okay—just don't stay there! #MentalHealthAwareness",
    "🌿 Peace isn't absence of chaos, but calm within. Take care of your mind! #Wellness #Mindfulness",
    "💚 Healing isn't linear. Be patient with yourself! #SelfCare #MentalWellness",
  ],
  "Home Decor & DIY": [
    "🏡 Your home should tell your story. Make it beautiful! #HomeDecor #InteriorDesign",
    "🔨 DIY isn't about saving money—it's about creating with your hands! #DIYProjects #Crafting",
    "✨ Transform your space, transform your life! #HomeStyling #Decor",
  ],
  "Pets & Animals": [
    "🐕 The best therapist has fur and four legs! #DogMom #PetLover",
    "🐱 Home is where my pet is. Unconditional love in its purest form! #CatLife #FurBaby",
    "🐾 Pets leave paw prints on our hearts forever! #AnimalLove #PetLife",
  ],
  "Motivation & Inspiration": [
    "🔥 Your dreams don't have expiration dates. Keep going! #Motivation #DreamBig",
    "⭐ The only way to do great work is to love what you do! #Inspiration #Success",
    "🚀 Believe in yourself. You are capable of amazing things! #Mindset #Goals",
  ],
};

// Fallback generic captions
const genericCaptions = [
  "✨ Embrace the journey, not just the destination. Every step forward is a victory! 🚀 #Motivation #Growth",
  "💡 Innovation isn't just about new ideas—it's about bringing them to life! 🌟 #Innovation #Creativity",
  "🌅 New day, new opportunities. Rise and shine with purpose! ☀️ #MorningMotivation #Success",
];

export default function AICaptionGenerator() {
  const [topic, setTopic] = useState("");
  const [selectedNiche, setSelectedNiche] = useState("");
  const [generatedCaption, setGeneratedCaption] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim() && !selectedNiche) {
      toast.error("Please select a niche or enter a topic");
      return;
    }

    setIsGenerating(true);
    
    // Simulate API call delay
    // TODO: Replace with actual AI API call (e.g., OpenAI, Anthropic)
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    // Get captions based on selected niche
    const captions = selectedNiche 
      ? mockCaptionsByNiche[selectedNiche] || genericCaptions
      : genericCaptions;
    
    const randomCaption = captions[Math.floor(Math.random() * captions.length)];
    
    // Add topic context if provided
    const finalCaption = topic.trim() 
      ? `${randomCaption}\n\n📌 About: ${topic}`
      : randomCaption;
    
    setGeneratedCaption(finalCaption);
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
    if (topic.trim() || selectedNiche) {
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
            {/* Niche Dropdown */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-foreground mb-3">
                Select Your Niche
              </label>
              <Select value={selectedNiche} onValueChange={setSelectedNiche}>
                <SelectTrigger className="w-full h-12 bg-background border-border">
                  <SelectValue placeholder="Choose a niche for your caption..." />
                </SelectTrigger>
                <SelectContent className="bg-card border-border z-50">
                  {niches.map((niche) => (
                    <SelectItem 
                      key={niche} 
                      value={niche}
                      className="cursor-pointer"
                    >
                      {niche}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Topic Input */}
            <label className="block text-sm font-medium text-foreground mb-3">
              Enter topic or context (optional)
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
              disabled={isGenerating || (!topic.trim() && !selectedNiche)}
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
