import React from "react";

interface SireniaCardProps {
  onClose?: () => void;
}

export const SireniaCard: React.FC<SireniaCardProps> = ({ onClose }) => {
  return (
    <div className="sirenia-card-container">
      <div className="sirenia-card-glass">
        {onClose && (
          <button className="sirenia-card-close" onClick={onClose}>
            &times;
          </button>
        )}
        
        {/* Top Header */}
        <div className="sirenia-card-header">
          <span className="sirenia-card-subtitle">THE ARCHON COUNCIL</span>
          <h1 className="sirenia-card-title">SIRENIA</h1>
          <span className="sirenia-card-tagline">Goddess of the Ocean's Mercy</span>
        </div>

        {/* Hydro Symbol Emblem */}
        <div className="sirenia-emblem-container">
          <div className="sirenia-hydro-emblem">
            <svg viewBox="0 0 100 100" className="hydro-svg">
              <path
                d="M50,15 C50,15 75,45 75,65 C75,78.8 63.8,90 50,90 C36.2,90 25,78.8 25,65 C25,45 50,15 50,15 Z"
                fill="none"
                stroke="url(#hydroGradient)"
                strokeWidth="4"
              />
              <path
                d="M50,30 C50,30 67,52 67,65 C67,74.4 59.4,82 50,82 C40.6,82 33,74.4 33,65 C33,52 50,30 50,30 Z"
                fill="url(#hydroInnerGradient)"
              />
              <defs>
                <linearGradient id="hydroGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#0891b2" />
                </linearGradient>
                <linearGradient id="hydroInnerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(34, 211, 238, 0.6)" />
                  <stop offset="100%" stopColor="rgba(14, 116, 144, 0.8)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <p className="sirenia-quote">
            "The ocean remembers every song of freedom. And so do I."
          </p>
        </div>

        {/* Lore Description */}
        <div className="sirenia-lore-section">
          <p>
            Sirenia is a gentle and joyful goddess who roams the endless blue,
            ensuring every creature of the sea lives in freedom and harmony. She
            believes in kindness, connection, and the beauty of every life—no
            matter how small. Though not a permanent member of the Archon
            Council, her wisdom and compassion are always welcome.
          </p>
        </div>

        {/* Quick Attributes */}
        <div className="sirenia-attributes">
          <div className="attribute-row">
            <span className="attribute-label">ELEMENT:</span>
            <span className="attribute-val text-hydro">HYDRO</span>
          </div>
          <div className="attribute-row">
            <span className="attribute-label">REALM:</span>
            <span className="attribute-val">THE ENDLESS BLUE</span>
          </div>
          <div className="attribute-row">
            <span className="attribute-label">SYMBOL:</span>
            <span className="attribute-val">THE UNBOUND TIDE</span>
          </div>
          <div className="attribute-row">
            <span className="attribute-label">ROLE:</span>
            <span className="attribute-val">
              PROTECTOR OF MARINE LIFE / ADVOCATE OF FREEDOM
            </span>
          </div>
        </div>

        <hr className="divider-gold" />

        {/* Bottom Section - Ideals & Presence */}
        <div className="sirenia-card-footer-grid">
          <div className="sirenia-ideals">
            <h3>HER IDEALS</h3>
            <ul>
              <li>✦ FREEDOM FOR ALL CREATURES</li>
              <li>✦ HARMONY IN DIVERSITY</li>
              <li>✦ KINDNESS IS STRENGTH</li>
              <li>✦ THE OCEAN GIVES, AND SO DO WE</li>
            </ul>
          </div>
          <div className="sirenia-presence">
            <h3>HER PRESENCE</h3>
            <p>
              When Sirenia visits the Council, the sea becomes calm, hearts grow
              light, and even the weariest souls remember to smile.
            </p>
            <div className="footer-mini-quote">
              "The tides may rise and fall, but compassion is forever." 🩵
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
