import React from "react";
import {
  Heart,
  Droplets,
  RotateCw,
  Hand,
  Volume2,
  VolumeX,
  BookOpen,
  Eye,
  EyeOff,
  Palette,
  Apple,
} from "lucide-react";
import { soundManager } from "../utils/SoundManager";

interface ControlPanelProps {
  tool: "bubble" | "feed" | "pet";
  setTool: (tool: "bubble" | "feed" | "pet") => void;
  showDolphin: boolean;
  setShowDolphin: (val: boolean) => void;
  showTurtle: boolean;
  setShowTurtle: (val: boolean) => void;
  showJellyfish: boolean;
  setShowJellyfish: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  themeColor: "deep" | "teal";
  setThemeColor: (color: "deep" | "teal") => void;
  showCard: boolean;
  setShowCard: (val: boolean) => void;
  happiness: number;
  fullness: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  tool,
  setTool,
  showDolphin,
  setShowDolphin,
  showTurtle,
  setShowTurtle,
  showJellyfish,
  setShowJellyfish,
  soundEnabled,
  setSoundEnabled,
  themeColor,
  setThemeColor,
  showCard,
  setShowCard,
  happiness,
  fullness,
}) => {
  const triggerFlip = () => {
    // Dispatches custom event to notify canvas to trigger flip
    window.dispatchEvent(new CustomEvent("trigger-sirenia-flip"));
  };

  const triggerWave = () => {
    // Dispatches custom event to notify canvas to trigger wave
    window.dispatchEvent(new CustomEvent("trigger-sirenia-wave"));
  };

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    if (newState) {
      soundManager.startAmbient();
      soundManager.playHydroChime();
    } else {
      soundManager.stopAmbient();
    }
  };

  return (
    <div className="control-panel-wrapper">
      <div className="control-panel-glass">
        
        {/* Status HUD */}
        <div className="panel-section">
          <h4>Status</h4>
          <div className="status-bars">
            <div className="status-bar-wrapper">
              <span>Happiness: {happiness}%</span>
              <div className="status-bar-bg">
                <div className="status-bar-fill happiness" style={{ width: `${happiness}%` }} />
              </div>
            </div>
            <div className="status-bar-wrapper">
              <span>Fullness: {fullness}%</span>
              <div className="status-bar-bg">
                <div className="status-bar-fill fullness" style={{ width: `${fullness}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Interaction Tools Selection */}
        <div className="panel-section">
          <h4>🩵 MAGIC WAND</h4>
          <div className="button-group">
            <button
              className={`control-btn ${tool === "bubble" ? "active" : ""}`}
              onClick={() => {
                setTool("bubble");
                soundManager.playBubblePop();
              }}
              title="Click water to blow shiny bubbles!"
            >
              <Droplets size={18} />
              <span>Bubbles</span>
            </button>
            <button
              className={`control-btn ${tool === "feed" ? "active" : ""}`}
              onClick={() => {
                setTool("feed");
                soundManager.playBubblePop();
              }}
              title="Click water to drop bioluminescent plankton food!"
            >
              <Apple size={18} />
              <span>Feed</span>
            </button>
            <button
              className={`control-btn ${tool === "pet" ? "active" : ""}`}
              onClick={() => {
                setTool("pet");
                soundManager.playHydroChime();
              }}
              title="Click water to spread love and pet Sirenia!"
            >
              <Heart size={18} />
              <span>Pet</span>
            </button>
          </div>
        </div>

        {/* Sirenia Direct Actions */}
        <div className="panel-section">
          <h4>Sirenia's Actions</h4>
          <div className="button-group">
            <button className="control-btn action-btn" onClick={triggerFlip}>
              <RotateCw size={18} />
              <span>Do a Flip!</span>
            </button>
            <button className="control-btn action-btn" onClick={triggerWave}>
              <Hand size={18} />
              <span>Wave Hello</span>
            </button>
          </div>
        </div>

        {/* Companion Toggles */}
        <div className="panel-section">
          <h4>Sea Companions</h4>
          <div className="toggle-group">
            <button
              className={`toggle-btn ${showDolphin ? "active" : ""}`}
              onClick={() => setShowDolphin(!showDolphin)}
            >
              {showDolphin ? <Eye size={16} /> : <EyeOff size={16} />}
              <span>Dolphin</span>
            </button>
            <button
              className={`toggle-btn ${showTurtle ? "active" : ""}`}
              onClick={() => setShowTurtle(!showTurtle)}
            >
              {showTurtle ? <Eye size={16} /> : <EyeOff size={16} />}
              <span>Sea Turtle</span>
            </button>
            <button
              className={`toggle-btn ${showJellyfish ? "active" : ""}`}
              onClick={() => setShowJellyfish(!showJellyfish)}
            >
              {showJellyfish ? <Eye size={16} /> : <EyeOff size={16} />}
              <span>Jellyfish</span>
            </button>
          </div>
        </div>

        {/* Global Controls */}
        <div className="panel-section global-controls">
          <div className="global-buttons">
            {/* Audio Toggle */}
            <button
              className={`icon-only-btn ${soundEnabled ? "active-audio" : ""}`}
              onClick={toggleSound}
              title="Toggle Ocean Music & Sounds"
            >
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>

            {/* Ocean Theme Color */}
            <button
              className="icon-only-btn"
              onClick={() =>
                setThemeColor(themeColor === "deep" ? "teal" : "deep")
              }
              title="Change Ocean Color"
            >
              <Palette size={20} />
            </button>

            {/* Lore Card Toggle */}
            <button
              className={`icon-only-btn ${showCard ? "active-card" : ""}`}
              onClick={() => setShowCard(!showCard)}
              title="View Goddess Profile Card"
            >
              <BookOpen size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
