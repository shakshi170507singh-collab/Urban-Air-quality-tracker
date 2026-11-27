import {
  Droplets, Leaf, Fan, DoorClosed, CloudFog, Flame,
  Lightbulb, Package, IndianRupee, Info, Sparkles
} from 'lucide-react';
import { indoorAirHacks } from '../../data/demoData';
import './IndoorAirHacks.css';

const iconMap = {
  Droplets, Leaf, Fan, DoorClosed, CloudFog, Flame, Lightbulb, Package,
};

const costBadgeColors = {
  free: { bg: '#E8F5E9', color: '#2E7D32' },
  low: { bg: '#FFF8E1', color: '#E65100' },
};

export default function IndoorAirHacks() {
  return (
    <section className="indoor-hacks section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Indoor Air Hacks</h2>
            <p className="section-subtitle">
              Low-cost, practical ways to improve the air inside your home
            </p>
          </div>
          <span className="demo-badge">Curated Tips</span>
        </div>

        <div className="hacks-grid">
          {indoorAirHacks.map((hack, index) => {
            const Icon = iconMap[hack.icon] || Sparkles;
            const costStyle = costBadgeColors[hack.costType] || costBadgeColors.low;

            return (
              <div
                key={hack.id}
                className="hack-card card"
                style={{ animationDelay: `${index * 0.06}s` }}
              >
                <div className="hack-header">
                  <div className="hack-icon">
                    <Icon size={22} />
                  </div>
                  <span
                    className="hack-cost-badge"
                    style={{ background: costStyle.bg, color: costStyle.color }}
                  >
                    {hack.cost}
                  </span>
                </div>

                <h3 className="hack-title">{hack.title}</h3>
                <p className="hack-description">{hack.description}</p>

                <div className="hack-details">
                  <div className="hack-detail">
                    <div className="hack-detail-label">
                      <Sparkles size={12} />
                      <span>Why it helps</span>
                    </div>
                    <p className="hack-detail-text">{hack.whyItHelps}</p>
                  </div>

                  <div className="hack-detail hack-limitation">
                    <div className="hack-detail-label">
                      <Info size={12} />
                      <span>Limitation</span>
                    </div>
                    <p className="hack-detail-text">{hack.limitation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
