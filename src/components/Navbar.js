import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import { FiSun, FiMoon, FiDownload } from 'react-icons/fi';
import noteContext from "../context/notes/noteContext";
import { isNativeApp } from "../utils/nativeNotifications";

const APK_DOWNLOAD_URL = "https://github.com/waleed666-max/iNotebook/releases/download/latest/iNotebook.apk";

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, getUser, clearUser, darkMode, toggleDarkMode, isOnline, syncing, pendingSyncCount } = useContext(noteContext);
    const isLoggedIn = Boolean(localStorage.getItem('token'));
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (isLoggedIn && !user) {
            getUser();
        }
    }, [isLoggedIn, user, getUser]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        Swal.fire({
            title: 'Are you sure?',
            text: "You will be logged out!",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#c2410c',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, logout',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('token');
                clearUser();
                navigate('/login');
            }
        });
    };

    const showAuthButtons = location.pathname !== "/login" && location.pathname !== "/signup";

    return (
        <header className="editorial-navbar-wrap">
            <nav className="navbar navbar-expand-md editorial-navbar">
                <div className="container">
                    <div className="d-flex align-items-center gap-3">
                        <Link className="navbar-brand d-flex align-items-center gap-2 m-0" to="/">
                            <span className="brand-badge">
                                <i className="fas fa-book-open"></i>
                            </span>
                            <span className="font-serif fw-bold brand-title">iNotebook</span>
                        </Link>

                        {/* Desktop Nav Links */}
                        <div className="d-none d-md-flex align-items-center gap-1 ms-2">
                            <Link
                                className={`editorial-nav-link ${location.pathname === "/" ? "active" : ""}`}
                                to={isLoggedIn ? "/" : "/login"}
                            >
                                Home
                            </Link>
                            <Link
                                className={`editorial-nav-link ${location.pathname === "/about" ? "active" : ""}`}
                                to="/about"
                            >
                                About
                            </Link>
                        </div>
                    </div>

                    {/* Right Controls */}
                    <div className="d-flex align-items-center gap-2">
                        {(!isOnline || syncing || pendingSyncCount > 0) && (
                            <span
                                className={`editorial-status-pill font-mono ${!isOnline ? 'status-offline' : 'status-syncing'}`}
                                title={!isOnline ? 'Offline mode: changes saved locally' : 'Syncing offline changes...'}
                            >
                                <i className={`fas ${!isOnline ? 'fa-wifi' : 'fa-sync-alt fa-spin'} me-1`}></i>
                                <span className="d-none d-sm-inline">
                                    {!isOnline ? 'Offline' : syncing ? 'Syncing' : `${pendingSyncCount} Pending`}
                                </span>
                            </span>
                        )}
                        <button
                            type="button"
                            className="editorial-icon-btn"
                            onClick={toggleDarkMode}
                            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                            aria-label="Toggle theme"
                        >
                            {darkMode ? <FiSun size={17} className="text-warning" /> : <FiMoon size={16} />}
                        </button>

                        {!isNativeApp() && (
                            <a
                                href={APK_DOWNLOAD_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="editorial-pill-btn d-none d-md-inline-flex gap-1"
                                title="Download Android App (.apk)"
                            >
                                <FiDownload size={14} />
                                <span>Get App</span>
                            </a>
                        )}

                        {!isLoggedIn ? (
                            showAuthButtons && (
                                <div className="d-none d-md-flex align-items-center gap-2">
                                    <Link
                                        className="editorial-pill-btn"
                                        to="/login"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        className="editorial-pill-btn btn-editorial-sm"
                                        to="/signup"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            )
                        ) : (
                            <button
                                type="button"
                                className="editorial-pill-btn logout-pill-btn"
                                onClick={handleLogout}
                                title="Logout"
                            >
                                <i className="fas fa-sign-out-alt d-md-none"></i>
                                <span className="d-none d-md-inline">Logout</span>
                            </button>
                        )}

                        <button
                            className="editorial-icon-btn d-md-none"
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-expanded={mobileMenuOpen}
                            aria-label="Toggle navigation"
                        >
                            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
                        </button>
                    </div>
                </div>

                {/* Mobile Collapsible Nav Links */}
                {mobileMenuOpen && (
                    <div className="d-md-none w-100 border-top mt-2 pt-2 drawer-slide-down" style={{ borderColor: "var(--border-subtle)" }}>
                        <div className="container pb-1 d-flex flex-wrap align-items-center justify-content-between gap-2">
                            <div className="d-flex gap-2">
                                <Link
                                    className={`editorial-nav-link ${location.pathname === "/" ? "active" : ""}`}
                                    to={isLoggedIn ? "/" : "/login"}
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Home
                                </Link>
                                <Link
                                    className={`editorial-nav-link ${location.pathname === "/about" ? "active" : ""}`}
                                    to="/about"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    About
                                </Link>
                                {!isNativeApp() && (
                                    <a
                                        href={APK_DOWNLOAD_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="editorial-nav-link d-inline-flex align-items-center gap-1"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <FiDownload size={13} />
                                        <span>Get App</span>
                                    </a>
                                )}
                            </div>
                            {!isLoggedIn && showAuthButtons && (
                                <div className="d-flex gap-2">
                                    <Link
                                        className="editorial-pill-btn"
                                        to="/login"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        className="editorial-pill-btn btn-editorial-sm"
                                        to="/signup"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            <style>{`
                .editorial-navbar-wrap {
                    position: sticky;
                    top: 0;
                    z-index: 1030;
                    background-color: var(--bg-surface);
                    border-bottom: 1px solid var(--border-subtle);
                    margin-bottom: 24px;
                }
                .editorial-navbar {
                    padding: 12px 0;
                }
                .brand-badge {
                    width: 34px;
                    height: 34px;
                    border-radius: 9px;
                    background-color: var(--accent);
                    color: #ffffff;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.95rem;
                    flex-shrink: 0;
                }
                .brand-title {
                    font-size: 1.25rem;
                    color: var(--text-primary);
                    letter-spacing: -0.02em;
                }
                .editorial-nav-link {
                    text-decoration: none;
                    color: var(--text-muted);
                    font-size: 0.9rem;
                    font-weight: 500;
                    padding: 6px 14px;
                    border-radius: 50px;
                    transition: all 0.2s ease;
                }
                .editorial-nav-link:hover {
                    color: var(--text-primary);
                    background-color: var(--bg-pill);
                }
                .editorial-nav-link.active {
                    background-color: var(--active-pill-bg);
                    color: var(--active-pill-text);
                    font-weight: 600;
                }
                .editorial-icon-btn {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    color: var(--text-primary);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.9rem;
                    transition: all 0.2s ease;
                }
                .editorial-icon-btn:hover {
                    background-color: var(--bg-pill);
                }
                .editorial-icon-btn:active {
                    transform: scale(0.92);
                }
                .editorial-user-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 4px 12px 4px 4px;
                    border-radius: 50px;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: var(--text-primary);
                }
                .user-avatar-dot {
                    width: 26px;
                    height: 26px;
                    border-radius: 50%;
                    background-color: var(--accent);
                    color: #ffffff;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.78rem;
                    font-weight: 700;
                }
                .editorial-pill-btn {
                    text-decoration: none;
                    padding: 6px 15px;
                    border-radius: 50px;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    color: var(--text-primary);
                    font-size: 0.85rem;
                    font-weight: 600;
                    transition: all 0.2s ease;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }
                .editorial-pill-btn:hover {
                    background-color: var(--bg-pill);
                }
                .btn-editorial-sm {
                    background-color: var(--accent);
                    border-color: var(--accent);
                    color: #ffffff !important;
                }
                .btn-editorial-sm:hover {
                    background-color: var(--accent-hover);
                    border-color: var(--accent-hover);
                }
                .editorial-status-pill {
                    padding: 4px 10px;
                    border-radius: 50px;
                    font-size: 0.72rem;
                    font-weight: 600;
                    display: inline-flex;
                    align-items: center;
                }
                .status-offline {
                    background-color: rgba(239, 68, 68, 0.14);
                    color: #ef4444;
                    border: 1px solid rgba(239, 68, 68, 0.3);
                }
                .status-syncing {
                    background-color: rgba(245, 158, 11, 0.14);
                    color: #d97706;
                    border: 1px solid rgba(245, 158, 11, 0.3);
                }
                @media (max-width: 767px) {
                    .editorial-navbar-wrap {
                        margin-bottom: 16px;
                    }
                    .logout-pill-btn {
                        width: 36px;
                        height: 36px;
                        padding: 0;
                    }
                }
            `}</style>
        </header>
    );
};

export default Navbar;
