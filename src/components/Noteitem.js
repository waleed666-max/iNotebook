import React, { useContext } from 'react';
import Swal from 'sweetalert2';
import noteContext from "../context/notes/noteContext";
import { getNoteColorStyle } from "../utils/noteColors";

const Noteitem = (props) => {
    const context = useContext(noteContext);
    const { deleteNote, togglePin, darkMode } = context;
    const { note, updateNote, viewNote, viewMode = "grid" } = props;

    const { accent, backgroundColor } = getNoteColorStyle(note.color, darkMode);

    const handleDelete = (e) => {
        e.stopPropagation();
        Swal.fire({
            title: 'Delete this note?',
            text: `"${note.title}" will be permanently removed.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, delete it',
            cancelButtonText: 'Cancel'
        }).then(async (result) => {
            if (result.isConfirmed) {
                const ok = await deleteNote(note._id);
                if (ok) {
                    props.showAlert("Note Deleted Successfully", "success");
                } else {
                    props.showAlert("Failed to delete note", "danger");
                }
            }
        });
    };

    const handlePin = async (e) => {
        e.stopPropagation();
        const updated = await togglePin(note._id);
        if (updated) {
            props.showAlert(
                updated.isPinned ? "Note pinned to top" : "Note unpinned",
                "success"
            );
        }
    };

    const handleCopy = (e) => {
        e.stopPropagation();
        const text = `${note.title}\n\n${note.description}`;
        navigator.clipboard.writeText(text);
        props.showAlert("Note copied to clipboard", "success");
    };

    const displayDate = new Date(note.updatedAt || note.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    return (
        <div className={viewMode === "list" ? "col-12" : "col-md-6 col-lg-4"}>
            <div
                className="card note-card h-100"
                onClick={() => viewNote && viewNote(note)}
                style={{
                    border: "1px solid var(--border-subtle)",
                    borderLeft: `4px solid ${accent}`,
                    backgroundColor,
                    transition: "all 0.25s ease"
                }}
            >
                <div className="card-body p-3 p-md-4 d-flex flex-column">
                    {/* Header with title, pin & tag */}
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 className="card-title fw-bold mb-0 flex-grow-1" style={{ color: accent }}>
                            {note.title}
                        </h5>
                        <button
                            type="button"
                            className={`btn btn-sm pin-icon-btn ${note.isPinned ? 'pinned' : ''}`}
                            onClick={handlePin}
                            title={note.isPinned ? "Unpin note" : "Pin note"}
                        >
                            <i className="fas fa-thumbtack"></i>
                        </button>
                    </div>

                    {note.tag && (
                        <div className="mb-2">
                            <span
                                className="badge rounded-pill"
                                style={{
                                    backgroundColor: `${accent}20`,
                                    color: accent,
                                    border: `1px solid ${accent}40`,
                                    fontWeight: "600",
                                    fontSize: "0.72rem"
                                }}
                            >
                                <i className="fas fa-tag me-1"></i>{note.tag}
                            </span>
                        </div>
                    )}

                    {/* Description */}
                    <p
                        className={`card-text text-muted mb-3 flex-grow-1 ${viewMode === "list" ? "line-clamp-2" : "line-clamp-3"}`}
                        style={{ fontSize: "0.93rem", whiteSpace: "pre-line" }}
                    >
                        {note.description}
                    </p>

                    {/* Footer & Action buttons */}
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top" style={{ borderColor: "var(--border-subtle)" }}>
                        <small className="text-muted" style={{ fontSize: "0.78rem" }}>
                            <i className="far fa-clock me-1"></i>
                            {displayDate}
                        </small>

                        <div className="d-flex gap-1">
                            <button
                                type="button"
                                className="btn btn-sm note-icon-action"
                                onClick={handleCopy}
                                title="Copy note"
                            >
                                <i className="far fa-copy text-secondary"></i>
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm note-icon-action"
                                onClick={(e) => { e.stopPropagation(); updateNote(note); }}
                                title="Edit note"
                            >
                                <i className="far fa-edit text-primary"></i>
                            </button>
                            <button
                                type="button"
                                className="btn btn-sm note-icon-action"
                                onClick={handleDelete}
                                title="Delete note"
                            >
                                <i className="far fa-trash-alt text-danger"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .note-card {
                    cursor: pointer;
                    border-radius: 14px;
                    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
                }
                [data-bs-theme="dark"] .note-card {
                    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
                }
                .note-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.14) !important;
                }
                [data-bs-theme="dark"] .note-card:hover {
                    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.5) !important;
                }
                .pin-icon-btn {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    padding: 2px 6px;
                    border-radius: 8px;
                    transition: all 0.2s ease;
                }
                .pin-icon-btn:hover {
                    background: rgba(245, 158, 11, 0.15);
                    color: #f59e0b;
                }
                .pin-icon-btn.pinned {
                    color: #f59e0b;
                    transform: rotate(35deg);
                }
                .note-icon-action {
                    border-radius: 8px;
                    padding: 4px 8px;
                    transition: background-color 0.2s ease;
                }
                .note-icon-action:hover {
                    background-color: rgba(102, 126, 234, 0.12);
                }
                .card-title {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                }
                .line-clamp-2 {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                }
                .line-clamp-3 {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                }
            `}</style>
        </div>
    );
};

export default Noteitem;
