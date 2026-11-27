import { Leaf, Heart, AlertTriangle } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="footer-logo-icon">
              <Leaf size={18} />
            </div>
            <span className="footer-logo-text">AirCare</span>
          </div>
          <p className="footer-tagline">
            Your Personal Smog Survival Assistant
          </p>
        </div>

        <div className="footer-disclaimer">
          <AlertTriangle size={14} />
          <p>
            <strong>Disclaimer:</strong> AirCare provides general environmental health guidance
            based on publicly available air quality data. It is not a substitute for professional
            medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider
            for health concerns related to air pollution exposure.
          </p>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © 2026 AirCare. Built with <Heart size={12} className="footer-heart" /> for Indian families.
          </p>
          <p className="footer-demo">
            This is a demo application with simulated data.
          </p>
        </div>
      </div>
    </footer>
  );
}
