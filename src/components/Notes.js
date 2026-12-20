import React, { useContext, useEffect, useState, useRef, useMemo } from 'react';
import noteContext from "../context/notes/noteContext";
import Noteitem from './Noteitem';
import AddNote from './AddNote';
import { useNavigate } from "react-router-dom";
import { NOTE_COLORS, getNoteColorStyle } from "../utils/noteColors";

const Notes = (props) => {
    const context = useContext(noteContext);
    const { notes, loadingNotes, getNotes, editNote, darkMode } = context;
    const navigate = useNavigate();

    const ref = useRef(null);
    const refClose = useRef(null);
    const viewRef = useRef(null);
    const viewCloseRef = useRef(null);

    const [note, setNote] = useState({
        id: "",
        etitle: "",
        edescription: "",
        etag: "",
        ecolor: "default",
        eisPinned: false
    });
    const [selectedNote, setSelectedNote] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTag, setSelectedTag] = useState("All");
    const [sortBy, setSortBy] = useState("newest");
    const [viewMode, setViewMode] = useState("grid");

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate("/login");
            return;
        }
        getNotes();
    }, [navigate, getNotes]);

    const updateNote = (currentNote) => {
        setNote({
            id: currentNote._id,
            etitle: currentNote.title,
            edescription: currentNote.description,
            etag: currentNote.tag || "General",
            ecolor: currentNote.color || "default",
            eisPinned: Boolean(currentNote.isPinned)
        });
        ref.current.click();
    };

    const viewNote = (currentNote) => {
        setSelectedNote(currentNote);
        viewRef.current.click();
    };

    const handleClick = async () => {
        const ok = await editNote(
            note.id,
            note.etitle.trim(),
            note.edescription.trim(),
            note.etag.trim() || "General",
            note.ecolor,
            note.eisPinned
        );
        refClose.current.click();
        if (ok) {
            props.showAlert("Note Updated Successfully", "success");
        } else {
            props.showAlert("Failed to update note", "danger");
        }
    };

    const onchange = (e) => {
        setNote({ ...note, [e.target.name]: e.target.value });
    };

    const handleExportTxt = (n) => {
        const content = `${n.title}\nTag: ${n.tag || 'General'}\nDate: ${new Date(n.updatedAt || n.date).toLocaleString()}\n\n${n.description}`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${n.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        props.showAlert("Note exported as .txt", "success");
    };

    const availableTags = useMemo(() => {
        const tagSet = new Set();
        notes.forEach((n) => {
            if (n.tag && n.tag.trim()) tagSet.add(n.tag.trim());
        });
        return ["All", ...Array.from(tagSet)];
    }, [notes]);

    const filteredNotes = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const filtered = notes.filter((n) => {
            const matchesTag = selectedTag === "All" || (n.tag || "General").trim() === selectedTag;
            const matchesQuery =
                !query ||
                n.title.toLowerCase().includes(query) ||
                n.description.toLowerCase().includes(query) ||
                (n.tag && n.tag.toLowerCase().includes(query));
            return matchesTag && matchesQuery;
        });

        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === "oldest") {
                return new Date(a.date) - new Date(b.date);
            }
            if (sortBy === "title") {
                return a.title.localeCompare(b.title);
            }
            return new Date(b.updatedAt || b.date) - new Date(a.updatedAt || a.date);
        });

        return sorted;
    }, [notes, searchQuery, selectedTag, sortBy]);

    const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
    const otherNotes = filteredNotes.filter((n) => !n.isPinned);

    if (!localStorage.getItem('token')) {
        return null;
    }

    const viewModalColor = selectedNote ? getNoteColorStyle(selectedNote.color, darkMode) : null;

    return (
        <>
            <AddNote showAlert={props.showAlert} />

            {/* Hidden modal triggers */}
            <button ref={ref} type="button" className="d-none" data-bs-toggle="modal" data-bs-target="#editNoteModal">
                Edit Modal
            </button>
            <button ref={viewRef} type="button" className="d-none" data-bs-toggle="modal" data-bs-target="#viewNoteModal">
                View Modal
            </button>

            {/* View Note Modal */}
            <div className="modal fade" id="viewNoteModal" tabIndex="-1" aria-labelledby="viewNoteModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                    {selectedNote && (
                        <div className="modal-content border-0 shadow-lg" style={{ borderTop: `5px solid ${viewModalColor.accent}` }}>
                            <div className="modal-header border-0 pb-2">
                                <div className="d-flex flex-column gap-1">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        {selectedNote.isPinned && (
                                            <span className="badge bg-warning text-dark">
                                                <i className="fas fa-thumbtack me-1"></i>Pinned
                                            </span>
                                        )}
                                        {selectedNote.tag && (
                                            <span
                                                className="badge rounded-pill"
                                                style={{
                                                    backgroundColor: `${viewModalColor.accent}20`,
                                                    color: viewModalColor.accent
                                                }}
                                            >
                                                <i className="fas fa-tag me-1"></i>{selectedNote.tag}
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="modal-title fw-bold mt-1" id="viewNoteModalLabel" style={{ color: viewModalColor.accent }}>
                                        {selectedNote.title}
                                    </h4>
                                </div>
                                <button ref={viewCloseRef} type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div className="modal-body pt-2">
                                <p className="mb-3" style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, fontSize: "1rem" }}>
                                    {selectedNote.description}
                                </p>
                                <div className="d-flex flex-wrap gap-3 text-muted small border-top pt-3">
                                    <span>
                                        <i className="far fa-calendar-plus me-1"></i>
                                        Created: {new Date(selectedNote.createdAt || selectedNote.date).toLocaleString()}
                                    </span>
                                    {selectedNote.updatedAt && (
                                        <span>
                                            <i className="far fa-clock me-1"></i>
                                            Updated: {new Date(selectedNote.updatedAt).toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer border-0 pt-0">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => {
                                        navigator.clipboard.writeText(`${selectedNote.title}\n\n${selectedNote.description}`);
                                        props.showAlert("Copied to clipboard", "success");
                                    }}
                                >
                                    <i className="far fa-copy me-1"></i>Copy
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline-success btn-sm"
                                    onClick={() => handleExportTxt(selectedNote)}
                                >
                                    <i className="fas fa-download me-1"></i>Export .txt
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm px-3"
                                    onClick={() => {
                                        viewCloseRef.current.click();
                                        updateNote(selectedNote);
                                    }}
                                >
                                    <i className="far fa-edit me-1"></i>Edit
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Enhanced Edit Modal */}
            <div className="modal fade" id="editNoteModal" tabIndex="-1" aria-labelledby="editNoteModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow-lg">
                        <div className="modal-header" style={{
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            color: "white"
                        }}>
                            <h1 className="modal-title fs-5 fw-bold" id="editNoteModalLabel">
                                <i className="fas fa-edit me-2"></i>Edit Note
                            </h1>
                            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body p-4">
                            <form>
                                <div className="mb-3">
                                    <label htmlFor="etitle" className="form-label fw-semibold">
                                        <i className="fas fa-heading me-2 text-primary"></i>Title
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="etitle"
                                        name="etitle"
                                        value={note.etitle}
                                        onChange={onchange}
                                        minLength={5}
                                        required
                                        style={{ borderRadius: "8px" }}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="edescription" className="form-label fw-semibold">
                                        <i className="fas fa-align-left me-2 text-success"></i>Description
                                    </label>
                                    <textarea
                                        className="form-control"
                                        id="edescription"
                                        name="edescription"
                                        value={note.edescription}
                                        onChange={onchange}
                                        minLength={5}
                                        rows="4"
                                        required
                                        style={{ borderRadius: "8px" }}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="etag" className="form-label fw-semibold">
                                        <i className="fas fa-tag me-2 text-warning"></i>Tag
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="etag"
                                        name="etag"
                                        value={note.etag}
                                        onChange={onchange}
                                        style={{ borderRadius: "8px" }}
                                    />
                                </div>
                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                    <div>
                                        <label className="form-label fw-semibold d-block mb-1">
                                            <i className="fas fa-palette me-2 text-info"></i>Color
                                        </label>
                                        <div className="d-flex gap-2">
                                            {Object.entries(NOTE_COLORS).map(([key, cfg]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => setNote({ ...note, ecolor: key })}
                                                    title={cfg.label}
                                                    className={`color-dot-btn ${note.ecolor === key ? 'active' : ''}`}
                                                    style={{ backgroundColor: cfg.accent }}
                                                >
                                                    {note.ecolor === key && <i className="fas fa-check text-white" style={{ fontSize: "10px" }}></i>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className={`btn btn-sm rounded-pill mt-3 ${note.eisPinned ? 'btn-warning text-dark fw-semibold' : 'btn-outline-secondary'}`}
                                        onClick={() => setNote({ ...note, eisPinned: !note.eisPinned })}
                                    >
                                        <i className="fas fa-thumbtack me-1"></i>
                                        {note.eisPinned ? "Pinned" : "Pin Note"}
                                    </button>
                                </div>
                            </form>
                        </div>
                        <div className="modal-footer border-0">
                            <button ref={refClose} type="button" className="btn btn-secondary px-4" data-bs-dismiss="modal">
                                <i className="fas fa-times me-2"></i>Close
                            </button>
                            <button
                                disabled={note.etitle.trim().length < 5 || note.edescription.trim().length < 5}
                                onClick={handleClick}
                                type="button"
                                className="btn px-4 update-btn"
                                style={{
                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    border: "none",
                                    color: "white"
                                }}
                            >
                                <i className="fas fa-check me-2"></i>Update Note
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Your Notes Section */}
            <div className="container my-4">
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-3 p-md-4">
                        {/* Header & Controls */}
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                            <div className="d-flex align-items-center">
                                <div className="icon-box me-3" style={{
                                    background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                                    borderRadius: "12px",
                                    padding: "11px 13px",
                                    color: "white"
                                }}>
                                    <i className="fas fa-sticky-note" style={{ fontSize: "22px" }}></i>
                                </div>
                                <div>
                                    <h3 className="mb-0 fw-bold" style={{
                                        background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                                        WebkitBackgroundClip: "text",
                                        WebkitTextFillColor: "transparent"
                                    }}>
                                        Your Notes ({filteredNotes.length})
                                    </h3>
                                    <small className="text-muted">
                                        {notes.filter((n) => n.isPinned).length} pinned · {notes.length} total
                                    </small>
                                </div>
                            </div>

                            {/* Search, Sort & View Toggle */}
                            <div className="d-flex flex-wrap align-items-center gap-2 notes-toolbar">
                                <div className="input-group input-group-sm" style={{ minWidth: "210px", maxWidth: "260px" }}>
                                    <span className="input-group-text bg-transparent">
                                        <i className="fas fa-search text-muted"></i>
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search notes..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    {searchQuery && (
                                        <button
                                            className="btn btn-outline-secondary"
                                            type="button"
                                            onClick={() => setSearchQuery("")}
                                            title="Clear search"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                    )}
                                </div>

                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: "auto" }}
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    aria-label="Sort notes"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="title">Title (A-Z)</option>
                                </select>

                                <div className="btn-group btn-group-sm" role="group" aria-label="View toggle">
                                    <button
                                        type="button"
                                        className={`btn ${viewMode === "grid" ? "btn-primary" : "btn-outline-secondary"}`}
                                        onClick={() => setViewMode("grid")}
                                        title="Grid View"
                                    >
                                        <i className="fas fa-th-large"></i>
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${viewMode === "list" ? "btn-primary" : "btn-outline-secondary"}`}
                                        onClick={() => setViewMode("list")}
                                        title="List View"
                                    >
                                        <i className="fas fa-list"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Tag Filter Pills */}
                        {availableTags.length > 1 && (
                            <div className="d-flex flex-wrap gap-2 mb-4">
                                {availableTags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        className={`btn btn-sm rounded-pill px-3 ${selectedTag === tag ? 'btn-primary fw-semibold' : 'btn-outline-secondary'}`}
                                        onClick={() => setSelectedTag(tag)}
                                    >
                                        {tag === "All" ? "All Notes" : `#${tag}`}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Loading Skeletons */}
                        {loadingNotes ? (
                            <div className="row g-4">
                                {[1, 2, 3].map((idx) => (
                                    <div key={idx} className="col-md-6 col-lg-4">
                                        <div className="card border-0 shadow-sm p-4">
                                            <div className="skeleton-shimmer mb-3" style={{ height: "24px", width: "65%" }}></div>
                                            <div className="skeleton-shimmer mb-2" style={{ height: "14px", width: "100%" }}></div>
                                            <div className="skeleton-shimmer mb-2" style={{ height: "14px", width: "90%" }}></div>
                                            <div className="skeleton-shimmer mb-4" style={{ height: "14px", width: "50%" }}></div>
                                            <div className="skeleton-shimmer" style={{ height: "20px", width: "40%" }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredNotes.length === 0 ? (
                            <div className="text-center py-5">
                                <i className="fas fa-inbox fa-4x mb-3 text-muted opacity-50"></i>
                                <h4 className="text-muted">
                                    {notes.length === 0 ? "No notes yet!" : "No matching notes found"}
                                </h4>
                                <p className="text-muted mb-0">
                                    {notes.length === 0
                                        ? "Click 'Take a new note...' above to create your first note."
                                        : "Try adjusting your search or tag filter."}
                                </p>
                            </div>
                        ) : (
                            <>
                                {pinnedNotes.length > 0 && (
                                    <div className="mb-4">
                                        <h6 className="text-uppercase text-muted fw-bold small mb-3">
                                            <i className="fas fa-thumbtack text-warning me-2"></i>Pinned
                                        </h6>
                                        <div className="row g-4">
                                            {pinnedNotes.map((n) => (
                                                <Noteitem
                                                    key={n._id}
                                                    updateNote={updateNote}
                                                    viewNote={viewNote}
                                                    showAlert={props.showAlert}
                                                    note={n}
                                                    viewMode={viewMode}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {otherNotes.length > 0 && (
                                    <div>
                                        {pinnedNotes.length > 0 && (
                                            <h6 className="text-uppercase text-muted fw-bold small mb-3">
                                                <i className="fas fa-layer-group me-2"></i>Others
                                            </h6>
                                        )}
                                        <div className="row g-4">
                                            {otherNotes.map((n) => (
                                                <Noteitem
                                                    key={n._id}
                                                    updateNote={updateNote}
                                                    viewNote={viewNote}
                                                    showAlert={props.showAlert}
                                                    note={n}
                                                    viewMode={viewMode}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .update-btn { transition: all 0.25s ease; }
                .update-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
                }
                .color-dot-btn {
                    width: 26px;
                    height: 26px;
                    border-radius: 50%;
                    border: 2px solid transparent;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                }
                .color-dot-btn.active {
                    border-color: #1e293b;
                    box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.35);
                }
                @media (max-width: 576px) {
                    .notes-toolbar { width: 100%; }
                    .notes-toolbar .input-group { max-width: 100% !important; flex: 1 1 100%; }
                }
            `}</style>
        </>
    );
};

export default Notes;
