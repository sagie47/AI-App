import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard, Zap } from "lucide-react";

const Subscriptions = () => {
  const [currentPlan, setCurrentPlan] = useState("free");

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      description: "Basic features for personal use",
      features: [
        "10 AI calls per month",
        "Basic analytics",
        "Email support",
        "1 integration",
      ],
      cta: "Current Plan",
      disabled: currentPlan === "free",
      href: "",
    },
    {
      id: "pro",
      name: "Pro",
      price: "$29",
      description: "Advanced features for professionals",
      features: [
        "100 AI calls per month",
        "Advanced analytics",
        "Priority email support",
        "5 integrations",
        "Custom AI configurations",
      ],
      cta: "Upgrade to Pro",
      disabled: currentPlan === "pro",
      href: "https://buy.stripe.com/6oEeWS6vH3YGd7W4gg",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "$99",
      description: "Complete solution for businesses",
      features: [
        "Unlimited AI calls",
        "Enterprise analytics",
        "24/7 phone support",
        "Unlimited integrations",
        "Custom AI development",
        "Dedicated account manager",
      ],
      cta: "Upgrade to Enterprise",
      disabled: currentPlan === "enterprise",
      href: "https://buy.stripe.com/6oEg0W7zL2UC1peeUY",
    },
  ];

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscriptions & Billing</h1>
          <p className="text-muted-foreground mt-2">
            Manage your subscription plan and billing information
          </p>
        </div>

        <Tabs defaultValue="plans" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="billing">Billing Information</TabsTrigger>
            <TabsTrigger value="history">Payment History</TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <Card key={plan.id} className={currentPlan === plan.id ? "border-primary" : ""}>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>{plan.name}</CardTitle>
                      {currentPlan === plan.id && (
                        <Badge variant="outline" className="bg-primary/10 text-primary">
                          Current
                        </Badge>
                      )}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    {plan.href ? (
                      <a
                        href={plan.href}
                        target="_blank"
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-md py-2 px-4 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none"
                        disabled={plan.disabled}
                      >
                        {plan.cta}
                      </a>
                    ) : (
                      <Button
                        className="w-full"
                        disabled={plan.disabled}
                        onClick={() => setCurrentPlan(plan.id)}
                      >
                        {plan.cta}
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="billing" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Add or update your payment method</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center p-4 border rounded-lg">
                  <CreditCard className="h-10 w-10 mr-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">No payment method added</p>
                    <p className="text-sm text-muted-foreground">Add a credit card to upgrade your plan</p>
                  </div>
                  <Button variant="outline">Add</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
                <CardDescription>Add or update your billing information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">No billing information added</p>
                    <p className="text-sm text-muted-foreground">Add billing information for invoices</p>
                  </div>
                  <Button variant="outline">Add</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>View your payment history and download invoices</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center p-8 border rounded-lg">
                  <div className="text-center">
                    <p className="font-medium">No payment history</p>
                    <p className="text-sm text-muted-foreground mt-1">Your payment history will appear here</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Subscriptions;