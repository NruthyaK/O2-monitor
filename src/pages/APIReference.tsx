import { Link } from "react-router-dom";
import { Activity, ArrowLeft, Code, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function APIReference() {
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
            <Code className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">API Reference</h1>
          </div>

          <div className="glass-card p-8 space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Base URL</h2>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <p>https://api.o2monitor.com/v1</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Authentication</h2>
              <p className="text-muted-foreground mb-4">
                All API requests require an API key in the Authorization header.
              </p>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <p>Authorization: Bearer YOUR_API_KEY</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Endpoints</h2>
              <div className="space-y-4">
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-primary mb-2">GET /cylinders</h3>
                  <p className="text-muted-foreground text-sm">Retrieve all oxygen cylinders</p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-primary mb-2">GET /cylinders/{'{'}<span>id</span>{'}'}</h3>
                  <p className="text-muted-foreground text-sm">Retrieve a specific cylinder by ID</p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-primary mb-2">POST /alerts</h3>
                  <p className="text-muted-foreground text-sm">Create a new alert configuration</p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-primary mb-2">GET /analytics</h3>
                  <p className="text-muted-foreground text-sm">Retrieve analytics and historical data</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Response Format</h2>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <p>{`{
  "status": "success",
  "data": [...],
  "message": "Operation completed successfully"
}`}</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Rate Limiting</h2>
              <p className="text-muted-foreground">
                API requests are limited to 1000 requests per hour per API key.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
