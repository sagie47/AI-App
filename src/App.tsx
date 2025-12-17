import { Suspense } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  AuthenticateWithRedirectCallback,
} from "@clerk/clerk-react";
import Dashboard from "./components/dashboard/Dashboard";
import Homepage from "./components/homepage";
import SignIn from "./components/auth/SignIn";
import SignUp from "./components/auth/SignUp";
import ForgotPassword from "./components/auth/ForgotPassword";
import EmailConfirmation from "./components/auth/EmailConfirmation";

const PUBLISHABLE_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ?? "").trim();
const FRONTEND_API = (import.meta.env.VITE_CLERK_FRONTEND_API ?? "").trim();
const CLERK_JS_URL = (
  import.meta.env.VITE_CLERK_JS_URL ??
  "https://cdn.jsdelivr.net/npm/@clerk/clerk-js@5/dist/clerk.browser.js"
).trim();

const MissingPublishableKey = () => {
  console.error("Missing `VITE_CLERK_PUBLISHABLE_KEY`. Add it to your environment configuration.");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <h1 className="text-2xl font-semibold">Configuration Required</h1>
      <p className="max-w-md text-muted-foreground">
        The Clerk publishable key is missing. Set `VITE_CLERK_PUBLISHABLE_KEY` in your front-end `.env` file
        and restart the dev server.
      </p>
      <p className="text-sm text-muted-foreground">Refer to the README environment section for details.</p>
    </div>
  );
};

function App() {
  if (!PUBLISHABLE_KEY) {
    return <MissingPublishableKey />;
  }

  const navigate = useNavigate();

  const clerkProviderProps = {
    publishableKey: PUBLISHABLE_KEY,
    clerkJSUrl: CLERK_JS_URL,
    ...(FRONTEND_API && { frontendApi: FRONTEND_API }),
  };

  return (
    <ClerkProvider {...clerkProviderProps}>
      <Suspense fallback={<p>Loading...</p>}>
        <Routes>
          <Route path="/" element={<Homepage onNavigate={navigate} />} />
          <Route
            path="/signin"
            element={
              <>
                <SignedIn>
                  <Navigate to="/dashboard" replace />
                </SignedIn>
                <SignedOut>
                  <SignIn />
                </SignedOut>
              </>
            }
          />
          <Route
            path="/signup"
            element={
              <>
                <SignedIn>
                  <Navigate to="/dashboard" replace />
                </SignedIn>
                <SignedOut>
                  <SignUp />
                </SignedOut>
              </>
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/confirmation" element={<EmailConfirmation />} />
          <Route
            path="/auth/callback"
            element={<AuthenticateWithRedirectCallback redirectUrl="/dashboard" />}
          />
          <Route
            path="/dashboard/*"
            element={
              <>
                <SignedIn>
                  <Dashboard />
                </SignedIn>
                <SignedOut>
                  <Navigate to="/signin" replace />
                </SignedOut>
              </>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ClerkProvider>
  );
}

export default App;
