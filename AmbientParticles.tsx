import type { CSSProperties } from 'react';

interface ParticleSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  opacity: number;
  kind: 'speck' | 'mote' | 'leaf';
}

const PARTICLES: ParticleSpec[] = [
  { id: 1, left: '6%', size: 5, duration: '15s', delay: '-2s', sway: '22px', opacity: 0.42, kind: 'speck' },
  { id: 2, left: '12%', size: 8, duration: '19s', delay: '-7s', sway: '-18px', opacity: 0.28, kind: 'leaf' },
  { id: 3, left: '19%', size: 4, duration: '12s', delay: '-4s', sway: '14px', opacity: 0.45, kind: 'mote' },
  { id: 4, left: '27%', size: 6, duration: '17s', delay: '-11s', sway: '26px', opacity: 0.36, kind: 'speck' },
  { id: 5, left: '34%', size: 9, duration: '21s', delay: '-6s', sway: '-22px', opacity: 0.24, kind: 'leaf' },
  { id: 6, left: '41%', size: 4, duration: '13s', delay: '-1s', sway: '16px', opacity: 0.48, kind: 'mote' },
  { id: 7, left: '49%', size: 6, duration: '16s', delay: '-9s', sway: '-16px', opacity: 0.34, kind: 'speck' },
  { id: 8, left: '57%', size: 5, duration: '14s', delay: '-3s', sway: '20px', opacity: 0.4, kind: 'mote' },
  { id: 9, left: '64%', size: 10, duration: '20s', delay: '-13s', sway: '-24px', opacity: 0.26, kind: 'leaf' },
  { id: 10, left: '71%', size: 5, duration: '15s', delay: '-5s', sway: '18px', opacity: 0.44, kind: 'speck' },
  { id: 11, left: '79%', size: 4, duration: '11s', delay: '-8s', sway: '-14px', opacity: 0.46, kind: 'mote' },
  { id: 12, left: '86%', size: 8, duration: '18s', delay: '-10s', sway: '22px', opacity: 0.3, kind: 'leaf' },
  { id: 13, left: '93%', size: 5, duration: '14s', delay: '-2.5s', sway: '-19px', opacity: 0.38, kind: 'speck' },
  { id: 14, left: '23%', size: 3, duration: '12.5s', delay: '-9.5s', sway: '12px', opacity: 0.35, kind: 'mote' },
  { id: 15, left: '61%', size: 4, duration: '16.5s', delay: '-14s', sway: '-15px', opacity: 0.38, kind: 'speck' },
  { id: 16, left: '83%', size: 3, duration: '13.5s', delay: '-6.5s', sway: '16px', opacity: 0.42, kind: 'mote' },
];

export function AmbientParticles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[1]"
    >
      {PARTICLES.map((p) => {
        const style = {
          left: p.left,
          top: '-4vh',
          '--fall-duration': p.duration,
          '--fall-delay': p.delay,
          '--sway-x': p.sway,
          '--particle-opacity': p.opacity,
        } as CSSProperties;

        if (p.kind === 'leaf') {
          return (
            <span
              key={p.id}
              style={{
                ...style,
                width: `${p.size}px`,
                height: `${p.size * 1.5}px`,
              }}
              className="animate-ambient-fall absolute rounded-[65%_35%_70%_30%/55%_45%_55%_45%] bg-[#6B7B6E]/45"
            />
          );
        }

        return (
          <span
            key={p.id}
            style={{
              ...style,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
            className={`animate-ambient-fall absolute rounded-full ${
              p.kind === 'speck' ? 'bg-[#B85D3B]/55' : 'bg-[#C9A489]/60'
            }`}
          />
        );
      })}
    </div>
  );
}
