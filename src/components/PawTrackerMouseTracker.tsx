import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, Trash2 } from 'lucide-react';

interface PawPrint {
  x: number;
  y: number;
  timestamp: number;
  opacity: number;
}

interface PawTrackerMouseTrackerProps {
  className?: string;
}

const PawTrackerMouseTracker: React.FC<PawTrackerMouseTrackerProps> = ({ 
  className = '' 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pawPrints = useRef<PawPrint[]>([]);
  const animationRef = useRef<number>();
  const [isTracking, setIsTracking] = useState(true);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });

  // Handle canvas resize
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
    
    setCanvasDimensions({ width: rect.width, height: rect.height });
  }, []);

  // Draw a single paw print
  const drawPawPrint = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, opacity: number) => {
    const isMobile = window.innerWidth < 768;
    const scale = isMobile ? 1.2 : 1;
    
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#374151'; // gray-700
    
    // Main pad (oval)
    ctx.beginPath();
    ctx.ellipse(x, y + 8 * scale, 12 * scale, 16 * scale, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Four toe pads (circles)
    const toePositions = [
      { x: x - 10 * scale, y: y - 8 * scale, radius: 5 * scale },
      { x: x - 3 * scale, y: y - 12 * scale, radius: 5 * scale },
      { x: x + 3 * scale, y: y - 12 * scale, radius: 5 * scale },
      { x: x + 10 * scale, y: y - 8 * scale, radius: 5 * scale }
    ];
    
    toePositions.forEach(toe => {
      ctx.beginPath();
      ctx.arc(toe.x, toe.y, toe.radius, 0, 2 * Math.PI);
      ctx.fill();
    });
    
    ctx.restore();
  }, []);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasDimensions.width, canvasDimensions.height);
    
    const now = Date.now();
    const fadeTime = 3000; // 3 seconds to fade

    // Update and draw paw prints
    pawPrints.current = pawPrints.current.filter(print => {
      const age = now - print.timestamp;
      print.opacity = Math.max(0, 1 - age / fadeTime);
      
      if (print.opacity > 0) {
        drawPawPrint(ctx, print.x, print.y, print.opacity);
        return true;
      }
      return false;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [canvasDimensions, drawPawPrint]);

  // Add paw print at position
  const addPawPrint = useCallback((x: number, y: number) => {
    if (!isTracking) return;
    
    pawPrints.current.push({
      x,
      y,
      timestamp: Date.now(),
      opacity: 1
    });
  }, [isTracking]);

  // Handle mouse movement
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    addPawPrint(x, y);
  }, [addPawPrint]);

  // Handle touch movement
  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    addPawPrint(x, y);
  }, [addPawPrint]);

  // Toggle tracking
  const toggleTracking = useCallback(() => {
    setIsTracking(prev => !prev);
  }, []);

  // Clear all paw prints
  const clearPawPrints = useCallback(() => {
    pawPrints.current = [];
  }, []);

  // Setup canvas and event listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    resizeCanvas();
    
    // Add event listeners
    canvas.addEventListener('mousemove', handleMouseMove, { passive: true });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    // Handle window resize
    const handleResize = () => {
      resizeCanvas();
    };
    window.addEventListener('resize', handleResize);

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [handleMouseMove, handleTouchMove, resizeCanvas, animate]);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-[480px] bg-background rounded-2xl shadow-lg overflow-hidden border ${className}`}
    >
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        style={{ touchAction: 'none' }}
      />
      
      {/* Control Panel */}
      <div className="absolute top-4 left-4 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleTracking}
          className="bg-background/90 backdrop-blur-sm hover:bg-background"
        >
          {isTracking ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={clearPawPrints}
          className="bg-background/90 backdrop-blur-sm hover:bg-background"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 text-xs sm:text-sm text-muted-foreground bg-background/90 backdrop-blur-sm px-3 py-2 rounded-lg">
        Move your mouse or finger to leave paw prints
      </div>
    </div>
  );
};

export default PawTrackerMouseTracker;