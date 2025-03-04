import React from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

interface LocationState {
  email?: string;
  message?: string;
}

const EmailConfirmation = () => {
  const location = useLocation();
  const state = location.state as LocationState || {};
  const email = state.email || "your email";
  const message = state.message || "Please check your email for a confirmation link to complete your registration.";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
          </div>
          <CardTitle className="mt-3 text-xl font-semibold">Email Verification Required</CardTitle>
          <CardDescription>We've sent a verification email to:</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="font-medium text-gray-900">{email}</p>
          <p className="mt-2 text-sm text-gray-500">{message}</p>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
          <Button asChild className="w-full">
            <Link to="/signin">Return to Sign In</Link>
          </Button>
          <p className="text-center text-xs text-gray-500">
            Didn't receive an email?{" "}
            <Link to="/signup" className="font-medium text-primary hover:text-primary/90">
              Try again
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default EmailConfirmation;
