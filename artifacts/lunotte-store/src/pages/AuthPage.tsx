import { useState } from "react";
import { useForm } from "react-hook-form";
import type { User } from "@supabase/supabase-js";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

type AuthMode = "login" | "signup" | "account";
type Credentials = {
  email: string;
  password: string;
  confirmPassword: string;
};

type AuthPageProps = {
  mode: AuthMode;
  user: User | null;
  isLoading: boolean;
  authError: string;
  signUp: (email: string, password: string) => Promise<{ hasSession: boolean }>;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  navigate: (view: string) => void;
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function AuthPage({
  mode,
  user,
  isLoading,
  authError,
  signUp,
  signIn,
  signOut,
  navigate,
}: AuthPageProps) {
  const [feedback, setFeedback] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const form = useForm<Credentials>({
    defaultValues: { email: "", password: "", confirmPassword: "" },
    mode: "onSubmit",
  });
  const isSignup = mode === "signup";
  const accountMode = mode === "account";

  const submit = form.handleSubmit(async ({ email, password }) => {
    setFeedback("");
    setErrorMessage("");
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (isSignup) {
        const result = await signUp(normalizedEmail, password);
        if (result.hasSession) {
          navigate("account");
        } else {
          setFeedback("Your account request was accepted. Check your email for a confirmation link, then return here to log in.");
        }
      } else {
        await signIn(normalizedEmail, password);
        navigate("account");
      }
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          isSignup ? "We could not create your account. Please try again." : "We could not log you in. Check your details and try again.",
        ),
      );
    }
  });

  const handleSignOut = async () => {
    setErrorMessage("");
    setSigningOut(true);
    try {
      await signOut();
      navigate("home");
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "We could not log you out. Please try again."));
    } finally {
      setSigningOut(false);
    }
  };

  if (accountMode && isLoading) {
    return (
      <main className="page editorial-page">
        <span className="eyebrow">Your LUNOTTE account</span>
        <h1 className="serif">Checking your account…</h1>
        <p className="quote-wait" role="status" data-testid="auth-loading">
          Restoring your secure session.
        </p>
      </main>
    );
  }

  if (accountMode && user) {
    return (
      <main className="page editorial-page">
        <span className="eyebrow">Your LUNOTTE account</span>
        <h1 className="serif">Welcome back.</h1>
        <p className="detail-description" data-testid="account-email">{user.email}</p>
        <div className="editorial-block">
          <p>Your account is signed in on this device.</p>
          {errorMessage && <p className="form-feedback" role="alert">{errorMessage}</p>}
          <button className="button-outline" type="button" onClick={() => void handleSignOut()} disabled={signingOut} data-testid="button-sign-out">
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </main>
    );
  }

  const pageMode = isSignup ? "signup" : "login";
  const title = isSignup ? "Create your account." : "Welcome back.";

  return (
    <main className="page editorial-page">
      <span className="eyebrow">Your LUNOTTE account</span>
      <h1 className="serif">{title}</h1>
      <p>{isSignup ? "Create an account with your email address and a password." : "Log in to your LUNOTTE account."}</p>
      {authError && <p className="form-feedback" role="alert">{authError}</p>}

      <div className="auth-panel">
        <Form {...form}>
          <form className="checkout-form" onSubmit={submit} noValidate>
            <FormField
              control={form.control}
              name="email"
              rules={{
                required: "Enter your email address.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
                maxLength: { value: 254, message: "Email addresses must be 254 characters or fewer." },
              }}
              render={({ field }) => (
                <FormItem className="field-label">
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      data-testid="input-auth-email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              rules={{
                required: "Enter a password.",
                minLength: { value: 8, message: "Use at least 8 characters." },
                maxLength: { value: 128, message: "Passwords must be 128 characters or fewer." },
              }}
              render={({ field }) => (
                <FormItem className="field-label">
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      type="password"
                      autoComplete={isSignup ? "new-password" : "current-password"}
                      minLength={8}
                      maxLength={128}
                      data-testid="input-auth-password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isSignup && (
              <FormField
                control={form.control}
                name="confirmPassword"
                rules={{
                  required: "Confirm your password.",
                  validate: (value) =>
                    value === form.getValues("password") || "Passwords do not match.",
                }}
                render={({ field }) => (
                  <FormItem className="field-label">
                    <FormLabel>Confirm password</FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        data-testid="input-auth-confirm-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {errorMessage && <p className="form-feedback" role="alert" data-testid="auth-error">{errorMessage}</p>}
            {feedback && <p className="reason-box" role="status" data-testid="auth-feedback">{feedback}</p>}
            <button className="button-primary" type="submit" disabled={form.formState.isSubmitting} data-testid={`button-${pageMode}`}>
              {form.formState.isSubmitting ? (isSignup ? "Creating account…" : "Logging in…") : (isSignup ? "Create account" : "Log in")}
            </button>
          </form>
        </Form>
        <p className="quote-wait">
          {isSignup ? (
            <>Already have an account? <button className="nav-link" type="button" onClick={() => navigate("login")} data-testid="link-auth-login">Log in</button></>
          ) : (
            <>New to LUNOTTE? <button className="nav-link" type="button" onClick={() => navigate("signup")} data-testid="link-auth-signup">Create an account</button></>
          )}
        </p>
      </div>
    </main>
  );
}
