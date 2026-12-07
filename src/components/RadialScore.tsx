import { useMemo } from 'react';

interface RadialScoreProps {
  score: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  statusColor?: string;
}

export function RadialScore({
  score,
  max = 100,
  size = 140,
  strokeWidth = 8,
  label,
  sublabel,
  statusColor,
}: RadialScoreProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(score / max, 1);

  const color = useMemo(() => {
    if (statusColor) return statusColor;
    if (score >= 80) return '#10B981';
    if (score >= 65) return '#F59E0B';
    if (score >= 45) return '#F97316';
    return '#F43F5E';
  }, [score, statusColor]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{
            transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.4s ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="display-num text-4xl text-ink-800" style={{ color }}>
          {score}
        </span>
        <span className="text-2xs text-sand-500 font-medium tracking-wide mt-0.5">
          {label ?? `/ ${max}`}
        </span>
        {sublabel && (
          <span className="text-xs font-medium mt-1" style={{ color }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
