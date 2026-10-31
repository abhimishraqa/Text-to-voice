import React, { useMemo } from 'react';
import { Droplet, Sun, Sprout, Sparkles } from 'lucide-react';

interface BotanicalVisualizerProps {
  progress: number; // 0 to 1
  isPlaying: boolean;
  onSeek?: (ratio: number) => void;
  onTriggerWater?: () => void;
  onTriggerSun?: () => void;
  waterActive?: boolean;
  sunActive?: boolean;
}

export const BotanicalVisualizer: React.FC<BotanicalVisualizerProps> = ({
  progress,
  isPlaying,
  onSeek,
  onTriggerWater,
  onTriggerSun,
  waterActive = false,
  sunActive = false,
}) => {
  // Determine current narrative phase
  const phase = useMemo(() => {
    if (progress < 0.33) {
      return {
        label: 'मंज़र १ : ख़ामोश बीज (The Resting Seed)',
        urduLabel: 'Zameen ke andar ek chhota sa beej chupchaap pada tha',
        description: 'Deep inside the dark earth, resting in peaceful slumber.',
        stage: 1,
      };
    }
    if (progress < 0.68) {
      return {
        label: 'मंज़र २ : पानी और धूप (Water & Sunlight)',
        urduLabel: 'Phir use paani aur dhoop mili…',
        description: 'Nourishing moisture and golden warmth soak the fertile soil.',
        stage: 2,
      };
    }
    return {
      label: 'मंज़र ३ : नन्हा पौधा (The Tender Sprout)',
      urduLabel: 'aur dheere-dheere, woh ek nanhe paudhe mein badal gaya',
      description: 'The seed awakens, roots take hold, and vibrant green leaves reach for the sky.',
      stage: 3,
    };
  }, [progress]);

  // Derived animation values based on progress (0 -> 1)
  // Roots grow after 0.4
  const rootScale = Math.max(0, Math.min(1, (progress - 0.4) / 0.5));
  // Stem rises after 0.5
  const stemHeight = Math.max(0, Math.min(1, (progress - 0.5) / 0.45));
  // Leaves unfurl after 0.65
  const leafSpread = Math.max(0, Math.min(1, (progress - 0.65) / 0.35));
  // Seed glow & swelling
  const seedSwelling = 1 + Math.min(0.25, progress * 0.3);
  // Water droplets visibility
  const waterIntensity = waterActive || (progress >= 0.28 && progress <= 0.72) ? 1 : 0.15;
  // Sunbeams intensity
  const sunIntensity = sunActive || (progress >= 0.35) ? Math.min(1, 0.3 + progress * 0.7) : 0.2;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-stone-800 bg-gradient-to-b from-stone-900 via-stone-950 to-[#120b06] shadow-2xl">
      {/* Top Ambient Bar with Current Phase */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800/80 px-6 py-4 bg-stone-950/60 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-wide text-emerald-400 font-medium">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>BOTANICAL VISUALIZER</span>
            <span className="text-stone-600">·</span>
            <span className="text-stone-400">ACT {phase.stage} OF 3</span>
          </div>
          <h3 className="text-base font-semibold text-stone-100 tracking-tight mt-0.5 font-story-display">
            {phase.label}
          </h3>
          <p className="text-xs text-amber-200/80 italic mt-0.5">
            "{phase.urduLabel}"
          </p>
        </div>

        {/* Quick Stage Jump Buttons */}
        <div className="flex items-center gap-1.5 bg-stone-900/90 border border-stone-800 rounded-lg p-1 text-xs">
          <button
            onClick={() => onSeek?.(0.15)}
            className={`px-3 py-1.5 rounded font-medium transition-all ${
              phase.stage === 1
                ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Stage 1: Seed in Earth"
          >
            1. Beej (Seed)
          </button>
          <button
            onClick={() => onSeek?.(0.48)}
            className={`px-3 py-1.5 rounded font-medium transition-all ${
              phase.stage === 2
                ? 'bg-sky-950/80 text-sky-300 border border-sky-800/60 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Stage 2: Water & Sunlight"
          >
            2. Paani & Dhoop
          </button>
          <button
            onClick={() => onSeek?.(0.85)}
            className={`px-3 py-1.5 rounded font-medium transition-all ${
              phase.stage === 3
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Stage 3: Little Plant"
          >
            3. Nanha Paudha
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full h-[360px] md:h-[400px]">
        <svg
          viewBox="0 0 800 500"
          className="w-full h-full object-cover select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Sky to Earth Gradient */}
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0c1724" />
              <stop offset="25%" stopColor="#1b2a38" />
              <stop offset="35%" stopColor="#3d2c1d" />
            </linearGradient>

            {/* Earth cross section gradient */}
            <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2c1a0e" />
              <stop offset="30%" stopColor="#201309" />
              <stop offset="70%" stopColor="#170c05" />
              <stop offset="100%" stopColor="#0d0603" />
            </linearGradient>

            {/* Topsoil surface gradient */}
            <linearGradient id="surfaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1c3b1a" />
              <stop offset="60%" stopColor="#2e2114" />
              <stop offset="100%" stopColor="#23150b" />
            </linearGradient>

            {/* Sunbeam gradient */}
            <radialGradient id="sunbeam" cx="50%" cy="0%" r="90%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
            </radialGradient>

            {/* Seed golden core gradient */}
            <radialGradient id="seedGlow" cx="40%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="45%" stopColor="#d97706" />
              <stop offset="90%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#451a03" />
            </radialGradient>

            {/* Sprout leaf gradient */}
            <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>

            {/* Water droplet filter glow */}
            <filter id="waterGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Sky (Above Ground) */}
          <rect x="0" y="0" width="800" height="175" fill="url(#skyGrad)" />

          {/* Distant soft atmospheric sun disk in the morning sky */}
          <circle
            cx="400"
            cy="40"
            r="38"
            fill="#fef08a"
            opacity={0.3 + sunIntensity * 0.6}
            className="transition-opacity duration-700"
          />
          <circle
            cx="400"
            cy="40"
            r="80"
            fill="#fbbf24"
            opacity={0.15 + sunIntensity * 0.35}
            className="transition-opacity duration-700"
          />

          {/* Golden Sunbeams piercing downwards */}
          <g opacity={sunIntensity} className="transition-opacity duration-500">
            <polygon points="400,30 220,500 270,500" fill="url(#sunbeam)" opacity="0.4" />
            <polygon points="400,30 350,500 450,500" fill="url(#sunbeam)" opacity="0.65" />
            <polygon points="400,30 530,500 580,500" fill="url(#sunbeam)" opacity="0.4" />
          </g>

          {/* Subterranean Earth Soil (Cross-section) */}
          <rect x="0" y="175" width="800" height="325" fill="url(#soilGrad)" />

          {/* Earth Horizon / Grass Verge */}
          <path
            d="M 0,175 Q 120,172 250,176 T 500,174 T 800,175 L 800,195 L 0,195 Z"
            fill="url(#surfaceGrad)"
          />

          {/* Little green grass blades above the horizon */}
          <g stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            <line x1="180" y1="174" x2="175" y2="162" />
            <line x1="185" y1="174" x2="188" y2="159" />
            <line x1="260" y1="175" x2="258" y2="160" />
            <line x1="265" y1="175" x2="271" y2="163" />
            <line x1="530" y1="174" x2="526" y2="161" />
            <line x1="536" y1="174" x2="542" y2="158" />
            <line x1="620" y1="175" x2="622" y2="162" />
          </g>

          {/* Earth Minerals & Soil Pebbles */}
          <g fill="#3f2615" opacity="0.65">
            <ellipse cx="220" cy="270" rx="14" ry="9" />
            <ellipse cx="580" cy="310" rx="18" ry="11" />
            <ellipse cx="320" cy="420" rx="22" ry="13" />
            <ellipse cx="490" cy="450" rx="16" ry="10" />
            <ellipse cx="140" cy="380" rx="12" ry="8" />
            <ellipse cx="680" cy="240" rx="15" ry="9" />
          </g>

          {/* Subtle Moisture Halo around the Seed Zone */}
          <ellipse
            cx="400"
            cy="310"
            rx={60 + progress * 40}
            ry={45 + progress * 25}
            fill="#0284c7"
            opacity={0.08 + waterIntensity * 0.18}
            className="transition-all duration-700"
          />

          {/* Descending Nourishing Raindrops / Moisture */}
          <g opacity={waterIntensity} className="transition-opacity duration-500">
            {/* Droplets above soil */}
            <g fill="#38bdf8" filter="url(#waterGlow)">
              <ellipse cx="370" cy="110" rx="3.5" ry="7" />
              <ellipse cx="430" cy="90" rx="4" ry="8" />
              <ellipse cx="395" cy="140" rx="3" ry="6" />
              <ellipse cx="330" cy="130" rx="3" ry="6.5" />
              <ellipse cx="465" cy="125" rx="3.5" ry="7" />
              {/* Droplets filtering through soil */}
              <ellipse cx="380" cy="230" rx="2.5" ry="4.5" opacity="0.6" />
              <ellipse cx="425" cy="250" rx="3" ry="5" opacity="0.7" />
              <ellipse cx="400" cy="275" rx="3" ry="5" opacity="0.8" />
            </g>
          </g>

          {/* ROOT SYSTEM (Radicle & Root hairs) - grows downwards */}
          {rootScale > 0 && (
            <g
              stroke="#e2e8f0"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              opacity={0.3 + rootScale * 0.65}
              className="transition-all duration-300"
            >
              {/* Central primary taproot */}
              <path
                d={`M 400,320 Q 398,${320 + rootScale * 40} 400,${320 + rootScale * 90} Q 402,${320 + rootScale * 120} 400,${320 + rootScale * 145}`}
                strokeWidth={3}
              />
              {/* Left lateral root */}
              {rootScale > 0.3 && (
                <path
                  d={`M 400,${345} Q 375,${360} ${400 - (rootScale - 0.3) * 60},${375 + (rootScale - 0.3) * 35}`}
                  strokeWidth={2}
                />
              )}
              {/* Right lateral root */}
              {rootScale > 0.4 && (
                <path
                  d={`M 400,${360} Q 425,${375} ${400 + (rootScale - 0.4) * 65},${390 + (rootScale - 0.4) * 30}`}
                  strokeWidth={2}
                />
              )}
              {/* Fine root hairs */}
              {rootScale > 0.6 && (
                <>
                  <path d="M 399,380 L 382,390" strokeWidth="1.2" opacity="0.8" />
                  <path d="M 401,395 L 418,405" strokeWidth="1.2" opacity="0.8" />
                  <path d="M 400,420 L 385,435" strokeWidth="1.2" opacity="0.8" />
                  <path d="M 400,440 L 415,450" strokeWidth="1.2" opacity="0.8" />
                </>
              )}
            </g>
          )}

          {/* THE SEED (Chhota sa Beej) - Anchored at (400, 310) */}
          <g
            transform={`translate(400, 310) scale(${seedSwelling}) translate(-400, -310)`}
            className="transition-transform duration-300"
          >
            {/* Subtle subterranean glow */}
            <circle
              cx="400"
              cy="310"
              r="24"
              fill="#f59e0b"
              opacity={0.12 + Math.sin(progress * Math.PI) * 0.15}
            />

            {/* Seed Body */}
            <path
              d="M 390,300 C 382,308 382,322 392,328 C 404,334 416,324 418,312 C 418,300 402,292 390,300 Z"
              fill="url(#seedGlow)"
              stroke="#451a03"
              strokeWidth="1.5"
            />
            {/* Seed cleft / seam line */}
            <path
              d="M 393,303 Q 402,312 410,317"
              stroke="#78350f"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
          </g>

          {/* SPROUT STEM (Emerging Shoot) - Hypocotyl reaching up */}
          {stemHeight > 0 && (
            <g>
              {/* Stem from seed (400, 305) pushing upwards to surface (400, 175) and into air (400, 115) */}
              <path
                d={`M 400,305 Q 404,${305 - stemHeight * 70} 400,${305 - stemHeight * 130} Q 396,${305 - stemHeight * 170} 400,${305 - stemHeight * 200}`}
                stroke="#4ade80"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M 400,305 Q 404,${305 - stemHeight * 70} 400,${305 - stemHeight * 130} Q 396,${305 - stemHeight * 170} 400,${305 - stemHeight * 200}`}
                stroke="#15803d"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
                opacity="0.6"
              />
            </g>
          )}

          {/* UNFURLING LEAVES (Nanha Paudha Cotyledons) in the sky */}
          {leafSpread > 0 && (
            <g
              transform={`translate(400, ${305 - stemHeight * 200}) scale(${leafSpread})`}
              className="transition-transform duration-200"
            >
              {/* Left Leaf */}
              <path
                d="M 0,0 C -25,-12 -42,-5 -52,-22 C -40,-35 -15,-25 0,0 Z"
                fill="url(#leafGrad)"
                stroke="#166534"
                strokeWidth="1.5"
              />
              <path
                d="M 0,0 Q -25,-15 -46,-20"
                stroke="#86efac"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
              />

              {/* Right Leaf */}
              <path
                d="M 0,0 C 25,-12 42,-5 52,-22 C 40,-35 15,-25 0,0 Z"
                fill="url(#leafGrad)"
                stroke="#166534"
                strokeWidth="1.5"
              />
              <path
                d="M 0,0 Q 25,-15 46,-20"
                stroke="#86efac"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
              />

              {/* Center tender new bud */}
              <ellipse cx="0" cy="-6" rx="4" ry="7" fill="#86efac" />

              {/* Dewdrop on leaf */}
              <circle cx="-28" cy="-14" r="2.5" fill="#e0f2fe" opacity="0.9" filter="url(#waterGlow)" />
            </g>
          )}

          {/* Visual Indicator of Soil Boundary */}
          <text
            x="30"
            y="165"
            fill="#a8a29e"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="1"
            opacity="0.6"
          >
            AIR & SUNLIGHT (धूप और हवा)
          </text>
          <text
            x="30"
            y="205"
            fill="#a8a29e"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="1"
            opacity="0.6"
          >
            FERTILE EARTH (ज़मीन की गोद)
          </text>
        </svg>

        {/* Floating Quick Reaction Chips */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={onTriggerWater}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                waterActive
                  ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/30 ring-2 ring-sky-300'
                  : 'bg-stone-900/85 hover:bg-stone-800 text-sky-300 border border-sky-800/50 backdrop-blur-md'
              }`}
            >
              <Droplet className="w-3.5 h-3.5" />
              <span>Paani (Water Soil)</span>
            </button>

            <button
              onClick={onTriggerSun}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sunActive
                  ? 'bg-amber-500 text-stone-950 font-semibold shadow-lg shadow-amber-500/30 ring-2 ring-amber-300'
                  : 'bg-stone-900/85 hover:bg-stone-800 text-amber-300 border border-amber-800/50 backdrop-blur-md'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Dhoop (Sunlight Rays)</span>
            </button>
          </div>

          {isPlaying && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-medium backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>Narrating & Blooming</span>
            </div>
          )}
        </div>
      </div>

      {/* Scrub Slider & Timeline Indicator */}
      <div className="px-6 py-4 border-t border-stone-800/80 bg-stone-950/80">
        <div className="flex items-center justify-between text-xs text-stone-400 mb-2">
          <span className="flex items-center gap-1.5 font-medium text-stone-300">
            <Sprout className="w-3.5 h-3.5 text-emerald-400" />
            <span>Story Growth Progress</span>
          </span>
          <span className="font-mono tabular-nums text-emerald-400 font-semibold">
            {Math.round(progress * 100)}%
          </span>
        </div>

        {/* Interactive Scrub Range */}
        <input
          type="range"
          min="0"
          max="1"
          step="0.005"
          value={progress}
          onChange={(e) => onSeek?.(parseFloat(e.target.value))}
          className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          aria-label="Story Growth Timeline"
        />

        <div className="flex justify-between text-[11px] text-stone-500 mt-2 font-mono">
          <span>0% Chupchaap Beej</span>
          <span>45% Paani & Dhoop</span>
          <span>100% Nanha Paudha</span>
        </div>
      </div>
    </div>
  );
};
