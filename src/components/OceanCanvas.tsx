import React, { useRef, useEffect, useState } from "react";
import { soundManager } from "../utils/SoundManager";

interface OceanCanvasProps {
  tool: "bubble" | "feed" | "pet";
  showDolphin: boolean;
  showTurtle: boolean;
  showJellyfish: boolean;
  themeColor: "deep" | "teal";
  happiness: number;
  setHappiness: (val: React.SetStateAction<number>) => void;
  fullness: number;
  setFullness: (val: React.SetStateAction<number>) => void;
}

// Simple Particle classes for bubbles and food
class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  type: "bubble" | "food" | "sparkle";

  constructor(x: number, y: number, type: "bubble" | "food" | "sparkle") {
    this.x = x;
    this.y = y;
    this.type = type;
    if (type === "bubble") {
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = -Math.random() * 2 - 1;
      this.life = Math.random() * 100 + 100;
    } else if (type === "food") {
      this.vx = (Math.random() - 0.5);
      this.vy = Math.random() * 2 + 1;
      this.life = Math.random() * 200 + 200;
    } else { // sparkle
      this.vx = (Math.random() - 0.5) * 3;
      this.vy = (Math.random() - 0.5) * 3;
      this.life = Math.random() * 30 + 20;
    }
    this.maxLife = this.life;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
    if (this.type === "bubble") {
      this.x += Math.sin(this.life * 0.1) * 0.5;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const alpha = Math.max(0, this.life / this.maxLife);
    if (this.type === "bubble") {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.stroke();
    } else if (this.type === "food") {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(150, 255, 150, ${alpha})`;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 200, ${alpha})`;
      ctx.fill();
    }
  }
}

export const OceanCanvas: React.FC<OceanCanvasProps> = ({
  tool,
  showDolphin,
  showTurtle,
  showJellyfish,
  themeColor,
  happiness,
  setHappiness,
  fullness,
  setFullness,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const sireniaImgRef = useRef<HTMLImageElement | null>(null);

  // State refs for animation
  const mouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2, down: false });
  const posRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const timeRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const isFlippingRef = useRef(false);
  const flipAngleRef = useRef(0);

  useEffect(() => {
    const img = new Image();
    img.src = "/sirenia.png";
    img.onload = () => {
      sireniaImgRef.current = img;
      setImgLoaded(true);
    };
  }, []);

  useEffect(() => {
    const handleFlip = () => {
      isFlippingRef.current = true;
      setHappiness(p => Math.min(100, p + 10));
    };
    window.addEventListener("trigger-sirenia-flip", handleFlip);
    window.addEventListener("trigger-sirenia-wave", handleFlip); // simplified wave to flip
    return () => {
      window.removeEventListener("trigger-sirenia-flip", handleFlip);
      window.removeEventListener("trigger-sirenia-wave", handleFlip);
    };
  }, [setHappiness]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Clear with theme color
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      if (themeColor === "deep") {
        gradient.addColorStop(0, "#010a15");
        gradient.addColorStop(1, "#0a2e5c");
      } else {
        gradient.addColorStop(0, "#002b36");
        gradient.addColorStop(1, "#005f73");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      timeRef.current += 0.05;
      const t = timeRef.current;

      // Update particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.update();
        p.draw(ctx);
        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
        }
      }

      // Physics interpolation towards mouse
      const tx = mouseRef.current.x;
      const ty = mouseRef.current.y;
      posRef.current.x += (tx - posRef.current.x) * 0.02;
      posRef.current.y += (ty - posRef.current.y) * 0.02;

      // Handle Flip Animation
      if (isFlippingRef.current) {
        flipAngleRef.current += 0.2;
        if (flipAngleRef.current >= Math.PI * 2) {
          flipAngleRef.current = 0;
          isFlippingRef.current = false;
        }
      }

      // Draw Sirenia High-Quality Sprite
      if (imgLoaded && sireniaImgRef.current) {
        ctx.save();
        
        // Bobbing effect
        const bobY = Math.sin(t) * 15;
        const bobScale = 1 + Math.sin(t * 0.5) * 0.02;
        
        // Facing rotation (lean towards mouse)
        const dx = tx - posRef.current.x;
        const targetRot = Math.max(-0.2, Math.min(0.2, dx * 0.001));

        ctx.translate(posRef.current.x, posRef.current.y + bobY);
        ctx.scale(bobScale, bobScale);
        ctx.rotate(targetRot + flipAngleRef.current);

        // Draw Glow if fully happy
        if (happiness > 90) {
          ctx.shadowColor = "rgba(0, 255, 255, 0.8)";
          ctx.shadowBlur = 30 + Math.sin(t * 2) * 10;
        }

        // Draw image centered
        const img = sireniaImgRef.current;
        // Scale down the large generated image to fit screen properly
        const scale = 0.4;
        ctx.drawImage(img, -img.width * scale / 2, -img.height * scale / 2, img.width * scale, img.height * scale);
        
        ctx.restore();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [imgLoaded, themeColor, happiness]);

  const handlePointerDown = (e: React.PointerEvent) => {
    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
    
    // Check collision with Sirenia
    const dx = e.clientX - posRef.current.x;
    const dy = e.clientY - posRef.current.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    
    if (dist < 150) {
      // Clicked on Sirenia
      isFlippingRef.current = true;
      setHappiness(p => Math.min(100, p + 5));
      soundManager.playHydroChime();
      for(let i=0; i<10; i++) particlesRef.current.push(new Particle(posRef.current.x, posRef.current.y, "sparkle"));
    } else {
      // Clicked empty water
      if (tool === "bubble") {
        for(let i=0; i<5; i++) particlesRef.current.push(new Particle(e.clientX, e.clientY, "bubble"));
        setHappiness(p => Math.min(100, p + 2));
      } else if (tool === "feed") {
        for(let i=0; i<3; i++) particlesRef.current.push(new Particle(e.clientX, e.clientY, "food"));
        setFullness(p => Math.min(100, p + 10));
      } else if (tool === "pet") {
        for(let i=0; i<5; i++) particlesRef.current.push(new Particle(e.clientX, e.clientY, "sparkle"));
        setHappiness(p => Math.min(100, p + 15));
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        cursor: "crosshair",
        zIndex: 0,
      }}
    />
  );
};
