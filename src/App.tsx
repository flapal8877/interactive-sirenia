import { useState, useEffect } from "react";
import { OceanCanvas } from "./components/OceanCanvas";
import { SireniaCard } from "./components/SireniaCard";
import { ControlPanel } from "./components/ControlPanel";
import { soundManager } from "./utils/SoundManager";
import { Info, Volume2 } from "lucide-react";
import "./App.css";
import "./Tamagotchi.css";

function App() {
  const [tool, setTool] = useState<"bubble" | "feed" | "pet">("bubble");
  const [showDolphin, setShowDolphin] = useState(true);
  const [showTurtle, setShowTurtle] = useState(true);
  const [showJellyfish, setShowJellyfish] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [themeColor, setThemeColor] = useState<"deep" | "teal">("deep");
  const [showCard, setShowCard] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Tamagotchi State
  const [happiness, setHappiness] = useState(80);
  const [fullness, setFullness] = useState(50);

  // Initialize sound on first user touch/interaction
  const handleFirstInteraction = () => {
    if (hasInteracted) return;
    setHasInteracted(true);
    soundManager.init();
  };

  useEffect(() => {
    // Stop ambient audio on unmount if it was playing
    return () => {
      soundManager.stopAmbient();
    };
  }, []);

  // Decay logic for Tamagotchi
  useEffect(() => {
    const timer = setInterval(() => {
      setHappiness((prev) => Math.max(0, prev - 1));
      setFullness((prev) => Math.max(0, prev - 1));
    }, 5000); // lose 1 point every 5 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={`app-container theme-${themeColor}`}
      onPointerDown={handleFirstInteraction}
    >
      {/* Dynamic Ambient Ocean Canvas (Takes up full background) */}
      <OceanCanvas
        tool={tool}
        showDolphin={showDolphin}
        showTurtle={showTurtle}
        showJellyfish={showJellyfish}
        themeColor={themeColor}
        happiness={happiness}
        setHappiness={setHappiness}
        fullness={fullness}
        setFullness={setFullness}
      />

      {/* Floating Header */}
      <header className="app-header-title">
        <h2>Sirenia's Sanctuary</h2>
        <p>Goddess of the Ocean's Mercy</p>
      </header>

      {/* Quick Audio Hint overlay if sound is off */}
      {!soundEnabled && (
        <div 
          className="audio-hint-pill"
          onClick={() => {
            setSoundEnabled(true);
            soundManager.startAmbient();
            soundManager.playHydroChime();
          }}
        >
          <Volume2 size={14} className="spinning-icon" />
          <span>Click to play ocean ambient music!</span>
        </div>
      )}

      {/* Profile Card Overlay (Inspired by reference card layout) */}
      {showCard && (
        <SireniaCard onClose={() => setShowCard(false)} />
      )}

      {/* Toggle button to reopen Card if closed */}
      {!showCard && (
        <button 
          className="reopen-card-btn"
          onClick={() => setShowCard(true)}
          title="Show Character Card"
        >
          <Info size={20} />
          <span>Show Lore</span>
        </button>
      )}

      {/* Floating Control Panel */}
      <ControlPanel
        tool={tool}
        setTool={setTool}
        showDolphin={showDolphin}
        setShowDolphin={setShowDolphin}
        showTurtle={showTurtle}
        setShowTurtle={setShowTurtle}
        showJellyfish={showJellyfish}
        setShowJellyfish={setShowJellyfish}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        themeColor={themeColor}
        setThemeColor={setThemeColor}
        showCard={showCard}
        setShowCard={setShowCard}
        happiness={happiness}
        fullness={fullness}
      />

      {/* Decorative Interactive Tip */}
      <div className="interaction-tip">
        <span>Tip: Click or tap the ocean to drop items! Keep Sirenia happy and fed!</span>
      </div>
    </div>
  );
}

export default App;
