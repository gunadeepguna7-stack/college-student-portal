import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { LogIn, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export default function AdminLoginPage() {
  const { login, loginStatus, isInitializing } = useInternetIdentity();
  const { data: isAdmin, isFetching } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin) {
      navigate({ to: "/admin" });
    }
  }, [isAdmin, navigate]);

  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl border border-border shadow-card p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Admin Portal
          </h1>
          <p className="text-muted-foreground text-sm mb-8">
            Sign in with your institutional Internet Identity to access the
            admin dashboard.
          </p>
          <Button
            size="lg"
            onClick={() => login()}
            disabled={isLoggingIn || isInitializing || isFetching}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="admin_login.primary_button"
          >
            <LogIn className="w-5 h-5 mr-2" />
            {isLoggingIn ? "Signing in..." : "Sign In to Continue"}
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Only authorized administrators can access this portal.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
