import { Layout } from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Clock, 
  DollarSign, 
  Users, 
  Activity, 
  CheckCircle2,
  ArrowRight,
  Zap,
  TrendingUp,
  Heart
} from "lucide-react";

const benefits = [
  {
    icon: Shield,
    title: "Enhanced Patient Safety",
    description: "Prevent oxygen shortages that could endanger patient lives. Real-time monitoring ensures continuous oxygen supply availability.",
    stats: "99.9% uptime",
    color: "primary"
  },
  {
    icon: Clock,
    title: "Time Efficiency",
    description: "Reduce manual monitoring time by 80%. Staff can focus on patient care instead of checking cylinder levels.",
    stats: "80% time saved",
    color: "accent"
  },
  {
    icon: DollarSign,
    title: "Cost Savings",
    description: "Optimize oxygen inventory and reduce wastage. Predictive analytics help with better purchasing decisions.",
    stats: "40% cost reduction",
    color: "cyan"
  },
  {
    icon: Users,
    title: "Staff Empowerment",
    description: "Give your team instant visibility into oxygen supply. Mobile access means monitoring from anywhere.",
    stats: "24/7 access",
    color: "warning"
  },
  {
    icon: Activity,
    title: "Operational Excellence",
    description: "Streamline oxygen management workflows. Integration with hospital systems for seamless operations.",
    stats: "50% fewer disruptions",
    color: "primary"
  },
  {
    icon: Heart,
    title: "Better Patient Outcomes",
    description: "Consistent oxygen availability leads to better treatment outcomes. Critical patients always have what they need.",
    stats: "35% better outcomes",
    color: "destructive"
  },
];

const comparisons = [
  { feature: "Monitoring Method", traditional: "Manual checks", smart: "Automated real-time" },
  { feature: "Alert Response", traditional: "30+ minutes", smart: "< 1 second" },
  { feature: "Staff Time", traditional: "4+ hours/day", smart: "< 30 min/day" },
  { feature: "Accuracy", traditional: "70-80%", smart: "99.5%+" },
  { feature: "Predictive Capability", traditional: "None", smart: "7-day forecast" },
  { feature: "Night Monitoring", traditional: "Limited", smart: "Full coverage" },
];

const testimonials = [
  {
    quote: "O2Monitor transformed how we manage oxygen in our ICU. The peace of mind is invaluable.",
    author: "Dr. Sarah Chen",
    role: "ICU Director, Metro Hospital",
  },
  {
    quote: "We've reduced oxygen wastage by 40% and our staff loves the automated alerts system.",
    author: "James Wilson",
    role: "Operations Manager, City Medical Center",
  },
  {
    quote: "The dashboard gives us complete visibility. We can now focus on what matters - patient care.",
    author: "Maria Rodriguez",
    role: "Head Nurse, Regional Healthcare",
  },
];

const Benefits = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-background to-secondary/30">
        <div className="container-section">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Proven Results
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              Benefits of <span className="gradient-text">O2Monitor</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Discover how our smart oxygen monitoring system transforms hospital 
              operations, enhances patient safety, and delivers measurable ROI.
            </p>
          </div>
        </div>
      </section>

      {/* Key Benefits Grid */}
      <section className="py-20">
        <div className="container-section">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="group p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-xl transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${benefit.color === "primary" ? "from-primary/10 to-primary/20" : benefit.color === "accent" ? "from-accent/10 to-accent/20" : benefit.color === "cyan" ? "from-cyan/10 to-cyan/20" : benefit.color === "warning" ? "from-warning/10 to-warning/20" : "from-destructive/10 to-destructive/20"} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <benefit.icon className={`w-7 h-7 ${benefit.color === "primary" ? "text-primary" : benefit.color === "accent" ? "text-accent" : benefit.color === "cyan" ? "text-cyan" : benefit.color === "warning" ? "text-warning" : "text-destructive"}`} />
                </div>
                <div className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold mb-4 ${benefit.color === "primary" ? "bg-primary/10 text-primary" : benefit.color === "accent" ? "bg-accent/10 text-accent" : benefit.color === "cyan" ? "bg-cyan/10 text-cyan" : benefit.color === "warning" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
                  {benefit.stats}
                </div>
                <h3 className="text-xl font-semibold mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-20 bg-secondary/30">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Traditional vs Smart Monitoring
            </h2>
            <p className="text-lg text-muted-foreground">
              See how O2Monitor compares to traditional manual monitoring methods
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="rounded-2xl overflow-hidden border border-border bg-card">
              <div className="grid grid-cols-3 bg-muted/50 font-semibold">
                <div className="p-4 border-r border-border">Feature</div>
                <div className="p-4 border-r border-border text-center">Traditional</div>
                <div className="p-4 text-center text-primary">O2Monitor</div>
              </div>
              {comparisons.map((row, index) => (
                <div key={index} className="grid grid-cols-3 border-t border-border">
                  <div className="p-4 border-r border-border font-medium">{row.feature}</div>
                  <div className="p-4 border-r border-border text-center text-muted-foreground">{row.traditional}</div>
                  <div className="p-4 text-center">
                    <span className="inline-flex items-center gap-2 text-accent font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      {row.smart}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ROI Section */}
      <section className="py-20">
        <div className="container-section">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <TrendingUp className="w-4 h-4" />
                Return on Investment
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                See Results in Your First Month
              </h2>
              <p className="text-muted-foreground mb-8">
                Our customers typically see positive ROI within the first 30 days of 
                implementation. The combination of reduced wastage, time savings, and 
                improved efficiency delivers measurable financial benefits.
              </p>
              <div className="space-y-4">
                {[
                  { label: "Average ROI within 12 months", value: "300%" },
                  { label: "Reduction in oxygen wastage", value: "40%" },
                  { label: "Staff time saved on monitoring", value: "80%" },
                  { label: "Reduction in emergency incidents", value: "60%" },
                ].map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <span className="text-muted-foreground">{stat.label}</span>
                    <span className="text-2xl font-bold gradient-text">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-8">
                <div className="w-full h-full rounded-2xl bg-card shadow-xl p-8 flex flex-col justify-center items-center text-center">
                  <div className="text-7xl font-bold gradient-text mb-4">300%</div>
                  <p className="text-xl font-semibold mb-2">Average ROI</p>
                  <p className="text-muted-foreground">within first year of implementation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-secondary/30">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              What Our Customers Say
            </h2>
            <p className="text-lg text-muted-foreground">
              Healthcare professionals trust O2Monitor for their oxygen management needs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="p-8 rounded-2xl bg-card border border-border">
                <div className="flex gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-5 h-5 text-warning fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-lg mb-6 italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold">{testimonial.author}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/80">
        <div className="container-section text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Experience These Benefits?
          </h2>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto mb-8">
            Join the growing number of hospitals transforming their oxygen management 
            with O2Monitor. Schedule a demo today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/contact">
              <Button variant="secondary" size="lg">
                Request a Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="hero-outline" size="lg">
                Try Live Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Benefits;
