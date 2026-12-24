import React from "react";
import { isNativeApp } from "../utils/nativeNotifications";
import { APP_VERSION } from "../utils/appVersion";

const APK_DOWNLOAD_URL = "https://github.com/waleed666-max/iNotebook/releases/download/latest/iNotebook.apk";

const About = () => {
  return (
    <div className="container about-page-container">

      {/* Hero Section */}
      <div className="text-center mb-5">
        <div className="eyebrow-label mb-2">Personal Cloud Notebook</div>
        <h1 className="display-5 font-serif fw-bold mb-3" style={{ color: "var(--text-primary)" }}>
          About iNotebook
        </h1>
        <p className="lead text-muted">
          Your personal cloud-based notebook for organizing thoughts and ideas
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="row g-4">
        
        {/* Card 1 - What is iNotebook */}
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-lg hover-card" style={{ borderLeft: "4px solid #667eea" }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{ 
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: "12px",
                  padding: "12px",
                  color: "white"
                }}>
                  <i className="fas fa-book" style={{ fontSize: "24px" }}></i>
                </div>
                <h5 className="card-title mb-0 fw-bold">What is iNotebook?</h5>
              </div>
              <p className="card-text text-muted">
                <strong>iNotebook</strong> is a modern, cloud-based note-taking application built with the MERN stack. 
                Organize your thoughts, ideas, and important information securely - accessible from anywhere, anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2 - Key Features */}
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-lg hover-card" style={{ borderLeft: "4px solid #f093fb" }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{ 
                  background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  borderRadius: "12px",
                  padding: "12px",
                  color: "white"
                }}>
                  <i className="fas fa-star" style={{ fontSize: "24px" }}></i>
                </div>
                <h5 className="card-title mb-0 fw-bold">Key Features</h5>
              </div>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">
                  <i className="fas fa-check-circle text-success me-2"></i>
                  Create and save unlimited notes
                </li>
                <li className="mb-2">
                  <i className="fas fa-check-circle text-success me-2"></i>
                  Edit or delete notes instantly
                </li>
                <li className="mb-2">
                  <i className="fas fa-check-circle text-success me-2"></i>
                  Secure authentication system
                </li>
                <li className="mb-2">
                  <i className="fas fa-check-circle text-success me-2"></i>
                  Clean and intuitive interface
                </li>
                <li className="mb-0">
                  <i className="fas fa-check-circle text-success me-2"></i>
                  Tag-based organization
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Card 3 - Why Use */}
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-lg hover-card" style={{ borderLeft: "4px solid #4facfe" }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{ 
                  background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                  borderRadius: "12px",
                  padding: "12px",
                  color: "white"
                }}>
                  <i className="fas fa-lightbulb" style={{ fontSize: "24px" }}></i>
                </div>
                <h5 className="card-title mb-0 fw-bold">Why Choose iNotebook?</h5>
              </div>
              <p className="card-text text-muted">
                Perfect for students, professionals, and anyone who needs a reliable place to store ideas. 
                Keep everything organized and never lose an important thought again. Access your notes from any device, anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Card 4 - Tech Stack */}
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-lg hover-card" style={{ borderLeft: "4px solid #43e97b" }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <div className="icon-box me-3" style={{ 
                  background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                  borderRadius: "12px",
                  padding: "12px",
                  color: "white"
                }}>
                  <i className="fas fa-code" style={{ fontSize: "24px" }}></i>
                </div>
                <h5 className="card-title mb-0 fw-bold">Built With</h5>
              </div>
            
             
             <div className="d-flex flex-wrap gap-2">
  <span className="badge bg-primary px-3 py-2">
    <i className="fab fa-react me-2"></i>React
  </span>
  <span className="badge bg-success px-3 py-2">
    <i className="fab fa-node-js me-2"></i>Node.js
  </span>
  <span className="badge bg-warning text-dark px-3 py-2">
    <i className="fas fa-server me-2"></i>Express
  </span>
  <span className="badge bg-info px-3 py-2">
    <i className="fas fa-database me-2"></i>MongoDB
  </span>
  <span className="badge bg-secondary px-3 py-2">
    <i className="fab fa-bootstrap me-2"></i>Bootstrap
  </span>
  <span className="badge bg-dark px-3 py-2">
    <i className="fas fa-key me-2"></i>JWT Auth
  </span>
</div>

              
            </div>
          </div>
        </div>

      </div>

      {/* Stats Section */}
      <div className="row mt-5 text-center">
        <div className="col-md-4 mb-3">
          <div className="stat-card p-4">
            <h2 className="display-5 fw-bold text-primary">100%</h2>
            <p className="text-muted mb-0">Secure</p>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="stat-card p-4">
            <h2 className="display-5 fw-bold text-success">24/7</h2>
            <p className="text-muted mb-0">Access</p>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="stat-card p-4">
            <h2 className="display-5 fw-bold text-info">Free</h2>
            <p className="text-muted mb-0">Forever</p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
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
              data-bs-toggle="modal"
              data-bs-target="#iosInstallModal"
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

      {/* iOS Install Guide Modal */}
      <div className="modal fade" id="iosInstallModal" tabIndex="-1" aria-labelledby="iosInstallModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow-lg" style={{ borderRadius: "18px", border: "1px solid var(--border-subtle)" }}>
            <div className="modal-header border-0 pb-1">
              <div>
                <div className="eyebrow-label mb-1">iPhone &amp; iPad</div>
                <h5 className="modal-title font-serif fw-bold mb-0" id="iosInstallModalLabel">
                  Install iNotebook on iOS
                </h5>
              </div>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body pt-2">
              <p className="text-muted small mb-3">
                Apple does not allow direct file downloads outside the App Store, so you can install iNotebook directly from Safari:
              </p>
              <ol className="small ps-3 mb-0 d-flex flex-column gap-2">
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
            </div>
            <div className="modal-footer border-0 pt-2">
              <button type="button" className="btn btn-editorial rounded-pill px-4 btn-sm" data-bs-dismiss="modal">
                Got it
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Hover Effect CSS */}
      <style>{`
      
        .about-page-container {
          margin-top: 32px;
          margin-bottom: 24px;
        }

        @media (max-width: 480px) {
          .about-page-container {
            margin-top: 20px;
            padding-left: 14px;
            padding-right: 14px;
          }
        }

        
        .hover-card {
          transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
          cursor: pointer;
        }
        
        .hover-card:hover {
          transform: translateY(-10px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.15) !important;
        }

        .stat-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: 15px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
          transform: scale(1.05);
        }

        .icon-box {
          transition: transform 0.3s ease;
        }

        .hover-card:hover .icon-box {
          transform: rotate(5deg) scale(1.1);
        }

        .badge {
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .badge:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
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