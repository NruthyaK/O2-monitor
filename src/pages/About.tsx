import { Layout } from "@/components/layout/Layout";
import { Target, Lightbulb, Users, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";

const objectives = [
  "Real-time monitoring of oxygen cylinder levels across hospital wards",
  "Automated alerts when oxygen levels drop below critical thresholds",
  "Historical data logging for usage analysis and inventory planning",
  "Centralized dashboard for hospital staff to monitor all cylinders",
  "Mobile-responsive design for on-the-go monitoring",
  "Integration capabilities with existing hospital management systems"
];

const teamMembers = [
  { role: "IoT Engineers", count: 3 },
  { role: "Software Developers", count: 4 },
  { role: "Healthcare Consultants", count: 2 },
  { role: "Quality Assurance", count: 2 },
];

const About = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-background to-secondary/30">
        <div className="container-section">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              About the <span className="gradient-text">O2Monitor Project</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              A smart IoT solution designed to revolutionize oxygen cylinder management 
              in healthcare facilities, ensuring patient safety and operational excellence.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="py-20">
        <div className="container-section">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 text-destructive text-sm font-medium mb-6">
                <AlertTriangle className="w-4 h-4" />
                The Problem
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Critical Gaps in Traditional Oxygen Management
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Hospitals worldwide face significant challenges in managing their oxygen 
                  cylinder inventory. Traditional methods rely on manual checks, which are 
                  time-consuming, error-prone, and often inadequate for critical care situations.
                </p>
                <p>
                  The COVID-19 pandemic exposed the vulnerabilities in healthcare oxygen 
                  supply chains, leading to tragic situations where patients suffered due 
                  to oxygen shortages that could have been prevented with better monitoring.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: "30%", label: "of hospitals face oxygen shortages annually" },
                  { value: "45min", label: "average time to detect low levels manually" },
                  { value: "20%", label: "of oxygen is wasted due to poor tracking" },
                  { value: "60%", label: "of staff time spent on manual monitoring" },
                ].map((stat, index) => (
                  <div key={index} className="p-4 rounded-xl bg-muted/50">
                    <p className="text-2xl font-bold text-destructive">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-destructive/5 to-warning/5 flex items-center justify-center">
                <div className="w-3/4 h-3/4 rounded-2xl bg-card shadow-xl p-8 flex flex-col justify-center">
                  <AlertTriangle className="w-16 h-16 text-destructive mb-6" />
                  <h3 className="text-2xl font-bold mb-2">Manual Monitoring Risks</h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li>• Delayed detection of low oxygen levels</li>
                    <li>• Human error in record keeping</li>
                    <li>• No real-time visibility across wards</li>
                    <li>• Inefficient inventory management</li>
                    <li>• Potential patient safety risks</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution */}
      <section className="py-20 bg-secondary/30">
        <div className="container-section">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
                <div className="w-3/4 h-3/4 rounded-2xl bg-card shadow-xl p-8 flex flex-col justify-center">
                  <TrendingUp className="w-16 h-16 text-accent mb-6" />
                  <h3 className="text-2xl font-bold mb-2">Smart IoT Solution</h3>
                  <ul className="space-y-3 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Real-time sensor monitoring
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Instant alert notifications
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Centralized dashboard view
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Automated inventory tracking
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Predictive analytics
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
                <Lightbulb className="w-4 h-4" />
                Our Solution
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Intelligent Monitoring for Modern Healthcare
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  O2Monitor is a comprehensive IoT-based solution that transforms how 
                  hospitals manage their oxygen supply. Our system uses advanced sensors 
                  to continuously monitor cylinder pressure and oxygen levels, providing 
                  real-time data to healthcare staff.
                </p>
                <p>
                  The centralized dashboard gives hospital administrators complete visibility 
                  over their entire oxygen inventory, enabling proactive management and 
                  preventing critical situations before they occur.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: "< 1s", label: "alert response time" },
                  { value: "99.9%", label: "system uptime guarantee" },
                  { value: "40%", label: "reduction in wastage" },
                  { value: "80%", label: "less staff time on monitoring" },
                ].map((stat, index) => (
                  <div key={index} className="p-4 rounded-xl bg-muted/50">
                    <p className="text-2xl font-bold text-accent">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="py-20">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Target className="w-4 h-4" />
              Project Objectives
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Our Goals & Objectives
            </h2>
            <p className="text-lg text-muted-foreground">
              We set out with clear objectives to create a system that truly makes 
              a difference in healthcare oxygen management.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {objectives.map((objective, index) => (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <span className="font-bold text-primary">{index + 1}</span>
                </div>
                <p className="text-foreground">{objective}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-secondary/30">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Users className="w-4 h-4" />
              Our Team
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Built by Healthcare Tech Experts
            </h2>
            <p className="text-lg text-muted-foreground">
              Our multidisciplinary team combines expertise in IoT, software development, 
              and healthcare to create a truly effective solution.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member, index) => (
              <div key={index} className="p-6 rounded-2xl bg-card border border-border text-center">
                <p className="text-4xl font-bold gradient-text mb-2">{member.count}</p>
                <p className="text-muted-foreground">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
