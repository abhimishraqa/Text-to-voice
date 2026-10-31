import React, { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  isPlaying: boolean;
  audioElement?: HTMLAudioElement | null;
  accentColor?: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isPlaying,
  audioElement,
  accentColor = '#10b981',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const barCount = 42;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = width / barCount - 2;

      time += 0.08;

      for (let i = 0; i < barCount; i++) {
        let barHeight = 4;

        if (isPlaying) {
          // Dynamic harmonic sound wave pattern
          const freq1 = Math.sin(time + i * 0.25);
          const freq2 = Math.cos(time * 1.5 + i * 0.15);
          const bell = Math.sin((i / barCount) * Math.PI); // envelope peaked at center
          const amplitude = Math.abs(freq1 * 0.6 + freq2 * 0.4) * bell;
          barHeight = Math.max(4, amplitude * (height * 0.85));
        }

        const x = i * (barWidth + 2);
        const y = (height - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, accentColor);
        gradient.addColorStop(1, '#059669');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, audioElement, accentColor]);

  return (
    <div className="w-full flex items-center justify-center py-2 px-3 bg-stone-900/60 rounded-xl border border-stone-800">
      <canvas
        ref={canvasRef}
        width={380}
        height={48}
        className="w-full h-12 max-w-md"
      />
    </div>
  );
};
