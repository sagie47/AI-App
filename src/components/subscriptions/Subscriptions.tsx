import React, { useState } from "react";
import { Check, CreditCard, History, Receipt, Zap } from "lucide-react";

const Subscriptions = () => {
  const [activeTab, setActiveTab] = useState("plans");
  const [currentPlan, setCurrentPlan] = useState("free");

  const plans = [
    {
      id: "free",
      name: "Starter",
      price: "$0",
      description: "Basic features for personal use",
      features: ["10 AI calls per month", "Basic analytics", "Email support", "1 integration"],
      cta: "Current Plan",
      disabled: currentPlan === "free",
      href: "",
      highlight: false,
    },
    {
      id: "pro",
      name: "Growth",
      price: "$29",
      description: "Advanced features for professionals",
      features: ["100 AI calls per month", "Advanced analytics", "Priority email support", "5 integrations", "Custom AI configurations"],
      cta: "Upgrade to Growth",
      disabled: currentPlan === "pro",
      href: "https://buy.stripe.com/6oEeWS6vH3YGd7W4gg",
      highlight: true,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "$99",
      description: "Complete solution for businesses",
      features: ["Unlimited AI calls", "Enterprise analytics", "24/7 phone support", "Unlimited integrations", "Dedicated account manager"],
      cta: "Upgrade to Enterprise",
      disabled: currentPlan === "enterprise",
      href: "https://buy.stripe.com/6oEg0W7zL2UC1peeUY",
      highlight: false,
    },
  ];

  const tabs = [
    { id: "plans", label: "Plans", icon: Zap },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "history", label: "History", icon: History },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-page p-6 md:p-10 min-h-screen">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10">
        <div className="mb-4">
          <h1 className="section-heading-xl text-3xl md:text-4xl mb-4">Subscription</h1>
          <p className="section-body-lg text-lg mb-0 mx-0 max-w-full text-left">
            Manage your plan, billing details, and payment history.
          </p>
        </div>

        {/* Custom Tabs */}
        <div className="flex flex-wrap gap-2 p-1 bg-zinc-100/50 rounded-2xl w-fit backdrop-blur-sm border border-zinc-200/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900 hover:bg-white/50"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="animate-fade-in">
          {activeTab === "plans" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={plan.highlight
                    ? "config-card bg-zinc-900 border-zinc-900 text-white shadow-2xl shadow-zinc-900/20 transform md:-translate-y-4"
                    : "config-card hover:border-zinc-300"
                  }
                >
                  <div className="config-card-header mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className={`font-bold text-xl ${plan.highlight ? "text-white" : "text-zinc-900"}`}>{plan.name}</h3>
                      {currentPlan === plan.id && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider rounded-full">Current</span>
                      )}
                      {plan.highlight && currentPlan !== plan.id && (
                        <span className="px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-full backdrop-blur-sm">Popular</span>
                      )}
                    </div>
                    <p className={`text-sm ${plan.highlight ? "text-zinc-400" : "text-zinc-500"}`}>{plan.description}</p>
                  </div>
                  
                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className={`text-5xl font-bold tracking-tight ${plan.highlight ? "text-white" : "text-zinc-900"}`}>{plan.price}</span>
                      <span className={plan.highlight ? "text-zinc-500" : "text-zinc-400"}>/mo</span>
                    </div>
                  </div>

                  <div className="space-y-6 mb-8">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm">
                        <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.highlight ? "bg-blue-500/20 text-blue-400" : "bg-zinc-100 text-zinc-900"}`}>
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </div>
                        <span className={plan.highlight ? "text-zinc-300" : "text-zinc-600"}>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {plan.href ? (
                    <a
                      href={plan.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`block w-full py-4 text-center font-semibold rounded-2xl transition-all active:scale-[0.98] ${
                        plan.highlight
                          ? "bg-white text-zinc-900 hover:bg-zinc-100"
                          : "bg-zinc-900 text-white hover:bg-black shadow-lg shadow-zinc-900/20"
                      }`}
                    >
                      {plan.cta}
                    </a>
                  ) : (
                    <button
                      disabled={plan.disabled}
                      className="w-full py-4 bg-zinc-100 text-zinc-400 font-semibold rounded-2xl cursor-not-allowed"
                    >
                      {plan.cta}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "billing" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="config-card">
                <div className="config-card-header">
                  <h3 className="config-card-title">Payment Method</h3>
                  <p className="config-card-description">Manage your credit cards</p>
                </div>
                <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center gap-4">
                  <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center border border-zinc-200 shadow-sm">
                    <CreditCard className="h-6 w-6 text-zinc-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-zinc-900">No payment method</p>
                    <p className="text-sm text-zinc-500">Add a card to upgrade</p>
                  </div>
                  <button className="btn-pill btn-pill-secondary px-4 py-2 text-sm h-auto">Add</button>
                </div>
              </div>

              <div className="config-card">
                <div className="config-card-header">
                  <h3 className="config-card-title">Billing Details</h3>
                  <p className="config-card-description">Information for your invoices</p>
                </div>
                <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 flex items-center gap-4">
                  <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center border border-zinc-200 shadow-sm">
                    <Receipt className="h-6 w-6 text-zinc-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-zinc-900">Tax ID / Address</p>
                    <p className="text-sm text-zinc-500">Not configured</p>
                  </div>
                  <button className="btn-pill btn-pill-secondary px-4 py-2 text-sm h-auto">Edit</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="config-card">
              <div className="config-card-header">
                <h3 className="config-card-title">Payment History</h3>
                <p className="config-card-description">View and download past invoices</p>
              </div>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-16 w-16 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                  <History className="h-8 w-8 text-zinc-300" />
                </div>
                <h4 className="text-lg font-medium text-zinc-900">No payment history</h4>
                <p className="text-zinc-500 max-w-sm mx-auto mt-1">
                  Once you start a subscription, your invoices will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;