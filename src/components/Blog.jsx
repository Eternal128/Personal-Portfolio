import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { POSTS } from '../constants/posts';
import NeuralPlayground from './blog/NeuralPlayground';
import TextGenerator from './blog/TextGenerator';
import LatentArt from './blog/LatentArt';
import FunctionGrapher from './blog/FunctionGrapher';
import EasingPlayground from './blog/EasingPlayground';
import JakartaGraph from './blog/JakartaGraph';
import PixelTransition from './blog/PixelTransition';
import MessiStats from './blog/MessiStats';
import WorldCup2026Arc from './blog/WorldCup2026Arc';
import QuietEyeDemo from './blog/QuietEyeDemo';
import MessiShotHeatmap from './blog/MessiShotHeatmap';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

// The reading surface matches the site's light page, whatever the site theme:
// the interactive widgets in posts are drawn for a light ground.
const PAPER = '#f5f3ee';
const INK = '#17160f';
const EASE = [0.16, 1, 0.3, 1];

const minutesOf = (post) => parseInt(post?.readingTime, 10) || 0;
// The category sits in the meta line under each title, never above it.
const metaOf = (post) => [post.kicker, // taste-skill-ignore: not an eyebrow
  post.date, post.readingTime && `${post.readingTime} read`].filter(Boolean).join(' · ');

// Thumbnail for index rows and the read-next card: the post's own image, else its hero video.
const Thumb = ({ post }) =>
  post.thumbnail ? (
    <img src={post.thumbnail} alt="" loading="lazy" />
  ) : post.hero?.type === 'video' ? (
    <video src={post.hero.src} autoPlay muted loop playsInline />
  ) : null;

const ctrlBtn = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 34,
  height: 34,
  borderRadius: '50%',
  background: 'rgba(0,0,0,0.4)',
  border: '1px solid rgba(255,255,255,0.25)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  cursor: 'pointer',
  padding: 0,
  flexShrink: 0,
};

const fmt = (s) => {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
};

// ── Video with hover controls ──
const VideoPlayer = ({ item, style }) => {
  const vidRef = useRef(null);
  const wrapRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    const v = vidRef.current;
    if (!v) return;

    const onTime = () => setTime(v.currentTime);
    const onMeta = () => setDur(v.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    v.addEventListener('timeupdate', onTime);
    v.addEventListener('loadedmetadata', onMeta);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);

    return () => {
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('loadedmetadata', onMeta);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, []);

  const togglePlay = (e) => {
    e?.stopPropagation();
    const v = vidRef.current;
    if (!v) return;

    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const v = vidRef.current;
    if (!v) return;

    v.muted = !v.muted;
    setMuted(v.muted);

    if (!v.muted && v.paused) {
      v.play().catch(() => {});
    }
  };

  const seek = (e) => {
    e.stopPropagation();
    const v = vidRef.current;
    if (!v || !dur) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    v.currentTime = pct * dur;
    setTime(v.currentTime);
  };

  const rewind = (e) => {
    e.stopPropagation();
    const v = vidRef.current;
    if (v) v.currentTime = Math.max(0, v.currentTime - 5);
  };

  const goFullscreen = (e) => {
    e.stopPropagation();
    const el = wrapRef.current;
    if (!el) return;

    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen)?.call(el);
    }
  };

  const progress = dur ? (time / dur) * 100 : 0;

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        borderRadius: 4,
        background: '#000',
        ...style,
      }}
    >
      <video
        ref={vidRef}
        src={item.src}
        poster={item.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          objectFit: 'cover',
        }}
        onClick={togglePlay}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '10px 14px 12px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)', // taste-skill-ignore: neutral scrim under the video controls
          opacity: hover ? 1 : 0,
          transition: 'opacity 0.3s ease',
          pointerEvents: hover ? 'auto' : 'none',
        }}
      >
        <div
          onClick={seek}
          style={{
            height: 4,
            borderRadius: 2,
            background: 'rgba(255,255,255,0.25)',
            cursor: 'pointer',
            marginBottom: 10,
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${progress}%`,
              background: '#fff',
              borderRadius: 2,
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} style={ctrlBtn}>
            {playing ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#fff">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#fff">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button onClick={rewind} aria-label="Rewind 5 seconds" style={ctrlBtn}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="11 17 6 12 11 7" />
              <polyline points="18 17 13 12 18 7" />
            </svg>
          </button>

          <span
            className="bl-mono"
            style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.85)',
              letterSpacing: '0.04em',
              minWidth: 78,
            }}
          >
            {fmt(time)} / {fmt(dur)}
          </span>

          <div style={{ flex: 1 }} />

          <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} style={ctrlBtn}>
            {muted ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5 6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <button onClick={goFullscreen} aria-label="Fullscreen" style={ctrlBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3" />
              <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
              <path d="M3 16v3a2 2 0 0 0 2 2h3" />
              <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const MEDIA_RADIUS = 8;

const MediaEl = ({ item, style }) =>
  item.type === 'video' ? (
    <VideoPlayer item={item} style={style} />
  ) : (
    <img
      src={item.src}
      alt={item.caption || ''}
      loading="lazy"
      style={{
        width: '100%',
        display: 'block',
        borderRadius: MEDIA_RADIUS,
        ...style,
      }}
    />
  );

const rise = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: EASE },
};

// Figures may break out of the text column: `wide` media runs up to 1120px.
const Figure = ({ block }) => (
  <motion.figure {...rise} className={`bl-figure${block.wide ? ' is-wide' : ''}`}>
    <div className="bl-media">
      <MediaEl item={block} style={{ borderRadius: 0 }} />
    </div>
    {block.caption && <figcaption className="bl-caption">{block.caption}</figcaption>}
  </motion.figure>
);

const Duo = ({ items }) => (
  <motion.div {...rise} className="bl-figure is-wide bl-duo">
    {items.map((it, i) => (
      <div key={i} className="bl-media">
        <MediaEl item={it} style={{ borderRadius: 0 }} />
      </div>
    ))}
  </motion.div>
);

// ── Syntax-highlighted code block with copy button ──
const CODE_THEME = {
  keyword: '#c678dd',
  string: '#98c379',
  number: '#d19a66',
  comment: '#6b7280',
  func: '#61afef',
  builtin: '#e5c07b',
  punct: '#abb2bf',
  base: '#e9e5dc',
};

const KEYWORDS = {
  javascript: /\b(const|let|var|function|return|if|else|for|while|of|in|new|class|import|from|export|default|continue|break|await|async|=>)\b/,
  python: /\b(import|from|as|def|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|class|lambda|with|print)\b/,
};

const BUILTINS = /\b(Math|Map|Set|Infinity|performance|requestAnimationFrame|console|pd|nx|float|DataFrame|Graph)\b/;

function highlight(code, lang = 'javascript') {
  const kw = KEYWORDS[(lang || '').toLowerCase()] || KEYWORDS.javascript;

  const master = new RegExp(
    [
      (lang || '').toLowerCase() === 'python'
        ? '(#[^\\n]*)'
        : '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)',
      '(`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')',
      '(\\b\\d+(?:\\.\\d+)?\\b)',
      '([A-Za-z_$][\\w$]*)(?=\\s*\\()',
      '([A-Za-z_$][\\w$]*)',
      '([{}()\\[\\].,;:+\\-*/=<>!&|^%]+)',
    ].join('|'),
    'g'
  );

  const out = [];
  let last = 0;
  let m;
  let key = 0;

  while ((m = master.exec(code)) !== null) {
    if (m.index > last) {
      out.push(<span key={key++}>{code.slice(last, m.index)}</span>);
    }

    const [full, comment, string, number, fn, ident, punct] = m;
    let color = CODE_THEME.base;

    if (comment) color = CODE_THEME.comment;
    else if (string) color = CODE_THEME.string;
    else if (number) color = CODE_THEME.number;
    else if (fn) color = kw.test(fn)
      ? CODE_THEME.keyword
      : BUILTINS.test(fn)
        ? CODE_THEME.builtin
        : CODE_THEME.func;
    else if (ident) color = kw.test(ident)
      ? CODE_THEME.keyword
      : BUILTINS.test(ident)
        ? CODE_THEME.builtin
        : CODE_THEME.base;
    else if (punct) color = CODE_THEME.punct;

    out.push(
      <span key={key++} style={{ color }}>
        {full}
      </span>
    );

    last = m.index + full.length;
  }

  if (last < code.length) {
    out.push(<span key={key++}>{code.slice(last)}</span>);
  }

  return out;
}

const CodeBlock = ({ block }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(block.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <motion.div {...rise} className="bl-code">
      <div className="bl-code-bar">
        <span className="bl-mono">{block.filename || block.lang || 'code'}</span>
        <button type="button" onClick={copy} className="bl-code-copy" aria-live="polite">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="bl-mono">
        <code>{highlight(block.code, block.lang)}</code>
      </pre>
    </motion.div>
  );
};

const WIDGETS = {
  neural: NeuralPlayground,
  textgen: TextGenerator,
  latentart: LatentArt,
  grapher: FunctionGrapher,
  easing: EasingPlayground,
  jakarta: JakartaGraph,
  messistats: MessiStats,
  wc2026: WorldCup2026Arc,
  quietEye: QuietEyeDemo,
  messishotmap: MessiShotHeatmap,
};

// The first block of a post, when it is a paragraph, is set larger as the lede.
const PostBody = ({ blocks }) =>
  blocks.map((b, i) => {
    switch (b.type) {
      case 'heading':
        return <h2 key={i} className="bl-h2">{b.text}</h2>;

      case 'quote':
        return (
          <blockquote key={i} className="bl-quote">
            <p>{b.text}</p>
            {b.cite && <cite>{b.cite}</cite>}
          </blockquote>
        );

      case 'image':
      case 'video':
        return <Figure key={i} block={b} />;

      case 'duo':
        return <Duo key={i} items={b.items} />;

      case 'code':
        return <CodeBlock key={i} block={b} />;

      case 'interactive': {
        const Widget = WIDGETS[b.widget];
        // data-ui: a working interface, which keeps its own labels and borders.
        return Widget ? (
          <div key={i} className="bl-widget" data-ui>
            <Widget />
          </div>
        ) : null;
      }

      case 'paragraph':
      default:
        return (
          <p key={i} className={i === 0 ? 'bl-p bl-lede' : 'bl-p'}>
            {b.text}
          </p>
        );
    }
  });

const Blog = ({ onClose, initialPost = null }) => {
  const [openPost, setOpenPost] = useState(initialPost);

  useDocumentMeta(
    openPost ? `${openPost.title}, James William Hanzell` : 'Blog, James William Hanzell',
    openPost ? openPost.excerpt : undefined
  );

  // Prevents initial blog enter transition from replaying
  // after switching between index/article.
  const [initialTransitionDone, setInitialTransitionDone] = useState(false);

  // Closing whole blog overlay:
  // null → 'cover' → 'reveal'
  const [closePhase, setClosePhase] = useState(null);

  // Switching inside blog:
  // null → 'cover-post' → 'reveal-post'
  // null → 'cover-index' → 'reveal-index'
  const [articlePhase, setArticlePhase] = useState(null);
  const pendingPostRef = useRef(null);

  const transitionActive = Boolean(closePhase || articlePhase);

  // Sync local article state with App.jsx browser back/forward state.
  // When Chrome back changes initialPost, this updates the open article.
  useEffect(() => {
    setOpenPost(initialPost);
    pendingPostRef.current = null;
    setArticlePhase(null);
  }, [initialPost]);

  const beginClose = useCallback(() => {
    if (transitionActive) return;
    setClosePhase('cover');
  }, [transitionActive]);

  const openPostWithPixels = (post) => {
    if (transitionActive) return;

    pendingPostRef.current = post;

    // Add article to browser history:
    // blog index → blog post
    window.history.pushState(
      { view: 'blog-post', postId: post.id },
      '',
      `#blog/${encodeURIComponent(post.id)}`
    );

    setArticlePhase('cover-post');
  };

  const backToIndexWithPixels = useCallback(() => {
    if (transitionActive) return;

    // Move current URL/state back to the blog index.
    // This keeps the browser URL in sync when using the custom "Index" button.
    window.history.replaceState(
      { view: 'blog-index' },
      '',
      '#blog'
    );

    setArticlePhase('cover-index');
  }, [transitionActive]);

  const handleArticleCovered = () => {
    if (articlePhase === 'cover-post') {
      setOpenPost(pendingPostRef.current);
      setArticlePhase('reveal-post');
      return;
    }

    if (articlePhase === 'cover-index') {
      setOpenPost(null);
      setArticlePhase('reveal-index');
    }
  };

  const handleArticleRevealDone = () => {
    pendingPostRef.current = null;
    setArticlePhase(null);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (document.fullscreenElement) return;

      if (openPost) {
        backToIndexWithPixels();
      } else {
        beginClose();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPost, backToIndexWithPixels, beginClose]);

  const revealing = closePhase === 'reveal';

  // Reading progress, shown in the bar as the minutes left in the post.
  const readerRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const tickRef = useRef(0);

  const onReaderScroll = () => {
    if (tickRef.current) return;
    tickRef.current = requestAnimationFrame(() => {
      tickRef.current = 0;
      const el = readerRef.current;
      if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
    });
  };

  // A new post (from "Read next") starts at its top.
  useEffect(() => {
    if (readerRef.current) readerRef.current.scrollTop = 0;
    setProgress(0);
  }, [openPost?.id]);

  useEffect(() => () => cancelAnimationFrame(tickRef.current), []);

  const minutes = minutesOf(openPost);
  const left = Math.ceil(minutes * (1 - progress));
  const timeLabel = !openPost || !minutes
    ? ''
    : progress < 0.02
      ? `${minutes} min read`
      : progress < 0.97 && left > 0
        ? `${left} min left`
        : 'Finished';

  const postIndex = openPost ? POSTS.findIndex((p) => p.id === openPost.id) : -1;
  const nextPost = postIndex >= 0 ? POSTS[(postIndex + 1) % POSTS.length] : null;

  const [featured, ...rest] = POSTS;
  const playable = POSTS.filter((p) =>
    p.hero?.type === 'interactive' || (p.blocks || []).some((b) => b.type === 'interactive')
  ).length;

  // Real links, so a post can be opened in a new tab; a plain click runs the transition.
  const postLink = (post) => ({
    href: `#blog/${encodeURIComponent(post.id)}`,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      openPostWithPixels(post);
    },
  });

  return (
    <motion.div
      data-lenis-prevent
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: [0.76, 0, 0.24, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        background: revealing ? 'transparent' : PAPER,
        color: INK,
        fontFamily: "'DM Sans', sans-serif",
        overflowY: 'scroll',
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
      }}
    >
     <MotionConfig reducedMotion="user">
      <style>{`
        .bl-mono { font-family: 'DM Mono', monospace; } /* taste-skill-ignore: code blocks and the widgets' readouts only */
        .bl-root {
          --bl-gutter: clamp(20px, 5vw, 64px);
          --bl-ink: ${INK};
          --bl-ink-rgb: 23, 22, 15;
          --bl-paper: ${PAPER};
          --bl-soft: #ebe8e1;
        }

        /* Bar: plain, on the page colour, nothing floating. */
        .bl-bar { position: sticky; top: 0; z-index: 10; background: var(--bl-paper); }
        .bl-bar-in {
          height: 64px;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 0 var(--bl-gutter);
        }
        .bl-link {
          background: none; border: 0; padding: 10px 0; margin: 0;
          font: 400 15px/1.2 'DM Sans', sans-serif;
          color: rgba(var(--bl-ink-rgb), 0.72);
          cursor: pointer; text-decoration: none;
          transition: color 0.2s ease;
        }
        .bl-link:hover { color: var(--bl-ink); text-decoration: underline; text-underline-offset: 4px; }
        .bl-time {
          font-size: 15px; color: rgba(var(--bl-ink-rgb), 0.55);
          font-variant-numeric: tabular-nums; white-space: nowrap;
        }
        .bl-root a:focus-visible, .bl-root button:focus-visible {
          outline: 2px solid var(--bl-ink); outline-offset: 4px; border-radius: 4px;
        }

        /* Index */
        .bl-index { padding: clamp(48px, 9vh, 112px) var(--bl-gutter) clamp(96px, 16vh, 180px); }
        .bl-index-title {
          margin: 0; font-weight: 300;
          font-size: clamp(48px, 6.4vw, 96px); line-height: 1; letter-spacing: -0.025em;
          color: var(--bl-ink);
        }
        .bl-index-sub {
          margin: 20px 0 0; max-width: 48ch;
          font-size: 19px; line-height: 1.5; color: rgba(var(--bl-ink-rgb), 0.7);
        }
        .bl-post { display: grid; color: inherit; text-decoration: none; cursor: pointer; }
        .bl-thumb {
          position: relative; overflow: hidden; border-radius: ${MEDIA_RADIUS}px;
          aspect-ratio: 16 / 10; background: var(--bl-soft);
        }
        .bl-thumb img, .bl-thumb video {
          width: 100%; height: 100%; object-fit: cover; display: block;
          transition: transform 0.6s cubic-bezier(0.16,1,0.3,1);
        }
        .bl-post:hover .bl-thumb img, .bl-post:hover .bl-thumb video { transform: scale(1.04); }
        .bl-post-meta { margin: 12px 0 0; font-size: 15px; color: rgba(var(--bl-ink-rgb), 0.55); }
        .bl-post-title {
          margin: 0; font-weight: 400; letter-spacing: -0.015em; line-height: 1.15;
          color: var(--bl-ink); text-wrap: balance;
          text-decoration: underline; text-decoration-color: transparent;
          text-underline-offset: 6px; text-decoration-thickness: 1px;
          transition: text-decoration-color 0.25s ease;
        }
        .bl-post:hover .bl-post-title { text-decoration-color: currentColor; }
        .bl-post-excerpt {
          margin: 14px 0 0; max-width: 60ch;
          font-size: 17px; line-height: 1.6; color: rgba(var(--bl-ink-rgb), 0.72);
        }

        .bl-feature {
          margin-top: clamp(48px, 8vh, 88px);
          grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
          gap: clamp(24px, 4vw, 64px); align-items: end;
        }
        .bl-feature .bl-post-title { font-size: clamp(30px, 3.2vw, 46px); }
        .bl-list {
          display: flex; flex-direction: column; gap: clamp(44px, 7vh, 72px);
          margin-top: clamp(72px, 11vh, 128px);
        }
        .bl-row {
          grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
          gap: clamp(20px, 3.4vw, 56px); align-items: center;
        }
        .bl-row .bl-post-title { font-size: clamp(24px, 2.2vw, 32px); }

        /* Reader */
        .bl-article {
          max-width: 760px; margin: 0 auto; box-sizing: content-box;
          padding: clamp(40px, 7vh, 88px) var(--bl-gutter) 0;
        }
        .bl-hero-media {
          width: 100%; height: clamp(280px, 56vh, 620px);
          overflow: hidden; background: #0d0c0a;
        }
        .bl-hero-wide { padding: clamp(24px, 4vw, 48px) var(--bl-gutter) 0; }
        .bl-hero-wide > div { max-width: 1280px; margin: 0 auto; }
        .bl-title {
          margin: 0; font-weight: 300;
          font-size: clamp(34px, 4.2vw, 58px); line-height: 1.05; letter-spacing: -0.025em;
          color: var(--bl-ink); text-wrap: balance;
        }
        .bl-meta { margin: 18px 0 0; font-size: 16px; color: rgba(var(--bl-ink-rgb), 0.6); }
        .bl-read { margin-top: clamp(40px, 6vh, 64px); }

        /* About 68 characters a line on desktop. */
        .bl-p {
          max-width: 35em; margin: 0 0 1.2em;
          font-size: clamp(18px, 0.4vw + 14px, 20px); line-height: 1.68; font-weight: 400;
          color: rgba(var(--bl-ink-rgb), 0.88);
        }
        .bl-lede {
          font-size: clamp(21px, 0.6vw + 15px, 24px); line-height: 1.5;
          color: var(--bl-ink); margin-bottom: 1.1em; max-width: 30em;
        }
        .bl-h2 {
          max-width: 30ch; margin: 2em 0 0.6em;
          font-weight: 400; font-size: clamp(26px, 2.4vw, 34px);
          line-height: 1.18; letter-spacing: -0.015em;
          color: var(--bl-ink); text-wrap: balance;
        }
        .bl-quote { margin: 2.2em 0; padding: 0; }
        .bl-quote p {
          margin: 0; max-width: 28ch;
          font-weight: 300; font-size: clamp(26px, 2.6vw, 36px); line-height: 1.25; letter-spacing: -0.015em;
          color: var(--bl-ink);
        }
        .bl-quote cite { display: block; margin-top: 16px; font-style: normal; font-size: 16px; color: rgba(var(--bl-ink-rgb), 0.6); }

        .bl-figure { margin: clamp(40px, 7vh, 72px) 0; }
        .bl-figure.is-wide {
          width: min(1120px, calc(100vw - 2 * var(--bl-gutter)));
          margin-left: calc(50% - min(560px, 50vw - var(--bl-gutter)));
        }
        .bl-media { border-radius: ${MEDIA_RADIUS}px; overflow: hidden; background: var(--bl-soft); }
        .bl-caption { margin-top: 12px; font-size: 15px; line-height: 1.5; color: rgba(var(--bl-ink-rgb), 0.6); }
        .bl-duo { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

        .bl-widget { margin: clamp(40px, 7vh, 72px) 0; }

        .bl-code { margin: clamp(36px, 6vh, 60px) 0; border-radius: ${MEDIA_RADIUS}px; overflow: hidden; background: #0f1115; }
        .bl-code-bar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 16px; background: #181a1f; color: rgba(233,229,220,0.7); font-size: 13px;
        }
        .bl-code-copy {
          background: rgba(255,255,255,0.08); border: 0; border-radius: 6px; padding: 6px 12px;
          font: 400 13px 'DM Sans', sans-serif; color: rgba(233,229,220,0.85); cursor: pointer;
          transition: background 0.2s ease;
        }
        .bl-code-copy:hover { background: rgba(255,255,255,0.16); }
        .bl-code pre {
          margin: 0; padding: 18px 20px; font-size: 14px; line-height: 1.7;
          overflow-x: auto; color: ${CODE_THEME.base};
        }

        /* Read next: a tone step closes the article, no rule. */
        .bl-next { margin-top: clamp(72px, 12vh, 128px); background: var(--bl-soft); }
        .bl-next-in {
          max-width: 1120px; margin: 0 auto;
          padding: clamp(56px, 9vh, 96px) var(--bl-gutter) clamp(72px, 12vh, 120px);
        }
        .bl-next-head { margin: 0 0 clamp(24px, 4vh, 40px); font-weight: 300; font-size: clamp(28px, 2.8vw, 40px); letter-spacing: -0.02em; color: var(--bl-ink); }
        .bl-next .bl-feature { margin-top: 0; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; }
        .bl-next .bl-post-title { font-size: clamp(26px, 2.4vw, 34px); }
        .bl-next .bl-thumb { background: var(--bl-paper); }
        .bl-next-back { margin-top: clamp(32px, 6vh, 56px); }

        @media (max-width: 760px) {
          .bl-feature, .bl-row { grid-template-columns: minmax(0, 1fr); gap: 18px; align-items: start; }
          .bl-thumb { aspect-ratio: 16 / 9; }
          .bl-duo { grid-template-columns: 1fr; }
          .bl-index-sub { font-size: 17px; }
        }
      `}</style>

      {/* Blog content hidden only during final reveal to main page */}
      <div className="bl-root" style={{ visibility: revealing ? 'hidden' : 'visible' }}>
        <div className="bl-bar">
          <div className="bl-bar-in">
            <button type="button" onClick={beginClose} className="bl-link">← James Hanzell</button>
            <button type="button" onClick={beginClose} className="bl-link">Close</button>
          </div>
        </div>

        <main className="bl-index">
          <motion.h1
            className="bl-index-title"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          >
            Blog Collection.
          </motion.h1>
          <motion.p
            className="bl-index-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease: EASE }}
          >
            Notes on process, craft and thought. {POSTS.length} posts, {playable} with something you can play with.
          </motion.p>

          {featured && (
            <motion.a
              {...postLink(featured)}
              className="bl-post bl-feature"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.26, ease: EASE }}
            >
              <div className="bl-thumb"><Thumb post={featured} /></div>
              <div>
                <h2 className="bl-post-title">{featured.title}</h2>
                <p className="bl-post-excerpt">{featured.excerpt}</p>
                <p className="bl-post-meta">{metaOf(featured)}</p>
              </div>
            </motion.a>
          )}

          <div className="bl-list">
            {rest.map((p) => (
              <motion.a key={p.id} {...postLink(p)} className="bl-post bl-row" {...rise}>
                <div className="bl-thumb"><Thumb post={p} /></div>
                <div>
                  <h2 className="bl-post-title">{p.title}</h2>
                  <p className="bl-post-excerpt">{p.excerpt}</p>
                  <p className="bl-post-meta">{metaOf(p)}</p>
                </div>
              </motion.a>
            ))}
          </div>
        </main>

        {/* Article reader */}
        <AnimatePresence>
          {openPost && (
            <motion.div
              key="reader"
              ref={readerRef}
              onScroll={onReaderScroll}
              data-lenis-prevent
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 20,
                background: PAPER,
                overflowY: 'scroll',
                overscrollBehavior: 'contain',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              <div className="bl-bar">
                <div className="bl-bar-in">
                  <button type="button" onClick={backToIndexWithPixels} className="bl-link">← All posts</button>
                  <span className="bl-time">{timeLabel}</span>
                </div>
              </div>

              {openPost.hero && (
                openPost.hero.type === 'interactive' ? (
                  <div className="bl-hero-wide">
                    <div><PostBody blocks={[openPost.hero]} /></div>
                  </div>
                ) : (
                  <motion.div
                    className="bl-hero-media"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, ease: EASE }}
                  >
                    <MediaEl item={openPost.hero} style={{ height: '100%', objectFit: 'cover', borderRadius: 0 }} />
                  </motion.div>
                )
              )}

              <article className="bl-article">
                <header>
                  <motion.h1
                    className="bl-title"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE }}
                  >
                    {openPost.title}
                  </motion.h1>
                  <p className="bl-meta">{metaOf(openPost)}</p>
                </header>

                <div className="bl-read">
                  <PostBody blocks={openPost.blocks || []} />
                </div>
              </article>

              {nextPost && nextPost.id !== openPost.id && (
                <section className="bl-next" aria-labelledby="bl-next-head">
                  <div className="bl-next-in">
                    <h2 id="bl-next-head" className="bl-next-head">Read next</h2>
                    <a {...postLink(nextPost)} className="bl-post bl-feature">
                      <div className="bl-thumb"><Thumb post={nextPost} /></div>
                      <div>
                        <h3 className="bl-post-title">{nextPost.title}</h3>
                        <p className="bl-post-excerpt">{nextPost.excerpt}</p>
                        <p className="bl-post-meta">{metaOf(nextPost)}</p>
                      </div>
                    </a>
                    <div className="bl-next-back">
                      <button type="button" onClick={backToIndexWithPixels} className="bl-link">← All posts</button>
                    </div>
                  </div>
                </section>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Pixel transitions ── */}

      {/* Initial blog overlay reveal — runs ONCE only */}
      {!initialTransitionDone && !closePhase && !articlePhase && (
        <PixelTransition
          cover={INK}
          pixel={30}
          duration={0.3}
          phase="enter"
          zIndex={9500}
          onDone={() => setInitialTransitionDone(true)}
        />
      )}

      {/* Blog index → article OR article → index */}
      {(articlePhase === 'cover-post' || articlePhase === 'cover-index') && (
        <PixelTransition
          cover={INK}
          pixel={30}
          duration={0.3}
          phase="cover"
          zIndex={9600}
          onDone={handleArticleCovered}
        />
      )}

      {(articlePhase === 'reveal-post' || articlePhase === 'reveal-index') && (
        <PixelTransition
          cover={INK}
          pixel={30}
          duration={0.3}
          phase="reveal"
          zIndex={9600}
          onDone={handleArticleRevealDone}
        />
      )}

      {/* Close whole blog overlay → reveal main page */}
      {closePhase === 'cover' && (
        <PixelTransition
          cover={INK}
          pixel={30}
          duration={0.3}
          phase="cover"
          zIndex={9700}
          onDone={() => setClosePhase('reveal')}
        />
      )}

      {closePhase === 'reveal' && (
        <PixelTransition
          cover={INK}
          pixel={30}
          duration={0.3}
          phase="reveal"
          zIndex={9700}
          onDone={() => onClose?.()}
        />
      )}
     </MotionConfig>
    </motion.div>
  );
};

export default Blog;