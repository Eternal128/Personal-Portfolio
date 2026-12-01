import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { POSTS } from '../constants/posts';

const PREVIEW_COUNT = 5;
const EASE = [0.16, 1, 0.3, 1];

// The category sits in the meta line under each title, never above it.
const metaOf = (post) =>
  [post.kicker, // taste-skill-ignore: not an eyebrow
   post.date, post.readingTime && `${post.readingTime} read`].filter(Boolean).join(' · ');

const Thumb = ({ post }) =>
  post.thumbnail ? (
    <img src={post.thumbnail} alt="" loading="lazy" />
  ) : post.hero?.type === 'video' ? (
    <video src={post.hero.src} autoPlay muted loop playsInline />
  ) : null;

// One post large, the next four as a list beside it. Each entry is a real link
// to the post's URL; a plain click opens it in the blog overlay.
const BlogSection = ({ onOpenBlog, onOpenPost }) => {
  const reduce = useReducedMotion();
  const [featured, ...rest] = POSTS.slice(0, PREVIEW_COUNT);

  const linkTo = (post) => ({
    href: `#blog/${encodeURIComponent(post.id)}`,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      onOpenPost(post);
    },
  });

  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <section
      id="blog"
      style={{
        fontFamily: "'DM Sans', sans-serif",
        padding: '120px 0 100px',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <style>{`
        .bs-wrap { width: 100%; padding: 0 clamp(20px, 6vw, 120px); }
        .bs-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
        .bs-title {
          margin: 0; font-size: clamp(38px, 5vw, 64px); font-weight: 300;
          color: var(--fg); letter-spacing: -0.02em; line-height: 1;
        }
        .bs-all {
          background: none; border: 0; padding: 8px 0;
          font: 400 15px 'DM Sans', sans-serif; letter-spacing: 0.02em;
          color: var(--fg); cursor: none; white-space: nowrap;
        }
        .bs-all:hover { text-decoration: underline; text-underline-offset: 4px; }

        .bs-grid {
          display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
          gap: clamp(32px, 5vw, 88px); margin-top: clamp(40px, 6vh, 64px); align-items: start;
        }
        .bs-post { display: grid; color: inherit; text-decoration: none; cursor: none; }
        .bs-thumb {
          overflow: hidden; border-radius: 8px; aspect-ratio: 16 / 10;
          background: rgba(var(--fg-rgb), 0.06);
        }
        .bs-thumb img, .bs-thumb video {
          width: 100%; height: 100%; object-fit: cover; display: block;
          transition: transform 0.6s cubic-bezier(0.16,1,0.3,1);
        }
        .bs-post:hover .bs-thumb img, .bs-post:hover .bs-thumb video { transform: scale(1.04); }
        .bs-meta { margin: 8px 0 0; font-size: 14px; color: rgba(var(--fg-rgb), 0.55); }
        .bs-post-title {
          margin: 0; font-weight: 400; line-height: 1.18; letter-spacing: -0.01em;
          color: var(--fg); text-wrap: balance;
          text-decoration: underline; text-decoration-color: transparent;
          text-underline-offset: 5px; text-decoration-thickness: 1px;
          transition: text-decoration-color 0.25s ease;
        }
        .bs-post:hover .bs-post-title { text-decoration-color: currentColor; }
        .bs-excerpt { margin: 12px 0 0; max-width: 56ch; font-size: 17px; line-height: 1.6; color: rgba(var(--fg-rgb), 0.72); }

        .bs-feature { gap: 24px; }
        .bs-feature .bs-post-title { font-size: clamp(26px, 2.4vw, 36px); }

        .bs-list { display: flex; flex-direction: column; gap: clamp(24px, 3.6vh, 36px); }
        .bs-row { grid-template-columns: 132px minmax(0, 1fr); gap: 20px; align-items: center; }
        .bs-row .bs-post-title { font-size: 19px; }

        .bs-post:focus-visible, .bs-all:focus-visible { outline: 2px solid var(--fg); outline-offset: 4px; border-radius: 4px; }

        @media (max-width: 900px) {
          .bs-grid { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 480px) {
          .bs-row { grid-template-columns: 96px minmax(0, 1fr); gap: 16px; }
          .bs-row .bs-post-title { font-size: 17px; }
        }
      `}</style>

      <div className="bs-wrap">
        <div className="bs-head">
          <motion.h2 className="bs-title" {...rise()}>Thoughts &amp; process.</motion.h2>
          <button type="button" className="bs-all" onClick={onOpenBlog}>
            See all {POSTS.length} posts →
          </button>
        </div>

        <div className="bs-grid">
          {featured && (
            <motion.a {...linkTo(featured)} className="bs-post bs-feature" {...rise(0.05)}>
              <div className="bs-thumb"><Thumb post={featured} /></div>
              <div>
                <h3 className="bs-post-title">{featured.title}</h3>
                <p className="bs-excerpt">{featured.excerpt}</p>
                <p className="bs-meta">{metaOf(featured)}</p>
              </div>
            </motion.a>
          )}

          <div className="bs-list">
            {rest.map((p, i) => (
              <motion.a key={p.id} {...linkTo(p)} className="bs-post bs-row" {...rise(0.1 + i * 0.07)}>
                <div className="bs-thumb"><Thumb post={p} /></div>
                <div>
                  <h3 className="bs-post-title">{p.title}</h3>
                  <p className="bs-meta">{metaOf(p)}</p>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
