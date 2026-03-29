import { useRef, useEffect } from 'react';

interface MiniChartProps {
  data: number[];
  isPositive: boolean;
  width?: number;
  height?: number;
}

/**
 * A lightweight canvas-based sparkline chart for coin cards.
 * Uses raw Canvas API instead of Chart.js for better performance
 * when rendering many instances.
 */
export function MiniChart({
  data,
  isPositive,
  width = 96,
  height = 48,
}: MiniChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const padding = 2;
    const xStep = (width - padding * 2) / (data.length - 1);
    const yScale = (height - padding * 2) / range;

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    if (isPositive) {
      gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
      gradient.addColorStop(1, 'rgba(34, 197, 94, 0.0)');
    } else {
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.3)');
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
    }

    ctx.beginPath();
    ctx.moveTo(padding, height - padding - (data[0] - min) * yScale);

    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(
        padding + i * xStep,
        height - padding - (data[i] - min) * yScale,
      );
    }

    // Close path for fill
    ctx.lineTo(padding + (data.length - 1) * xStep, height);
    ctx.lineTo(padding, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw the line on top
    ctx.beginPath();
    ctx.moveTo(padding, height - padding - (data[0] - min) * yScale);

    for (let i = 1; i < data.length; i++) {
      ctx.lineTo(
        padding + i * xStep,
        height - padding - (data[i] - min) * yScale,
      );
    }

    ctx.strokeStyle = isPositive ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [data, isPositive, width, height]);

  return <canvas ref={canvasRef} style={{ width, height }} className='block' />;
}
