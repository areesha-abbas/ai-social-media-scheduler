import { Check, Sparkles, Zap, Building2, Crown } from "lucide-react";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlanFeature {
  text: string;
  included: boolean;
}

interface PricingPlan {
  name: string;
  price: number;
  description: string;
  icon: React.ElementType;
  features: PlanFeature[];
  popular?: boolean;
  buttonText: string;
}

const plans: PricingPlan[] = [
  {
    name: "Basic",
    price: 9,
    description: "Perfect for getting started with AI-powered social media",
    icon: Sparkles,
    buttonText: "Select Plan",
    features: [
      { text: "10 AI captions per day", included: true },
      { text: "20 scheduled posts per month", included: true },
      { text: "Email reminders", included: true },
      { text: "Basic templates", included: true },
      { text: "Community support", included: true },
      { text: "Advanced templates", included: false },
      { text: "Analytics dashboard", included: false },
      { text: "Priority support", included: false },
    ],
  },
  {
    name: "Pro",
    price: 29,
    description: "For power users who need unlimited access",
    icon: Zap,
    popular: true,
    buttonText: "Get Started",
    features: [
      { text: "Unlimited AI captions", included: true },
      { text: "100 scheduled posts per month", included: true },
      { text: "Email reminders", included: true },
      { text: "Advanced templates", included: true },
      { text: "Priority email support", included: true },
      { text: "Basic analytics", included: true },
      { text: "Custom branding", included: false },
      { text: "Multi-platform hints", included: false },
    ],
  },
  {
    name: "Business",
    price: 79,
    description: "For teams and businesses scaling their presence",
    icon: Building2,
    buttonText: "Contact Sales",
    features: [
      { text: "Everything in Pro", included: true },
      { text: "Unlimited scheduled posts", included: true },
      { text: "Custom branding", included: true },
      { text: "Advanced analytics dashboard", included: true },
      { text: "Multi-platform hints", included: true },
      { text: "Priority 24/7 support", included: true },
      { text: "Team collaboration", included: true },
      { text: "API access", included: true },
    ],
  },
];

function PricingCard({ plan }: { plan: PricingPlan }) {
  const Icon = plan.icon;

  const handleSelectPlan = () => {
    // TODO: Integrate with Stripe/PayPal payment gateway
    // Example: redirect to checkout with plan ID
    console.log(`Selected plan: ${plan.name}`);
    // Future implementation:
    // await stripe.redirectToCheckout({ priceId: plan.stripePriceId });
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl border bg-card p-6 lg:p-8 transition-all duration-300 hover:shadow-custom-lg",
        plan.popular
          ? "border-primary shadow-custom-lg scale-105 z-10"
          : "border-border shadow-custom-md hover:-translate-y-1"
      )}
    >
      {/* Popular badge */}
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-1.5 gradient-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium shadow-glow">
            <Crown className="h-3.5 w-3.5" />
            Most Popular
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-6">
        <div
          className={cn(
            "inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4",
            plan.popular
              ? "gradient-primary shadow-glow"
              : "bg-secondary"
          )}
        >
          <Icon
            className={cn(
              "h-6 w-6",
              plan.popular ? "text-primary-foreground" : "text-primary"
            )}
          />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
      </div>

      {/* Price */}
      <div className="text-center mb-6">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-4xl lg:text-5xl font-bold text-foreground">
            ${plan.price}
          </span>
          <span className="text-muted-foreground">/month</span>
        </div>
      </div>

      {/* CTA Button */}
      <Button
        onClick={handleSelectPlan}
        variant={plan.popular ? "gradient" : "outline"}
        className={cn(
          "w-full mb-6",
          plan.popular && "shadow-glow"
        )}
        size="lg"
      >
        {plan.buttonText}
      </Button>

      {/* Features */}
      <div className="space-y-3">
        {plan.features.map((feature, index) => (
          <div
            key={index}
            className={cn(
              "flex items-center gap-3 text-sm",
              feature.included ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <div
              className={cn(
                "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center",
                feature.included
                  ? "bg-success/10 text-success"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {feature.included ? (
                <Check className="h-3 w-3" />
              ) : (
                <span className="w-1.5 h-0.5 bg-current rounded-full" />
              )}
            </div>
            <span className={cn(!feature.included && "line-through")}>
              {feature.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Subscription() {
  return (
    <PageLayout>
      <div className="min-h-screen py-12 lg:py-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
            <h1 className="text-3xl lg:text-5xl font-bold mb-4">
              Choose Your <span className="text-gradient">Plan</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Select the plan that fits your needs and start supercharging your
              social media workflow.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-start">
            {plans.map((plan) => (
              <PricingCard key={plan.name} plan={plan} />
            ))}
          </div>

          {/* Footer Note */}
          <div className="text-center mt-12 lg:mt-16">
            <p className="text-sm text-muted-foreground mb-4">
              All plans include a 14-day free trial. No credit card required.
            </p>
            <p className="text-xs text-muted-foreground">
              Need a custom plan?{" "}
              <a
                href="#"
                className="text-primary hover:underline font-medium"
                onClick={(e) => {
                  e.preventDefault();
                  // TODO: Open contact/sales modal or redirect to contact page
                  console.log("Contact sales clicked");
                }}
              >
                Contact our sales team
              </a>
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
