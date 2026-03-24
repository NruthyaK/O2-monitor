import { Link } from "react-router-dom";
import { Activity, Mail, Phone, MapPin } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container-section py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-lg text-background">O2</span>
                <span className="font-semibold text-lg text-primary">Monitor</span>
              </div>
            </Link>
            <p className="text-background/70 text-sm leading-relaxed">
              Smart oxygen cylinder monitoring for modern hospitals. Ensuring patient safety through real-time IoT solutions.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {["Home", "About", "How It Works", "Dashboard", "Benefits"].map((link) => (
                <li key={link}>
                  <Link
                    to={link === "Home" ? "/" : `/${link.toLowerCase().replace(/ /g, "-")}`}
                    className="text-background/70 hover:text-primary transition-colors text-sm"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Resources</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/documentation" className="text-background/70 hover:text-primary transition-colors text-sm">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/api-reference" className="text-background/70 hover:text-primary transition-colors text-sm">
                  API Reference
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="text-background/70 hover:text-primary transition-colors text-sm">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-background/70 hover:text-primary transition-colors text-sm">
                  Support
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-background/70 hover:text-primary transition-colors text-sm">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span className="text-background/70 text-sm">Gopala Krishna Complex, Rd Number 2, Banjara Hills, Hyderabad, Telangana 500034</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span className="text-background/70 text-sm">+91 8040-123456</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span className="text-background/70 text-sm">info@o2monitor.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-background/50 text-sm">
              © 2026 O2Monitor. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link to="/terms" className="text-background/50 hover:text-background text-sm transition-colors">Terms</Link>
              <Link to="/privacy-policy" className="text-background/50 hover:text-background text-sm transition-colors">Privacy</Link>
              <Link to="/cookies" className="text-background/50 hover:text-background text-sm transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
