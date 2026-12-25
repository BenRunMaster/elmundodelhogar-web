'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BannerIcon } from './banner-icon';
import { iconFor, safeLink, type Slide } from '@/lib/banner';
import './banner-carousel.css';

export function BannerView({ slide, preview, priority = true }: { slide: Slide; priority?: boolean; preview?: 'desktop' | 'tablet' | 'mobile' }) {
  const { title, wide, small, design: d, href } = slide;
  const area = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState(preview === 'mobile');
  useEffect(() => {
    const node = area.current,
      inner = content.current;
    if (!node || !inner) return;
    const fit = () => {
      const isMobile = preview ? preview === 'mobile' : window.matchMedia('(max-width: 700px)').matches;
      setMobile(isMobile);
      const scale = Math.min(
        1,
        node.clientHeight / Math.max(1, inner.offsetHeight),
        inner.clientWidth / Math.max(1, inner.scrollWidth),
      );
      inner.style.setProperty('--fit', String(scale));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    observer.observe(inner);
    fit();
    return () => observer.disconnect();
  }, [preview]);
  const pos = mobile ? d.mobile : d.desktop;
  const x = ['flex-start', 'center', 'flex-end'][pos % 3],
    y = ['flex-start', 'center', 'flex-end'][Math.floor(pos / 3)];
  const align = ['left', 'center', 'right'][pos % 3] as CSSProperties['textAlign'];
  const target = !d.buttons.length && safeLink(href);
  return (
    <div className={'billboard ' + (preview || 'live') + (d.classic ? ' classic' : '')} style={{ '--shade': d.shade / 100 } as CSSProperties}>
      {wide ? (
        <picture>
          {small && (!preview || preview === 'mobile') && (
            <source media={preview ? 'all' : '(max-width: 700px)'} srcSet={small} />
          )}
          {/* A native picture keeps the mobile artwork independent of the wide source. */}
          <img src={wide} alt={title} fetchPriority={priority ? 'high' : 'low'} draggable={false} />
        </picture>
      ) : (
        <span className="billboard-empty">Seleccioná una imagen de fondo</span>
      )}
      {target && !preview && <a className="billboard-link" aria-label={title} href={target} />}
      <div ref={area} className="billboard-area" style={{ alignItems: x, justifyContent: y }}>
        <div
          ref={content}
          className="billboard-content"
          style={{
            textAlign: align,
            transformOrigin: align + ' ' + ['top', 'center', 'bottom'][Math.floor(pos / 3)],
          }}
        >
          {d.runs.length > 0 && (
            <h1>
              {d.runs.map((r, i) => (
                <span
                  key={i}
                  style={{ color: r.color, fontWeight: r.bold ? 800 : 400, fontSize: r.size / 16 + 'em' }}
                >
                  {r.text}
                </span>
              ))}
            </h1>
          )}
          {!!d.descriptionRuns?.length && (
            <p>
              {d.descriptionRuns.map((run, i) => (
                <span key={i} style={{ color: run.color, fontWeight: run.bold ? 700 : 400 }}>
                  {run.text}
                </span>
              ))}
            </p>
          )}
          {d.buttons.length > 0 && (
            <div className="billboard-buttons" style={{ justifyContent: x }}>
              {d.buttons.map((b, i) => (
                <a
                  key={i}
                  style={{ background: b.bg, color: b.color }}
                  href={preview ? undefined : safeLink(b.href) || undefined}
                  target={preview ? undefined : '_blank'}
                  rel={preview ? undefined : 'noopener noreferrer'}
                >
                  {b.iconPosition !== 'after' && <BannerIcon name={iconFor(b)} file={b.iconFile} />}
                  {b.label || 'Botón ' + (i + 1)}
                  {b.iconPosition === 'after' && <BannerIcon name={iconFor(b)} file={b.iconFile} />}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BannerCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const touch = useRef<number | null>(null);
  const count = slides.length;
  const active = index % count;
  useEffect(() => {
    if (count < 2 || paused || hover || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearTimeout(timer);
  }, [index, count, paused, hover]);
  function go(i: number) {
    setIndex((i + count) % count);
  }
  return (
    <section
      className="billboard-carousel"
      aria-label="Banners de portada"
      aria-roledescription="carrusel"
      onPointerEnter={e => setHover(e.pointerType === 'mouse')}
      onPointerLeave={() => setHover(false)}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current !== null) {
          const delta = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(delta) > 50) go(active + (delta < 0 ? 1 : -1));
          touch.current = null;
        }
      }}
    >
      <div className="billboard-stack" onFocus={() => setPaused(true)}>
        {slides.map((slide, i) => (
          <div className="billboard-slide" key={i} inert={i !== active} aria-hidden={i !== active}>
            <BannerView slide={slide} priority={i === active} />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="billboard-controls">
          {slides.map((slide, i) => (
            <button
              key={i}
              className="billboard-dot"
              aria-label={`Ver banner ${i + 1} de ${count}: ${slide.title}`}
              aria-current={i === active}
              onClick={() => go(i)}
            />
          ))}
          <button className="billboard-pause" aria-label={paused ? 'Reproducir' : 'Pausar'} onClick={() => setPaused(!paused)}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M2 0 10 5 2 10Z' : 'M1 1h3v8H1zM6 1h3v8H6z'} />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
