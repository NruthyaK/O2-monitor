import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { 
  Activity, 
  Shield, 
  Bell, 
  BarChart3, 
  Clock, 
  Zap, 
  CheckCircle2,
  ArrowRight,
  Gauge,
  AlertTriangle,
  TrendingUp
} from "lucide-react";
import { getHospitalCount } from "@/services/oxygenService";

const features = [
  {
    icon: Activity,
    title: "Real-Time Monitoring",
    description: "Track oxygen levels across all cylinders instantly with live updates every second."
  },
  {
    icon: Gauge,
    title: "Pressure Tracking",
    description: "Monitor cylinder pressure and remaining oxygen percentage with precision sensors."
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "Receive instant notifications when oxygen levels drop below safe thresholds."
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Comprehensive dashboard showing status of all cylinders at a glance."
  },
  {
    icon: Clock,
    title: "Usage History",
    description: "Complete logs and history of oxygen usage for auditing and optimization."
  },
  {
    icon: Shield,
    title: "Enhanced Safety",
    description: "Prevent shortages and ensure patient safety with proactive monitoring."
  },
];

const Index = () => {
  const [hospitalCount, setHospitalCount] = useState<string>("500+");

  useEffect(() => {
    const fetchCount = async () => {
      const count = await getHospitalCount();
      if (count > 0) {
        setHospitalCount(`${count}`);
      }
    };
    fetchCount();
  }, []);

  const stats = [
    { value: "99.9%", label: "Uptime Reliability" },
    { value: hospitalCount, label: "Hospitals Served" },
    { value: "1M+", label: "Cylinders Monitored" },
    { value: "<1s", label: "Alert Response" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-background to-secondary/30 py-20 lg:py-32">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -left-20 w-60 h-60 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="container-section relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium animate-fade-in-up">
                <Zap className="w-4 h-4" />
                Smart Healthcare IoT Solution
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight opacity-0 animate-fade-in-up animation-delay-200" style={{ animationFillMode: 'forwards' }}>
                Oxygen Cylinder{" "}
                <span className="gradient-text">Monitoring System</span>
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-xl opacity-0 animate-fade-in-up animation-delay-400" style={{ animationFillMode: 'forwards' }}>
                Ensure patient safety with real-time monitoring of hospital oxygen cylinders. 
                Our IoT solution prevents shortages and provides instant alerts for critical situations.
              </p>

              <div className="flex flex-wrap gap-4 opacity-0 animate-fade-in-up animation-delay-600" style={{ animationFillMode: 'forwards' }}>
                <Link to="/login">
                  <Button variant="hero" size="lg">
                    Login to Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" size="lg">
                    Register Hospital
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-8 pt-4">
                {[
                  "24/7 Monitoring",
                  "FDA Compliant",
                  "HIPAA Secure"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Illustration - Cylinder Cards */}
            <div className="relative hidden lg:block">
              <div className="relative w-full max-w-lg mx-auto">
                {/* Main Card */}
                <div className="glass-card p-6 animate-float">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                        <Activity className="w-6 h-6 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-semibold">ICU Ward - Floor 3</h3>
                        <p className="text-sm text-muted-foreground">6 Cylinders Active</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                      <span className="text-sm text-accent font-medium">Live</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: "CYL-001", level: 87, status: "ok" },
                      { id: "CYL-002", level: 45, status: "warning" },
                      { id: "CYL-003", level: 92, status: "ok" },
                    ].map((cylinder) => (
                      <div key={cylinder.id} className="p-3 rounded-lg bg-muted/50 space-y-2">
                        <p className="text-xs text-muted-foreground">{cylinder.id}</p>
                        <div className="flex items-end justify-between">
                          <span className={`text-2xl font-bold ${cylinder.status === "warning" ? "text-warning" : "text-accent"}`}>
                            {cylinder.level}%
                          </span>
                          {cylinder.status === "warning" && (
                            <AlertTriangle className="w-4 h-4 text-warning" />
                          )}
                        </div>
                        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${cylinder.status === "warning" ? "bg-warning" : "bg-accent"}`}
                            style={{ width: `${cylinder.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Alert Card */}
                <div className="absolute -bottom-4 -left-8 glass-card p-4 w-64 animate-fade-in shadow-xl">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                      <Bell className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Low Oxygen Alert</p>
                      <p className="text-xs text-muted-foreground">CYL-002 at 45% - Schedule replacement</p>
                    </div>
                  </div>
                </div>

                {/* Floating Stats Card */}
                <div className="absolute -top-4 -right-8 glass-card p-4 animate-fade-in shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan/10 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-cyan" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-cyan">98.5%</p>
                      <p className="text-xs text-muted-foreground">Efficiency Rate</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container-section">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl lg:text-5xl font-bold mb-2">{stat.value}</p>
                <p className="text-primary-foreground/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Everything You Need for{" "}
              <span className="gradient-text">Smart Monitoring</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Our comprehensive IoT solution provides all the tools hospitals need 
              to manage oxygen supply efficiently and safely.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80">
        <div className="container-section text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Modernize Your Hospital's Oxygen Management?
          </h2>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto mb-8">
            Join hundreds of hospitals already using our smart monitoring system 
            to ensure patient safety and operational efficiency.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button variant="secondary" size="lg">
                Register Your Hospital
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="hero-outline" size="lg">
                Login to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
