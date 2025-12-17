import React from "react";
import { SignIn as ClerkSignIn } from "@clerk/clerk-react";

const SignIn = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-4">
      <ClerkSignIn path="/signin" signUpUrl="/signup" forceRedirectUrl="/dashboard" />
    </div>
  );
};

export default SignIn;