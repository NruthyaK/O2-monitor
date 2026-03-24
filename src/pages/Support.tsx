import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowLeft, Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatModal } from "@/components/ChatModal";

export default function Support() {
  const [isChatOpen, setIsChatOpen] = useState(false);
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
          <h1 className="text-4xl font-bold mb-8">Support Center</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="glass-card p-8">
              <Phone className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Phone Support</h3>
              <p className="text-muted-foreground mb-4">Call us for immediate assistance</p>
              <a href="tel:+918040123456" className="text-primary font-semibold hover:underline">
                +91 8040-123456
              </a>
              <p className="text-sm text-muted-foreground mt-2">Mon-Fri: 9AM - 6PM IST</p>
            </div>

            <div className="glass-card p-8">
              <Mail className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Email Support</h3>
              <p className="text-muted-foreground mb-4">Get help via email</p>
              <a href="mailto:support@o2monitor.com" className="text-primary font-semibold hover:underline">
                support@o2monitor.com
              </a>
              <p className="text-sm text-muted-foreground mt-2">Response within 24 hours</p>
            </div>

            <div className="glass-card p-8">
              <MessageSquare className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Live Chat</h3>
              <p className="text-muted-foreground mb-4">Real-time chat support</p>
              <Button className="w-full" onClick={() => setIsChatOpen(true)}>Start Chat</Button>
            </div>

            <div className="glass-card p-8">
              <MapPin className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Visit Us</h3>
              <p className="text-muted-foreground mb-4">Hyderabad Office</p>
              <p className="text-sm font-semibold">
                Gopala Krishna Complex, Rd Number 2, Banjara Hills, Hyderabad, Telangana 500034
              </p>
            </div>
          </div>

          <div className="glass-card p-8">
            <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">How do I set up O2Monitor?</h3>
                <p className="text-muted-foreground">
                  Visit our Documentation page for step-by-step setup instructions and configuration guide.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">What payment methods do you accept?</h3>
                <p className="text-muted-foreground">
                  We accept credit cards, bank transfers, and EMI options for enterprise clients.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Is there a free trial available?</h3>
                <p className="text-muted-foreground">
                  Yes, we offer a 30-day free trial with full access to all features for new hospitals.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">What is your SLA uptime guarantee?</h3>
                <p className="text-muted-foreground">
                  We guarantee 99.9% uptime with 24/7 monitoring and instant fallback systems.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
