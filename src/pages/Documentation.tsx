import { Link } from "react-router-dom";
import { Activity, ArrowLeft, Code, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Documentation() {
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
          <div className="flex items-center gap-3 mb-8">
            <FileText className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">Documentation</h1>
          </div>

          <div className="glass-card p-8 space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Getting Started</h2>
              <p className="text-muted-foreground mb-4">
                Welcome to O2Monitor documentation. This guide will help you understand how to integrate and use our oxygen cylinder monitoring system.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Installation</h2>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <p>$ npm install @o2monitor/sdk</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Configuration</h2>
              <p className="text-muted-foreground">
                Configure your API credentials in the environment file to start monitoring oxygen cylinders in real-time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Features</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Code className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <span>Real-time oxygen level monitoring</span>
                </li>
                <li className="flex items-start gap-3">
                  <Code className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <span>Automated alerts for low oxygen levels</span>
                </li>
                <li className="flex items-start gap-3">
                  <Code className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <span>Historical data tracking and analytics</span>
                </li>
                <li className="flex items-start gap-3">
                  <Code className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <span>Multi-hospital management dashboard</span>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Support</h2>
              <p className="text-muted-foreground">
                For detailed documentation and examples, visit our <Link to="/support" className="text-primary hover:underline">Support page</Link> or contact our team.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
