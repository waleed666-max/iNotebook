import React, { useState } from "react";
import { createPortal } from "react-dom";
import { isNativeApp } from "../utils/nativeNotifications";
import { APP_VERSION } from "../utils/appVersion";

const APK_DOWNLOAD_URL = "https://github.com/waleed666-max/iNotebook/releases/download/latest/iNotebook.apk";

const TECH_STACK = [
  { name: "React", icon: "fab fa-react", color: "#38bdf8" },
  { name: "Node.js", icon: "fab fa-node-js", color: "#22c55e" },
  { name: "Express", icon: "fas fa-server", color: "#f59e0b" },
  { name: "MongoDB", icon: "fas fa-database", color: "#10b981" },
  { name: "Capacitor", icon: "fas fa-mobile-alt", color: "#6366f1" },
  { name: "Offline PWA", icon: "fas fa-wifi", color: "#ec4899" },
  { name: "JWT Auth", icon: "fas fa-key", color: "#a855f7" },
  { name: "Bootstrap", icon: "fab fa-bootstrap", color: "#8b5cf6" },
];

const KEY_FEATURES = [
  "Offline-first notes with auto cloud sync",
  "Scheduled alarms with custom ringtones",
  "Color cards, pinning, search & tag filters",
  "Editorial Light & Dark theme modes",
  "Android native app & iOS Safari PWA",
];

const About = () => {
  const [showIosModal, setShowIosModal] = useState(false);

  return (
    <div className="container about-page-container page-fade-in">
      {/* Hero Section */}
      <div className="about-hero text-center mb-5 position-relative">
        <div className="hero-rgb-glow" aria-hidden="true"></div>
        <div className="eyebrow-label mb-2">Personal Cloud &amp; Offline Notebook</div>
        <h1 className="display-5 font-serif fw-bold mb-3" style={{ color: "var(--text-primary)" }}>
          About <span className="rgb-text-flow">iNotebook</span>
        </h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: "600px" }}>
          Your personal cloud &amp; offline notebook for organizing thoughts, tasks, and smart reminders — anywhere.
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="row g-4">
        {/* Card 1 - What is iNotebook */}
        <div className="col-md-6 note-stagger-enter" style={{ animationDelay: "40ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner p-4 h-100">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{
                  background: "linear-gradient(135deg, rgb(79, 70, 229), rgb(147, 51, 234))",
                  borderRadius: "12px",
                  padding: "11px 13px",
                  color: "white"
                }}>
                  <i className="fas fa-book" style={{ fontSize: "20px" }}></i>
                </div>
                <h5 className="font-serif mb-0 fw-bold">What is iNotebook?</h5>
              </div>
              <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>
                <strong style={{ color: "var(--text-primary)" }}>iNotebook</strong> is a modern, offline-ready note-taking application built with the MERN stack and Capacitor.
                Capture ideas, set custom alarm reminders, and access your notes securely across web and mobile.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2 - Key Features */}
        <div className="col-md-6 note-stagger-enter" style={{ animationDelay: "90ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner p-4 h-100">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{
                  background: "linear-gradient(135deg, rgb(236, 72, 153), rgb(244, 63, 94))",
                  borderRadius: "12px",
                  padding: "11px 12px",
                  color: "white"
                }}>
                  <i className="fas fa-star" style={{ fontSize: "20px" }}></i>
                </div>
                <h5 className="font-serif mb-0 fw-bold">Key Features</h5>
              </div>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                {KEY_FEATURES.map((feat) => (
                  <li key={feat} className="feature-row-item d-flex align-items-center gap-2 text-muted small">
                    <span className="feature-check-badge flex-shrink-0">
                      <i className="fas fa-check"></i>
                    </span>
                    <span style={{ color: "var(--text-primary)", opacity: 0.85 }}>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Card 3 - Why Choose iNotebook */}
        <div className="col-md-6 note-stagger-enter" style={{ animationDelay: "140ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner p-4 h-100">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{
                  background: "linear-gradient(135deg, rgb(14, 165, 233), rgb(59, 130, 246))",
                  borderRadius: "12px",
                  padding: "11px 14px",
                  color: "white"
                }}>
                  <i className="fas fa-lightbulb" style={{ fontSize: "20px" }}></i>
                </div>
                <h5 className="font-serif mb-0 fw-bold">Why Choose iNotebook?</h5>
              </div>
              <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>
                Designed for students, developers, and everyday thinkers who want speed without clutter.
                Even without internet, your notes stay available on your device and sync seamlessly when you reconnect.
              </p>
            </div>
          </div>
        </div>

        {/* Card 4 - Tech Stack */}
        <div className="col-md-6 note-stagger-enter" style={{ animationDelay: "190ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner p-4 h-100">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{
                  background: "linear-gradient(135deg, rgb(16, 185, 129), rgb(14, 165, 233))",
                  borderRadius: "12px",
                  padding: "11px 11px",
                  color: "white"
                }}>
                  <i className="fas fa-code" style={{ fontSize: "20px" }}></i>
                </div>
                <h5 className="font-serif mb-0 fw-bold">Built With</h5>
              </div>
              <div className="tech-grid">
                {TECH_STACK.map((tech) => (
                  <div key={tech.name} className="tech-glass-pill font-mono">
                    <i className={`${tech.icon} me-2 flex-shrink-0`} style={{ color: tech.color }}></i>
                    <span className="text-truncate">{tech.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="row mt-4 g-3 text-center">
        <div className="col-md-4 note-stagger-enter" style={{ animationDelay: "230ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner stat-card-inner p-4 h-100">
              <div className="stat-mini-icon mx-auto mb-2" style={{ color: "rgb(99, 102, 241)" }}>
                <i className="fas fa-shield-alt"></i>
              </div>
              <h2 className="display-6 fw-bold rgb-stat-1 mb-1">100%</h2>
              <p className="text-muted small mb-0 font-mono">JWT Encrypted</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 note-stagger-enter" style={{ animationDelay: "270ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner stat-card-inner p-4 h-100">
              <div className="stat-mini-icon mx-auto mb-2" style={{ color: "rgb(16, 185, 129)" }}>
                <i className="fas fa-sync-alt"></i>
              </div>
              <h2 className="display-6 fw-bold rgb-stat-2 mb-1">24/7</h2>
              <p className="text-muted small mb-0 font-mono">Offline &amp; Cloud Sync</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 note-stagger-enter" style={{ animationDelay: "310ms" }}>
          <div className="about-rgb-card h-100">
            <div className="about-rgb-card-inner stat-card-inner p-4 h-100">
              <div className="stat-mini-icon mx-auto mb-2" style={{ color: "rgb(236, 72, 153)" }}>
                <i className="fas fa-infinity"></i>
              </div>
              <h2 className="display-6 fw-bold rgb-stat-3 mb-1">Free</h2>
              <p className="text-muted small mb-0 font-mono">Forever</p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="note-stagger-enter" style={{ animationDelay: "350ms" }}>
        <div className="text-center mt-5 p-4 p-md-5 rounded-4 cta-card-editorial shadow-lg">
        <h3 className="text-white font-serif fw-bold mb-2">Ready to Get Started?</h3>
        <p className="text-white opacity-90 mb-4">Organize your thoughts &amp; reminders anywhere!</p>

        {!isNativeApp() && (
          <div className="d-flex flex-column flex-sm-row justify-content-center align-items-center gap-2 mb-3">
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-light rounded-pill px-4 py-2 fw-semibold shadow-sm cta-pill-btn text-nowrap"
              style={{ color: "rgb(79, 70, 229)" }}
            >
              <i className="fab fa-android me-2"></i>Download Android App
            </a>
            <button
              type="button"
              className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold cta-pill-btn text-nowrap"
              onClick={() => setShowIosModal(true)}
            >
              <i className="fab fa-apple me-2"></i>iPhone / iPad Guide
            </button>
          </div>
        )}

        <div className="d-flex justify-content-center mb-3">
          <a
            href="https://waleed-portfolio-taupe.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-dark bg-opacity-25 border-0 rounded-pill px-4 py-2 fw-medium cta-pill-btn text-nowrap text-white"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.22)" }}
          >
            <i className="fas fa-user-tie me-2"></i>Built by 01w666 · Portfolio
            <i className="fas fa-external-link-alt ms-2" style={{ fontSize: "0.75rem" }}></i>
          </a>
        </div>

        <p className="text-white mb-1 opacity-75 font-mono" style={{ fontSize: "0.78rem" }}>
          © 2026 · 01w666 · All Rights Reserved
        </p>
        <p className="text-white mb-0 opacity-75 font-mono" style={{ fontSize: "0.74rem" }}>
          Version {APP_VERSION}
        </p>
        </div>
      </div>

      {/* iOS Install Guide Modal (Portal to document.body so fixed centering works at any scroll position) */}
      {showIosModal && createPortal(
        <div
          className="ios-guide-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iosInstallModalLabel"
          onClick={() => setShowIosModal(false)}
        >
          <div
            className="ios-guide-dialog shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <div className="eyebrow-label mb-1">iPhone &amp; iPad</div>
                <h5 className="font-serif fw-bold mb-0" id="iosInstallModalLabel">
                  Install iNotebook on iOS
                </h5>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setShowIosModal(false)}
              ></button>
            </div>
            <p className="text-muted small mb-3">
              Apple does not allow direct file downloads outside the App Store, so you can install iNotebook directly from Safari:
            </p>
            <ol className="small ps-3 mb-4 d-flex flex-column gap-2">
              <li>
                Open{" "}
                <a
                  href="https://i-noteboook.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fw-bold text-decoration-underline text-primary"
                >
                  i-noteboook.vercel.app
                </a>{" "}
                in <strong>Safari</strong> on your iPhone/iPad.
              </li>
              <li>Tap the <strong>Share</strong> button <i className="fas fa-share-square mx-1 text-primary"></i> at the bottom.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
            </ol>
            <div className="text-end">
              <button
                type="button"
                className="btn btn-rgb-flow rounded-pill px-4 btn-sm"
                onClick={() => setShowIosModal(false)}
              >
                Got it
              </button>
            </div>
          </div>
          <style>{`
            .ios-guide-backdrop {
              position: fixed;
              inset: 0;
              background: rgba(18, 17, 16, 0.68);
              backdrop-filter: blur(4px);
              z-index: 2050;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 16px;
            }
            .ios-guide-dialog {
              width: 100%;
              max-width: 420px;
              border-radius: 20px;
              background-color: var(--bg-surface);
              color: var(--text-primary);
              border: 1px solid var(--border-subtle);
              padding: 24px 22px 20px;
              animation: fadeSlideUp 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
            }
          `}</style>
        </div>,
        document.body
      )}

      <style>{`
        .about-page-container {
          margin-top: 24px;
          margin-bottom: 36px;
        }
        @media (max-width: 480px) {
          .about-page-container {
            margin-top: 12px;
            padding-left: 14px;
            padding-right: 14px;
          }
        }
        .about-hero {
          z-index: 1;
        }
        .hero-rgb-glow {
          position: absolute;
          top: -30px;
          left: 50%;
          transform: translateX(-50%);
          width: 340px;
          height: 140px;
          background: radial-gradient(circle, rgba(147, 51, 234, 0.22), rgba(14, 165, 233, 0.12), transparent 70%);
          filter: blur(28px);
          pointer-events: none;
          z-index: -1;
        }
        .rgb-text-flow {
          background: linear-gradient(
            125deg,
            rgb(99, 102, 241),
            rgb(236, 72, 153),
            rgb(14, 165, 233),
            rgb(16, 185, 129)
          );
          background-size: 300% 300%;
          -webkit-background-clip: text;
          WebkitTextFillColor: transparent;
          background-clip: text;
          color: transparent;
          animation: rgbGradientFlow 10s ease infinite;
        }
        .about-rgb-card {
          position: relative;
          border-radius: 18px;
          padding: 1.5px;
          background: var(--border-subtle);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
        }
        .about-rgb-card:hover {
          transform: translateY(-4px);
          background: linear-gradient(
            125deg,
            rgb(79, 70, 229),
            rgb(147, 51, 234),
            rgb(236, 72, 153),
            rgb(14, 165, 233),
            rgb(16, 185, 129)
          );
          background-size: 300% 300%;
          animation: rgbGradientFlow 8s ease infinite;
          box-shadow: 0 14px 32px rgba(79, 70, 229, 0.14);
        }
        [data-bs-theme="dark"] .about-rgb-card:hover {
          box-shadow: 0 14px 32px rgba(147, 51, 234, 0.22);
        }
        .about-rgb-card-inner {
          background-color: var(--bg-surface);
          border-radius: 16.5px;
        }
        .icon-box {
          transition: transform 0.3s ease;
        }
        .about-rgb-card:hover .icon-box {
          transform: rotate(6deg) scale(1.08);
        }
        .feature-row-item {
          padding: 6px 10px;
          border-radius: 10px;
          background-color: var(--bg-pill);
          line-height: 1.35;
        }
        .feature-check-badge {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: rgba(16, 185, 129, 0.16);
          color: #10b981;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.65rem;
        }
        .tech-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        .tech-glass-pill {
          display: flex;
          align-items: center;
          padding: 9px 12px;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 500;
          background-color: var(--bg-pill);
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .tech-glass-pill:hover {
          transform: translateY(-2px);
          border-color: rgba(147, 51, 234, 0.5);
        }
        .stat-mini-icon {
          font-size: 1.25rem;
        }
        .rgb-stat-1 {
          background: linear-gradient(135deg, rgb(79, 70, 229), rgb(14, 165, 233));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .rgb-stat-2 {
          background: linear-gradient(135deg, rgb(16, 185, 129), rgb(14, 165, 233));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .rgb-stat-3 {
          background: linear-gradient(135deg, rgb(236, 72, 153), rgb(147, 51, 234));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .cta-card-editorial {
          background: linear-gradient(
            125deg,
            rgb(79, 70, 229),
            rgb(147, 51, 234),
            rgb(236, 72, 153),
            rgb(14, 165, 233),
            rgb(16, 185, 129)
          );
          background-size: 320% 320%;
          animation: rgbGradientFlow 14s ease infinite;
        }
        @keyframes rgbGradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .cta-pill-btn {
          font-size: 0.9rem;
        }
        .ios-guide-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(18, 17, 16, 0.68);
          backdrop-filter: blur(4px);
          z-index: 2050;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .ios-guide-dialog {
          width: 100%;
          max-width: 420px;
          border-radius: 20px;
          background-color: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          padding: 24px 22px 20px;
          animation: fadeSlideUp 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (max-width: 575px) {
          .cta-pill-btn {
            width: 100%;
            max-width: 260px;
          }
        }
      `}</style>
    </div>
  );
};

export default About;
