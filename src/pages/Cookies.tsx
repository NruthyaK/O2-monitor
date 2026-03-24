import { Link } from "react-router-dom";
import { Activity, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Cookies() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <nav className="container-section">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-lg text-foreground">O2</span>
                <span className="font-semibold text-lg text-primary">Monitor</span>
              </div>
            </Link>
            <Link to="/">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="container-section py-24 pt-32">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-3">Cookie Policy</h1>
          <p className="text-muted-foreground mb-8">Last updated: February 25, 2026</p>

          <div className="glass-card p-8 space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies?</h2>
              <p className="text-muted-foreground">
                Cookies are small pieces of text stored on your device when you visit websites. They help remember information about your visit, such as your preferences and login information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">2. How We Use Cookies</h2>
              <p className="text-muted-foreground mb-4">O2Monitor uses cookies for several purposes:</p>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Authentication: To keep you logged into your account</li>
                <li>• Preferences: To remember your language and theme settings</li>
                <li>• Analytics: To understand how users interact with our platform</li>
                <li>• Security: To prevent fraudulent activity and protect your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Types of Cookies We Use</h2>
              <div className="space-y-4">
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Essential Cookies</h3>
                  <p className="text-muted-foreground text-sm">
                    Required for basic functionality and security. Cannot be disabled.
                  </p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Analytics Cookies</h3>
                  <p className="text-muted-foreground text-sm">
                    Help us understand how users interact with the platform.
                  </p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Preference Cookies</h3>
                  <p className="text-muted-foreground text-sm">
                    Remember your settings and preferences for a better experience.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Managing Cookies</h2>
              <p className="text-muted-foreground mb-4">
                Most browsers allow you to control cookies through their settings. You can:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Accept all cookies</li>
                <li>• Reject all cookies</li>
                <li>• Delete existing cookies</li>
                <li>• Be notified when a cookie is being set</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Note: Disabling essential cookies may affect the functionality of the platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Third-Party Cookies</h2>
              <p className="text-muted-foreground">
                We may allow third-party service providers to place cookies on your device for analytics and advertising purposes. These third parties have their own privacy policies governing their use of cookies.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Cookie Policy from time to time. The latest version will always be available on this page.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Contact Information</h2>
              <p className="text-muted-foreground">
                If you have questions about our Cookie Policy, please contact us at privacy@o2monitor.com
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
