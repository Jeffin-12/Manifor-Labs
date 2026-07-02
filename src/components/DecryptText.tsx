'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/lib/use-lenis';

gsap.registerPlugin(ScrollTrigger);

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/\\';

// Reserved for section titles only, per the aesthetic contract — every
// other motion in this system is a precise eased tween, never a scramble.
export function DecryptText({
  text,
  className,
  duration = 1.1,
  start = 'top 85%',
}: {
  text: string;
  className?: string;
  duration?: number;
  start?: string;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const span = spanRef.current;
    if (!container || !span) return;

    if (prefersReducedMotion()) {
      span.textContent = text;
      return;
    }

    let rafId = 0;
    const totalFrames = Math.round(duration * 60);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start,
      once: true,
      onEnter: () => {
        let frame = 0;
        const tick = () => {
          frame++;
          const progress = frame / totalFrames;
          const revealCount = Math.floor(progress * text.length);
          let out = '';
          for (let i = 0; i < text.length; i++) {
            if (i < revealCount || /\s/.test(text[i])) {
              out += text[i];
            } else {
              out += CHARS[(Math.random() * CHARS.length) | 0];
            }
          }
          span.textContent = out;
          if (frame < totalFrames) {
            rafId = requestAnimationFrame(tick);
          } else {
            span.textContent = text;
          }
        };
        tick();
      },
    });

    return () => {
      trigger.kill();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [text, duration, start]);

  return (
    <span
      ref={(el) => { containerRef.current = el; }}
      className={className}
      aria-label={text}
      style={{ whiteSpace: 'pre-line' }}
    >
      <span ref={spanRef} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
