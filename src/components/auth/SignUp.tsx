import React from "react";
import { SignUp as ClerkSignUp } from "@clerk/clerk-react";

const SignUp = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-4">
      <ClerkSignUp path="/signup" signInUrl="/signin" forceRedirectUrl="/dashboard" />
    </div>
  );
};

export default SignUp;