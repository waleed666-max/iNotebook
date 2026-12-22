import React, { useContext, useEffect } from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import noteContext from "../context/notes/noteContext";

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, getUser, clearUser, darkMode, toggleDarkMode } = useContext(noteContext);
    const isLoggedIn = Boolean(localStorage.getItem('token'));

    useEffect(() => {
        if (isLoggedIn && !user) {
            getUser();
        }
    }, [isLoggedIn, user, getUser]);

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

    const userFirstName = user?.name ? user.name.split(' ')[0] : '';
    const userInitial = userFirstName ? userFirstName.charAt(0).toUpperCase() : 'U';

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
                        <button
                            type="button"
                            className="editorial-icon-btn"
                            onClick={toggleDarkMode}
                            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                            aria-label="Toggle theme"
                        >
                            <i className={`fas ${darkMode ? 'fa-sun text-warning' : 'fa-moon'}`}></i>
                        </button>

                        {!isLoggedIn ? (
                            <div className="d-flex align-items-center gap-2">
                                <Link
                                    className={`editorial-pill-btn ${location.pathname === "/login" ? "active-outline" : ""}`}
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
                        ) : (
                            <div className="d-flex align-items-center gap-2">
                                {userFirstName && (
                                    <span className="editorial-user-pill" title={user.email}>
                                        <span className="user-avatar-dot">{userInitial}</span>
                                        <span className="user-name-text">{userFirstName}</span>
                                    </span>
                                )}
                                <button
                                    type="button"
                                    className="editorial-pill-btn logout-pill-btn"
                                    onClick={handleLogout}
                                    title="Logout"
                                >
                                    <i className="fas fa-sign-out-alt d-md-none"></i>
                                    <span className="d-none d-md-inline">Logout</span>
                                </button>
                            </div>
                        )}

                        <button
                            className="editorial-icon-btn d-md-none"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#mobileNavDrawer"
                            aria-controls="mobileNavDrawer"
                            aria-expanded="false"
                            aria-label="Toggle navigation"
                        >
                            <i className="fas fa-bars"></i>
                        </button>
                    </div>
                </div>

                {/* Mobile Collapsible Nav Links */}
                <div className="collapse d-md-none w-100" id="mobileNavDrawer">
                    <div className="container pt-2 pb-1 d-flex gap-2">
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
