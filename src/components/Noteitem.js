import React, { useContext, useState } from 'react';
import Swal from 'sweetalert2';
import noteContext from "../context/notes/noteContext";
import { getNoteColorStyle } from "../utils/noteColors";

const Noteitem = (props) => {
    const context = useContext(noteContext);
    const { deleteNote, darkMode } = context;
    const { note, updateNote, viewNote, index = 0 } = props;
    const [copied, setCopied] = useState(false);

    const { backgroundColor, borderColor } = getNoteColorStyle(note.color, darkMode);

    const handleDelete = (e) => {
        e.stopPropagation();
        Swal.fire({
            title: 'Delete this note?',
            text: `"${note.title}" will be permanently removed.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#c2410c',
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

    const handleCopy = (e) => {
        e.stopPropagation();
        const text = `${note.title}\n\n${note.description}`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
        props.showAlert("Note copied to clipboard", "success");
    };

    const displayDate = new Date(note.updatedAt || note.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

    return (
        <div
            className="col-md-6 note-stagger-enter"
            style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
        >
            <div
                className="editorial-note-card h-100 d-flex flex-column"
                onClick={() => viewNote && viewNote(note)}
                style={{
                    backgroundColor,
                    border: `1px solid ${borderColor}`
                }}
            >
                <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
                    {/* Top row: Title on left, Tag pill on right */}
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 className="font-serif fw-bold mb-0 note-card-title">
                            {note.title}
                        </h5>
                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                            {note.isPinned && (
                                <span
                                    className="note-pin-badge"
                                    title="Pinned"
                                    style={{ borderColor }}
                                >
                                    <i className="fas fa-thumbtack text-warning"></i>
                                </span>
                            )}
                            {note.tag && (
                                <span
                                    className="note-tag-pill font-mono"
                                    style={{ borderColor }}
                                >
                                    #{note.tag}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    <p className="note-card-desc mb-3 flex-grow-1">
                        {note.description}
                    </p>

                    {note.reminderAt && !note.reminderFired && (
                        <div className="mb-2">
                            <span
                                className="note-reminder-pill font-mono"
                                style={{ borderColor }}
                            >
                                <i className="fas fa-bell me-1"></i>
                                {new Date(note.reminderAt).toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    )}

                    {/* Footer */}
                    <div
                        className="d-flex justify-content-between align-items-center pt-3 mt-auto"
                        style={{ borderTop: `1px solid ${borderColor}` }}
                    >
                        <small className="font-mono note-card-date">
                            <i className="far fa-clock me-1"></i>
                            {displayDate}
                        </small>

                        <div className="d-flex align-items-center gap-1">
                            <button
                                type="button"
                                className="note-action-btn"
                                onClick={handleCopy}
                                title={copied ? "Copied!" : "Copy note"}
                            >
                                <i className={`fas ${copied ? 'fa-check text-success' : 'far fa-copy'}`}></i>
                            </button>
                            <button
                                type="button"
                                className="note-action-btn"
                                onClick={(e) => { e.stopPropagation(); updateNote(note); }}
                                title="Edit note"
                            >
                                <i className="fas fa-pen"></i>
                            </button>
                            <button
                                type="button"
                                className="note-action-btn note-action-delete"
                                onClick={handleDelete}
                                title="Delete note"
                            >
                                <i className="far fa-trash-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .editorial-note-card {
                    border-radius: 18px;
                    cursor: pointer;
                    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.25s ease;
                }
                .editorial-note-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 14px 30px rgba(79, 70, 229, 0.12);
                }
                .editorial-note-card:active {
                    transform: scale(0.985);
                }
                [data-bs-theme="dark"] .editorial-note-card:hover {
                    box-shadow: 0 14px 30px rgba(147, 51, 234, 0.2);
                }
                .note-card-title {
                    font-size: 1.15rem;
                    color: var(--text-primary);
                    line-height: 1.35;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                }
                .note-tag-pill {
                    background-color: var(--bg-surface);
                    color: var(--text-muted);
                    border: 1px solid;
                    border-radius: 50px;
                    padding: 3px 10px;
                    font-size: 0.72rem;
                    font-weight: 500;
                    white-space: nowrap;
                }
                .note-pin-badge {
                    background-color: var(--bg-surface);
                    border: 1px solid;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.68rem;
                }
                .note-card-desc {
                    color: var(--text-muted);
                    font-size: 0.9rem;
                    line-height: 1.55;
                    white-space: pre-line;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                }
                .note-card-date {
                    color: var(--text-muted);
                    font-size: 0.75rem;
                }
                .note-reminder-pill {
                    display: inline-flex;
                    align-items: center;
                    background-color: rgba(194, 65, 12, 0.1);
                    color: var(--accent);
                    border: 1px solid;
                    border-radius: 50px;
                    padding: 2px 9px;
                    font-size: 0.7rem;
                    font-weight: 500;
                }
                .note-action-btn {
                    background: transparent;
                    border: none;
                    color: var(--text-muted);
                    width: 30px;
                    height: 30px;
                    border-radius: 8px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.85rem;
                    transition: all 0.18s ease;
                }
                .note-action-btn:hover {
                    background-color: rgba(120, 113, 108, 0.14);
                    color: var(--text-primary);
                }
                .note-action-delete:hover {
                    background-color: rgba(239, 68, 68, 0.14);
                    color: #ef4444;
                }
            `}</style>
        </div>
    );
};

export default Noteitem;
