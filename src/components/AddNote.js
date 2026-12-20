import React, { useContext, useState } from 'react';
import noteContext from "../context/notes/noteContext";
import { NOTE_COLORS, QUICK_TAGS } from "../utils/noteColors";

const AddNote = (props) => {
    const context = useContext(noteContext);
    const { addNote } = context;

    const [expanded, setExpanded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [note, setNote] = useState({
        title: "",
        description: "",
        tag: "",
        color: "default",
        isPinned: false
    });

    const handleClick = async (e) => {
        e.preventDefault();
        setSaving(true);
        const ok = await addNote(
            note.title.trim(),
            note.description.trim(),
            note.tag.trim() || "General",
            note.color,
            note.isPinned
        );
        setSaving(false);
        if (ok) {
            setNote({ title: "", description: "", tag: "", color: "default", isPinned: false });
            setExpanded(false);
            props.showAlert("Note Added Successfully", "success");
        } else {
            props.showAlert("Could not add note. Please try again.", "danger");
        }
    };

    const onchange = (e) => {
        setNote({ ...note, [e.target.name]: e.target.value });
    };

    const activeAccent = (NOTE_COLORS[note.color] || NOTE_COLORS.default).accent;

    return (
        <div className="container my-2">
            <div
                className="card border-0 shadow-sm add-note-card"
                style={{ borderLeft: `5px solid ${activeAccent}`, transition: "all 0.25s ease" }}
            >
                <div className="card-body p-3 p-md-4">
                    {!expanded ? (
                        <div
                            className="d-flex align-items-center justify-content-between gap-2 quick-add-bar"
                            onClick={() => setExpanded(true)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && setExpanded(true)}
                        >
                            <div className="d-flex align-items-center gap-2 gap-sm-3">
                                <div className="icon-box flex-shrink-0" style={{
                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    borderRadius: "10px",
                                    padding: "10px 12px",
                                    color: "white"
                                }}>
                                    <i className="fas fa-plus"></i>
                                </div>
                                <div>
                                    <h6 className="mb-0 fw-bold">Add a New Note</h6>
                                    <small className="text-muted d-none d-sm-inline">Click to write a title, description, tags &amp; color</small>
                                    <small className="text-muted d-sm-none">Tap to write a note</small>
                                </div>
                            </div>
                            <span
                                className="btn btn-sm rounded-pill px-3 fw-semibold flex-shrink-0"
                                style={{
                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    color: "white",
                                    border: "none"
                                }}
                            >
                                <i className="fas fa-plus me-1"></i>Add Note
                            </span>
                        </div>
                    ) : (
                        <>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className="d-flex align-items-center">
                                    <div className="icon-box me-3" style={{
                                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        borderRadius: "12px",
                                        padding: "10px 12px",
                                        color: "white"
                                    }}>
                                        <i className="fas fa-plus-circle" style={{ fontSize: "20px" }}></i>
                                    </div>
                                    <h4 className="mb-0 fw-bold" style={{
                                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        WebkitBackgroundClip: "text",
                                        WebkitTextFillColor: "transparent"
                                    }}>
                                        Add a New Note
                                    </h4>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <button
                                        type="button"
                                        className={`btn btn-sm rounded-pill ${note.isPinned ? 'btn-warning text-dark fw-semibold' : 'btn-outline-secondary'}`}
                                        onClick={() => setNote({ ...note, isPinned: !note.isPinned })}
                                        title={note.isPinned ? "Pinned to top" : "Pin note"}
                                    >
                                        <i className="fas fa-thumbtack me-1"></i>
                                        {note.isPinned ? "Pinned" : "Pin"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        aria-label="Collapse"
                                        onClick={() => setExpanded(false)}
                                    ></button>
                                </div>
                            </div>

                            <form onSubmit={handleClick}>
                                <div className="mb-3">
                                    <label htmlFor="title" className="form-label fw-semibold">
                                        <i className="fas fa-heading me-2 text-primary"></i>Title
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control form-control-lg"
                                        id="title"
                                        name="title"
                                        placeholder="Enter note title..."
                                        value={note.title}
                                        onChange={onchange}
                                        minLength={5}
                                        required
                                        autoFocus
                                        style={{ borderRadius: "10px" }}
                                    />
                                    {note.title.trim().length > 0 && note.title.trim().length < 5 && (
                                        <small className="text-danger">Title must be at least 5 characters</small>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <label htmlFor="description" className="form-label fw-semibold">
                                            <i className="fas fa-align-left me-2 text-success"></i>Description
                                        </label>
                                        <small className="text-muted">{note.description.length} chars</small>
                                    </div>
                                    <textarea
                                        className="form-control"
                                        id="description"
                                        name="description"
                                        rows="4"
                                        placeholder="Write your note here..."
                                        onChange={onchange}
                                        value={note.description}
                                        minLength={5}
                                        required
                                        style={{ borderRadius: "10px" }}
                                    />
                                    {note.description.trim().length > 0 && note.description.trim().length < 5 && (
                                        <small className="text-danger">Description must be at least 5 characters</small>
                                    )}
                                </div>

                                <div className="row g-3 mb-4">
                                    <div className="col-md-7">
                                        <label htmlFor="tag" className="form-label fw-semibold">
                                            <i className="fas fa-tag me-2 text-warning"></i>Tag
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="tag"
                                            name="tag"
                                            placeholder="e.g., Work, Personal, Ideas..."
                                            value={note.tag}
                                            onChange={onchange}
                                            style={{ borderRadius: "10px" }}
                                        />
                                        <div className="d-flex flex-wrap gap-1 mt-2">
                                            {QUICK_TAGS.map((t) => (
                                                <button
                                                    key={t}
                                                    type="button"
                                                    className={`btn btn-sm rounded-pill py-0 px-2 ${note.tag === t ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                    style={{ fontSize: "0.75rem" }}
                                                    onClick={() => setNote({ ...note, tag: t })}
                                                >
                                                    #{t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="col-md-5">
                                        <label className="form-label fw-semibold d-block">
                                            <i className="fas fa-palette me-2 text-info"></i>Card Color
                                        </label>
                                        <div className="d-flex align-items-center gap-2 flex-wrap pt-1">
                                            {Object.entries(NOTE_COLORS).map(([key, cfg]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => setNote({ ...note, color: key })}
                                                    title={cfg.label}
                                                    className={`color-dot-btn ${note.color === key ? 'active' : ''}`}
                                                    style={{ backgroundColor: cfg.accent }}
                                                >
                                                    {note.color === key && <i className="fas fa-check text-white" style={{ fontSize: "10px" }}></i>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="d-flex gap-2">
                                    <button
                                        disabled={saving || note.title.trim().length < 5 || note.description.trim().length < 5}
                                        type="submit"
                                        className="btn px-4 fw-bold add-note-btn"
                                        style={{
                                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                            border: "none",
                                            color: "white",
                                            borderRadius: "10px"
                                        }}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-save me-2"></i>Add Note
                                            </>
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-3"
                                        style={{ borderRadius: "10px" }}
                                        onClick={() => setExpanded(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>

            <style>{`
                .quick-add-bar { cursor: pointer; }
                .color-dot-btn {
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    border: 2px solid transparent;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .color-dot-btn:hover { transform: scale(1.15); }
                .color-dot-btn.active {
                    border-color: #1e293b;
                    box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.35);
                    transform: scale(1.1);
                }
                .add-note-btn { transition: all 0.25s ease; }
                .add-note-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.35);
                }
                .add-note-btn:disabled { opacity: 0.6; cursor: not-allowed; }
            `}</style>
        </div>
    );
};

export default AddNote;
