import React, { useEffect, useRef } from "react";

interface SpaceWarpAnimationProps {
  filterKey: string;
}

interface Star {
  x: number;
  y: number;
  z: number;
  color: string;
  size: number;
}

export default function SpaceWarpAnimation({ filterKey }: SpaceWarpAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isWarpingRef = useRef<boolean>(false);
  const warpProgressRef = useRef<number>(0);
  const speedRef = useRef<number>(0.5); // Normal drift speed
  const starsRef = useRef<Star[]>([]);
  const animationFrameId = useRef<number | null>(null);
  const initialMount = useRef<boolean>(true);

  // Trigger high-speed warp when filterKey changes
  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false;
      return;
    }
    
    // Trigger warp
    isWarpingRef.current = true;
    warpProgressRef.current = 1.0;
  }, [filterKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle Resize
    let width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.height = canvas.parentElement?.clientHeight || 450;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 450;
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Initialize Stars
    const numStars = 120;
    const colors = ["#ffffff", "#e8702a", "#38bdf8", "#818cf8", "#ffedd5"];
    
    starsRef.current = Array.from({ length: numStars }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * width,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 1.5 + 0.5,
    }));

    // Animation loop
    const tick = () => {
      if (!ctx || !canvas) return;

      // Draw slightly semi-transparent dark background for awesome trail effect during warp
      if (isWarpingRef.current) {
        ctx.fillStyle = "rgba(7, 7, 10, 0.22)"; // Leaves trail lines
      } else {
        ctx.fillStyle = "rgba(7, 7, 10, 1)"; // Solid background fill to clear frame
      }
      ctx.fillRect(0, 0, width, height);

      // Handle speed smooth interpolation
      if (isWarpingRef.current) {
        // High speed "launch" that slowly decays back to normal drift speed
        speedRef.current = 22 * warpProgressRef.current + 0.5;
        warpProgressRef.current -= 0.018; // Slowly decay

        if (warpProgressRef.current <= 0) {
          isWarpingRef.current = false;
          speedRef.current = 0.5;
        }
      } else {
        // Normal drift speed
        speedRef.current = 0.4;
      }

      // Draw and project stars from the center of screen (perspective mapping)
      const cx = width / 2;
      const cy = height / 2;

      starsRef.current.forEach((star) => {
        // Move star closer in z-depth (simulating moving forward through space)
        star.z -= speedRef.current;

        // Reset star if it passes the camera or goes beyond bounds
        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        // Project 3D coordinates to 2D screen
        const px = (star.x / star.z) * width * 0.8 + cx;
        const py = (star.y / star.z) * height * 0.8 + cy;

        // Draw star or its warp stretch line
        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const depthScale = (1 - star.z / width);
          const currentSize = star.size * depthScale * 2.2;

          ctx.beginPath();
          
          if (isWarpingRef.current && speedRef.current > 3) {
            // Under warp speed: Draw gorgeous trailing radial neon lines
            // Calculate previous projected position
            const prevZ = star.z + speedRef.current * 1.8;
            const prevPx = (star.x / prevZ) * width * 0.8 + cx;
            const prevPy = (star.y / prevZ) * height * 0.8 + cy;

            ctx.moveTo(px, py);
            ctx.lineTo(prevPx, prevPy);
            ctx.strokeStyle = star.color;
            ctx.lineWidth = currentSize * 0.8;
            ctx.stroke();
          } else {
            // Normal drifting: Draw beautiful tiny glowing glowing circles
            ctx.arc(px, py, Math.max(0.2, currentSize), 0, Math.PI * 2);
            ctx.fillStyle = star.color;
            ctx.globalAlpha = Math.min(1, depthScale * 1.5);
            ctx.fill();
            ctx.globalAlpha = 1.0;
          }
        }
      });

      // Overlay a very subtle glowing nebula core during high speed warp jump
      if (isWarpingRef.current && warpProgressRef.current > 0.4) {
        const glowRadius = Math.max(20, width * 0.3 * warpProgressRef.current);
        const gradient = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRadius);
        gradient.addColorStop(0, "rgba(232, 112, 42, 0.12)");
        gradient.addColorStop(0.5, "rgba(129, 140, 248, 0.04)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        
        ctx.beginPath();
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      animationFrameId.current = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-45 mix-blend-screen transition-opacity duration-500 z-0"
    />
  );
}
