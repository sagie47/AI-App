import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  PhoneCall,
  MessageSquare,
  Calendar,
  BarChart3,
  Settings,
  ArrowRight,
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/signin");
  };

  const handleSignup = () => {
    navigate("/signup");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="w-full py-4 px-6 md:px-12 flex items-center justify-between bg-white shadow-sm">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <PhoneCall className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold">AI Call System</h1>
        </div>
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#features"
              className="text-sm font-medium hover:text-primary"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium hover:text-primary"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="text-sm font-medium hover:text-primary"
            >
              Pricing
            </a>
          </nav>
          <Button
            onClick={() => navigate("/signin")}
            variant="outline"
            className="mr-2"
          >
            Log In
          </Button>
          <Button onClick={() => navigate("/signup")}>Get Started</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
              AI-Powered Call Answering for Modern Businesses
            </h1>
            <p className="text-lg text-slate-600 mb-8">
              Let our advanced AI handle your incoming calls, schedule
              appointments, and relay messages while you focus on what matters
              most.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={() => navigate("/signup")}
                className="px-8"
              >
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => {}}>
                Watch Demo
              </Button>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-5 h-5 text-green-500"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>No credit card required</span>
              <span className="mx-2">•</span>
              <span>14-day free trial</span>
              <span className="mx-2">•</span>
              <span>Cancel anytime</span>
            </div>
          </div>
          <div className="relative">
            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
              <div className="p-6 bg-slate-50 border-b border-slate-200">
                <h3 className="font-medium">Incoming Call</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <PhoneCall className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">John Smith</p>
                    <p className="text-sm text-slate-500">+1 (555) 123-4567</p>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <p className="text-sm">
                    "Hello, I'd like to schedule a consultation for next week.
                    I'm available on Tuesday or Thursday afternoon."
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <p className="text-sm">
                    "I'd be happy to help you schedule a consultation. I have
                    availability on Tuesday at 2:00 PM or Thursday at 3:30 PM.
                    Which would work better for you?"
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    Transfer to Agent
                  </Button>
                  <Button size="sm" className="flex-1">
                    Schedule Appointment
                  </Button>
                </div>
              </div>
            </div>
            <div className="absolute -z-10 -bottom-6 -right-6 w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 rounded-xl"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Powerful Features</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Our AI call answering system comes packed with everything you need
              to manage calls efficiently.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<PhoneCall className="h-6 w-6 text-primary" />}
              title="Smart Call Management"
              description="Intelligently handle incoming calls, route to the right person, or take detailed messages."
            />
            <FeatureCard
              icon={<Calendar className="h-6 w-6 text-primary" />}
              title="Appointment Scheduling"
              description="Let AI schedule and manage appointments directly from calls, synced with your calendar."
            />
            <FeatureCard
              icon={<MessageSquare className="h-6 w-6 text-primary" />}
              title="Customizable Responses"
              description="Tailor AI responses to match your brand voice and handle specific business scenarios."
            />
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6 text-primary" />}
              title="Detailed Analytics"
              description="Gain insights from call patterns, customer requests, and AI performance metrics."
            />
            <FeatureCard
              icon={<Settings className="h-6 w-6 text-primary" />}
              title="Integration Hub"
              description="Connect with your CRM, calendar, and other business tools for seamless workflows."
            />
            <FeatureCard
              icon={<PhoneCall className="h-6 w-6 text-primary" />}
              title="Call Transcription"
              description="Automatically transcribe calls for easy reference and searchable archives."
            />
            <FeatureCard
              icon={<MessageSquare className="h-6 w-6 text-primary" />}
              title="Voicemail Management"
              description="Organize, prioritize and respond to voicemails efficiently through the dashboard."
            />
            <FeatureCard
              icon={<Settings className="h-6 w-6 text-primary" />}
              title="AI Personality Settings"
              description="Configure how your AI assistant sounds and responds to create the perfect impression."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6 md:px-12 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Getting started with our AI call system is simple and
              straightforward.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <span className="text-xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">
                Set Up Your Account
              </h3>
              <p className="text-slate-600">
                Sign up, configure your business details, and customize how the
                AI should handle different call scenarios.
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <span className="text-xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">
                Connect Your Number
              </h3>
              <p className="text-slate-600">
                Forward your existing business number to our system or get a new
                dedicated number for the AI to answer.
              </p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <span className="text-xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">
                Manage Through Dashboard
              </h3>
              <p className="text-slate-600">
                Access call history, appointments, and analytics through our
                intuitive dashboard from any device.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Choose the plan that fits your business needs. All plans include
              our core AI call answering features.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-semibold mb-2">Starter</h3>
              <p className="text-slate-600 mb-6">
                Perfect for small businesses
              </p>
              <div className="mb-6">
                <span className="text-4xl font-bold">$49</span>
                <span className="text-slate-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature text="Up to 100 calls per month" />
                <PricingFeature text="Basic call handling" />
                <PricingFeature text="Appointment scheduling" />
                <PricingFeature text="Email notifications" />
                <PricingFeature text="Standard voice options" />
              </ul>
              <Button
                className="w-full"
                variant="outline"
                onClick={handleSignup}
              >
                Get Started
              </Button>
            </div>

            <div className="bg-primary/5 p-8 rounded-xl shadow-sm border border-primary/20 relative">
              <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                MOST POPULAR
              </div>
              <h3 className="text-xl font-semibold mb-2">Professional</h3>
              <p className="text-slate-600 mb-6">For growing businesses</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">$99</span>
                <span className="text-slate-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature text="Up to 500 calls per month" />
                <PricingFeature text="Advanced call routing" />
                <PricingFeature text="Calendar integrations" />
                <PricingFeature text="CRM integrations" />
                <PricingFeature text="Custom voice configuration" />
                <PricingFeature text="Basic analytics" />
              </ul>
              <Button className="w-full" onClick={handleSignup}>
                Get Started
              </Button>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-semibold mb-2">Enterprise</h3>
              <p className="text-slate-600 mb-6">For larger organizations</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">$249</span>
                <span className="text-slate-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <PricingFeature text="Unlimited calls" />
                <PricingFeature text="Priority support" />
                <PricingFeature text="Advanced integrations" />
                <PricingFeature text="Custom AI training" />
                <PricingFeature text="Multi-language support" />
                <PricingFeature text="Advanced analytics" />
                <PricingFeature text="Dedicated account manager" />
              </ul>
              <Button
                className="w-full"
                variant="outline"
                onClick={() => window.location.href = "mailto:sales@example.com"}
              >
                Contact Sales
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 md:px-12 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to transform your call handling?
          </h2>
          <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses using our AI call system to improve
            customer experience and save time.
          </p>
          <Button
            size="lg"
            onClick={() => navigate("/signup")}
            className="px-8"
          >
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <PhoneCall className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">AI Call System</h1>
              </div>
              <p className="text-sm text-slate-400">
                Revolutionizing business communication with AI-powered call
                handling.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Product</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="hover:text-white">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Integrations
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Updates
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Resources</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="hover:text-white">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Tutorials
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Support
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="hover:text-white">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Legal
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-sm text-slate-400 flex flex-col md:flex-row justify-between items-center">
            <p>© 2023 AI Call System. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-white">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-white">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) => {
  return (
    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
      <div className="p-2 bg-white rounded-lg inline-block mb-4 shadow-sm">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-slate-600">{description}</p>
    </div>
  );
};

const PricingFeature = ({ text }: { text: string }) => {
  return (
    <li className="flex items-center gap-2">
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-5 h-5 text-green-500 flex-shrink-0"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        />
      </svg>
      <span>{text}</span>
    </li>
  );
};

export default LandingPage;
