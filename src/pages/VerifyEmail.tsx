import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Activity, MailCheck, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/services/firebase";
import { sendEmailVerification } from "firebase/auth";

interface VerifyEmailState {
  email?: string;
}

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as VerifyEmailState | null;
  const email = state?.email || "your email address";

  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResendMessage("");
    setResendError("");
    setResendLoading(true);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setResendError("Session expired. Please go back to login and try again.");
        setResendLoading(false);
        return;
      }
      await sendEmailVerification(currentUser);
      setResendMessage("Verification email sent! Please check your inbox and spam folder.");
      // Start 60-second cooldown to avoid spamming
      setCooldown(60);
      const timer = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: unknown) {
      const error = err as { code?: string };
      if (error?.code === "auth/too-many-requests") {
        setResendError("Too many requests. Please wait a few minutes before trying again.");
      } else {
        setResendError("Failed to resend. Please try again later.");
      }
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 group mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
            <Activity className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <span className="font-bold text-2xl text-foreground">O2</span>
            <span className="font-semibold text-2xl text-primary">Monitor</span>
          </div>
        </Link>

        <div className="glass-card p-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <MailCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Verify Your Email</h1>
          <p className="text-muted-foreground mb-2">
            We've sent a verification email to:
          </p>
          <p className="font-semibold text-foreground mb-6 bg-secondary/50 rounded-lg px-4 py-2 inline-block">
            {email}
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            Please click the verification link in the email, then come back and sign in.
            Don't forget to check your spam or junk folder.
          </p>

          {resendMessage && (
            <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-start gap-2 text-left">
              <MailCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <p className="text-sm text-green-600">{resendMessage}</p>
            </div>
          )}
          {resendError && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{resendError}</p>
            </div>
          )}

          <div className="space-y-3">
            <Button className="w-full" onClick={() => navigate("/login")}>
              Go to Login
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={resendLoading || cooldown > 0}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${resendLoading ? "animate-spin" : ""}`} />
              {cooldown > 0
                ? `Resend in ${cooldown}s`
                : resendLoading
                  ? "Sending..."
                  : "Resend Verification Email"}
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/" className="hover:text-primary">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
};

export default VerifyEmail;


// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { Activity, MailCheck } from "lucide-react";
// import { Button } from "@/components/ui/button";

// interface VerifyEmailState {
//   email?: string;
// }

// const VerifyEmail = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const state = location.state as VerifyEmailState | null;
//   const email = state?.email || "your email";

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30 flex items-center justify-center px-4">
//       <div className="w-full max-w-md text-center">
//         <Link to="/" className="inline-flex items-center gap-2 group mb-8">
//           <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
//             <Activity className="w-6 h-6 text-primary-foreground" />
//           </div>
//           <div>
//             <span className="font-bold text-2xl text-foreground">O2</span>
//             <span className="font-semibold text-2xl text-primary">Monitor</span>
//           </div>
//         </Link>

//         <div className="glass-card p-8">
//           <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
//             <MailCheck className="w-8 h-8 text-primary" />
//           </div>
//           <h1 className="text-2xl font-bold mb-4">Verify Your Email</h1>
//           <p className="text-muted-foreground mb-6">
//             We have sent you a verification email to {email}. Please verify it and log in.
//           </p>
//           <Button className="w-full" onClick={() => navigate("/login")}>
//             Login
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VerifyEmail;
