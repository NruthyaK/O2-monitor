import { Layout } from "@/components/layout/Layout";
import { Cpu, Wifi, Database, Monitor, Bell, ArrowRight, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: Cpu,
    title: "Sensor Installation",
    description: "High-precision pressure sensors are attached to each oxygen cylinder. These sensors continuously measure the cylinder's pressure and calculate the remaining oxygen percentage.",
    details: [
      "Non-invasive sensor attachment",
      "Battery-powered for flexibility",
      "Industrial-grade accuracy (±0.5%)",
      "5+ year sensor lifespan"
    ]
  },
  {
    icon: Wifi,
    title: "Data Transmission",
    description: "Sensors transmit data wirelessly via secure protocols. The data is encrypted and sent to our cloud infrastructure for processing.",
    details: [
      "WiFi / LoRaWAN connectivity",
      "End-to-end encryption",
      "Low power consumption",
      "Range up to 1km (LoRaWAN)"
    ]
  },
  {
    icon: Database,
    title: "Cloud Processing",
    description: "Our cloud servers receive and process sensor data in real-time. Advanced algorithms analyze trends and predict when replacements will be needed.",
    details: [
      "Sub-second data processing",
      "Predictive analytics engine",
      "Historical data storage",
      "HIPAA compliant infrastructure"
    ]
  },
  {
    icon: Monitor,
    title: "Dashboard Visualization",
    description: "Hospital staff access a real-time dashboard showing the status of all cylinders. Color-coded indicators make it easy to identify cylinders that need attention.",
    details: [
      "Real-time status updates",
      "Multi-ward view support",
      "Mobile-responsive design",
      "Custom alert thresholds"
    ]
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "When oxygen levels drop below configured thresholds, the system sends immediate alerts via multiple channels to ensure timely response.",
    details: [
      "SMS notifications",
      "Email alerts",
      "In-app push notifications",
      "Integration with hospital systems"
    ]
  }
];

const HowItWorks = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-background to-secondary/30">
        <div className="container-section">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              How <span className="gradient-text">O2Monitor</span> Works
            </h1>
            <p className="text-xl text-muted-foreground">
              A seamless integration of IoT sensors, cloud computing, and intuitive 
              interfaces to deliver real-time oxygen monitoring for healthcare facilities.
            </p>
          </div>
        </div>
      </section>

      {/* Process Flow */}
      <section className="py-20">
        <div className="container-section">
          <div className="relative">
            {/* Connection Line - Desktop */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-accent to-primary" />

            <div className="space-y-12 lg:space-y-24">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`relative grid lg:grid-cols-2 gap-8 lg:gap-16 items-center ${
                    index % 2 === 1 ? "lg:direction-rtl" : ""
                  }`}
                >
                  {/* Step Number - Desktop */}
                  <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-primary text-primary-foreground items-center justify-center text-2xl font-bold shadow-lg z-10">
                    {index + 1}
                  </div>

                  {/* Content */}
                  <div className={`${index % 2 === 1 ? "lg:col-start-2" : ""}`}>
                    <div className="p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center gap-4 mb-6">
                        {/* Step Number - Mobile */}
                        <div className="lg:hidden w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                          {index + 1}
                        </div>
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                          <step.icon className="w-7 h-7 text-primary" />
                        </div>
                        <h3 className="text-2xl font-bold">{step.title}</h3>
                      </div>
                      <p className="text-muted-foreground mb-6">{step.description}</p>
                      <ul className="space-y-3">
                        {step.details.map((detail, i) => (
                          <li key={i} className="flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                            <span className="text-sm">{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Visual */}
                  <div className={`hidden lg:block ${index % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                    <div className="aspect-video rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
                      <div className="w-3/4 h-3/4 rounded-xl bg-card shadow-lg flex items-center justify-center">
                        <step.icon className="w-24 h-24 text-primary/20" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Data Flow Diagram */}
      <section className="py-20 bg-secondary/30">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              System Architecture
            </h2>
            <p className="text-lg text-muted-foreground">
              A comprehensive view of how data flows through our monitoring system
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
              {[
                { icon: Cpu, label: "Sensors", sublabel: "Oxygen Cylinders" },
                { icon: Wifi, label: "Gateway", sublabel: "Data Collection" },
                { icon: Database, label: "Cloud", sublabel: "Processing" },
                { icon: Monitor, label: "Dashboard", sublabel: "Visualization" },
                { icon: Bell, label: "Alerts", sublabel: "Notifications" },
              ].map((item, index) => (
                <div key={index} className="flex items-center">
                  <div className="flex-1 p-6 rounded-xl bg-card border border-border text-center">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.sublabel}</p>
                  </div>
                  {index < 4 && (
                    <ArrowRight className="w-6 h-6 text-primary mx-2 hidden md:block shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specs */}
      <section className="py-20">
        <div className="container-section">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Technical Specifications
            </h2>
            <p className="text-lg text-muted-foreground">
              Built with enterprise-grade technology for reliability and performance
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Sensor Accuracy", value: "±0.5%" },
              { label: "Data Latency", value: "<500ms" },
              { label: "Update Frequency", value: "1 sec" },
              { label: "Battery Life", value: "5+ years" },
              { label: "Connectivity", value: "WiFi/LoRa" },
              { label: "Encryption", value: "AES-256" },
              { label: "Uptime SLA", value: "99.9%" },
              { label: "Data Retention", value: "7 years" },
            ].map((spec, index) => (
              <div key={index} className="p-6 rounded-xl bg-card border border-border text-center">
                <p className="text-3xl font-bold gradient-text mb-2">{spec.value}</p>
                <p className="text-muted-foreground">{spec.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HowItWorks;
