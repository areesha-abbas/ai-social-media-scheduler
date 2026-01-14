import { Link } from "react-router-dom";
import { Sparkles, Calendar, Zap, Clock, BarChart3, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageLayout } from "@/components/layout/PageLayout";

const features = [
  {
    icon: Zap,
    title: "AI-Powered Captions",
    description: "Generate engaging captions instantly with advanced AI technology",
  },
  {
    icon: Clock,
    title: "Smart Scheduling",
    description: "Schedule your posts for the perfect time to maximize engagement",
  },
  {
    icon: BarChart3,
    title: "Performance Tracking",
    description: "Monitor your social media performance with detailed analytics",
  },
  {
    icon: Users,
    title: "Multi-Platform",
    description: "Manage all your social accounts from a single dashboard",
  },
];

export default function Index() {
  return (
    <PageLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 py-24 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-custom-sm border border-border mb-8 animate-fade-in">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Powered by Advanced AI
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-fade-in-up">
              <span className="text-foreground">AI Social Media</span>
              <br />
              <span className="text-gradient">Scheduler</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
              Create captivating content, schedule posts effortlessly, and grow your
              social presence with the power of AI.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/ai-caption">
                <Button variant="gradient" size="xl" className="w-full sm:w-auto">
                  <Sparkles className="h-5 w-5" />
                  Generate AI Caption
                </Button>
              </Link>
              <Link to="/schedule">
                <Button variant="gradient-outline" size="xl" className="w-full sm:w-auto">
                  <Calendar className="h-5 w-5" />
                  Schedule a Post
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Streamline your social media workflow with our powerful suite of tools
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group p-6 rounded-2xl bg-card border border-border shadow-custom-sm hover:shadow-custom-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
      <div className="relative overflow-hidden rounded-3xl gradient-primary p-8 md:p-16 text-center">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,_white_1px,_transparent_0)] bg-[length:24px_24px]" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to Transform Your Social Media?
              </h2>
              <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto mb-8">
                Join thousands of creators and businesses using AI to supercharge their social media presence.
              </p>
              <Link to="/ai-caption">
                <Button
                  size="xl"
                  className="bg-card text-foreground hover:bg-card/90 shadow-custom-lg"
                >
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 SocialAI. All rights reserved.
          </p>
        </div>
      </footer>
    </PageLayout>
  );
}
