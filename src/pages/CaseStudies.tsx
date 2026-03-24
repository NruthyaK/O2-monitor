import { Link } from "react-router-dom";
import { Activity, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CaseStudies() {
  const cases = [
    {
      title: "Apollo Hospital Network",
      description: "Implemented O2Monitor across 15 locations, reducing oxygen wastage by 40%",
      results: "40% reduction in oxygen costs, 99.8% uptime"
    },
    {
      title: "Max Healthcare",
      description: "Deployed real-time monitoring for 200+ oxygen cylinders",
      results: "Zero critical incidents, improved patient care response time by 60%"
    },
    {
      title: "Fortis Hospitals",
      description: "Automated alert system for emergency oxygen management",
      results: "Reduced response time to 2 minutes, improved inventory accuracy"
    }
  ];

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
          <h1 className="text-4xl font-bold mb-8">Case Studies</h1>

          <div className="space-y-6">
            {cases.map((caseStudy, index) => (
              <div key={index} className="glass-card p-8">
                <h2 className="text-2xl font-semibold mb-3">{caseStudy.title}</h2>
                <p className="text-muted-foreground mb-4">{caseStudy.description}</p>
                <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                  <p className="font-semibold text-primary">Results:</p>
                  <p className="text-foreground">{caseStudy.results}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card p-8 mt-8">
            <h2 className="text-2xl font-semibold mb-4">Success Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">95%</p>
                <p className="text-muted-foreground mt-2">Client Satisfaction</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">50+</p>
                <p className="text-muted-foreground mt-2">Hospitals Deployed</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">$2M+</p>
                <p className="text-muted-foreground mt-2">Savings Achieved</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
