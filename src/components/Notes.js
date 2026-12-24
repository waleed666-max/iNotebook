import React, { useContext, useEffect, useState, useRef, useMemo } from 'react';
import noteContext from "../context/notes/noteContext";
import Noteitem from './Noteitem';
import AlarmModal from './AlarmModal';
import { useNavigate } from "react-router-dom";
import { NOTE_COLORS, QUICK_TAGS, getNoteColorStyle } from "../utils/noteColors";
import { RINGTONES, playRingtoneOnce } from "../utils/alarmAudio";
import { initNotifications } from "../utils/nativeNotifications";

const toLocalInputValue = (isoStr) => {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "";
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 16);
};

const Notes = (props) => {
    const context = useContext(noteContext);
    const { notes, loadingNotes, notesError, getNotes, addNote, editNote, darkMode, activeAlarmNote, dismissReminder, snoozeReminder } = context;
    const navigate = useNavigate();

    const addRef = useRef(null);
    const addCloseRef = useRef(null);
    const ref = useRef(null);
    const refClose = useRef(null);
    const viewRef = useRef(null);
    const viewCloseRef = useRef(null);

    const [newNote, setNewNote] = useState({
        title: "",
        description: "",
        tag: "",
        color: "default",
        isPinned: false,
        reminderAt: "",
        reminderTone: "chime"
    });
    const [savingNew, setSavingNew] = useState(false);
    const [updatingNote, setUpdatingNote] = useState(false);

    const [note, setNote] = useState({
        id: "",
        etitle: "",
        edescription: "",
        etag: "",
        ecolor: "default",
        eisPinned: false,
        ereminderAt: "",
        ereminderTone: "chime"
    });
    const [selectedNote, setSelectedNote] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTag, setSelectedTag] = useState("All");
    const [sortBy, setSortBy] = useState("newest");

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate("/login");
            return;
        }
        getNotes();
    }, [navigate, getNotes]);

    const openAddModal = () => {
        addRef.current.click();
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setSavingNew(true);
        const reminderIso = newNote.reminderAt ? new Date(newNote.reminderAt).toISOString() : null;
        if (reminderIso) {
            await initNotifications();
        }
        const ok = await addNote(
            newNote.title.trim(),
            newNote.description.trim(),
            newNote.tag.trim() || "General",
            newNote.color,
            newNote.isPinned,
            reminderIso,
            newNote.reminderTone
        );
        setSavingNew(false);
        if (ok) {
            setNewNote({ title: "", description: "", tag: "", color: "default", isPinned: false, reminderAt: "", reminderTone: "chime" });
            addCloseRef.current.click();
            props.showAlert("Note Added Successfully", "success");
        } else {
            props.showAlert("Could not add note. Please try again.", "danger");
        }
    };

    const updateNote = (currentNote) => {
        setNote({
            id: currentNote._id,
            etitle: currentNote.title,
            edescription: currentNote.description,
            etag: currentNote.tag || "General",
            ecolor: currentNote.color || "default",
            eisPinned: Boolean(currentNote.isPinned),
            ereminderAt: toLocalInputValue(currentNote.reminderAt),
            ereminderTone: currentNote.reminderTone || "chime"
        });
        ref.current.click();
    };

    const viewNote = (currentNote) => {
        setSelectedNote(currentNote);
        viewRef.current.click();
    };

    const handleUpdateSubmit = async () => {
        setUpdatingNote(true);
        const reminderIso = note.ereminderAt ? new Date(note.ereminderAt).toISOString() : null;
        if (reminderIso) {
            await initNotifications();
        }
        const ok = await editNote(
            note.id,
            note.etitle.trim(),
            note.edescription.trim(),
            note.etag.trim() || "General",
            note.ecolor,
            note.eisPinned,
            reminderIso,
            note.ereminderTone,
            reminderIso ? false : undefined
        );
        setUpdatingNote(false);
        refClose.current.click();
        if (ok) {
            props.showAlert("Note Updated Successfully", "success");
        } else {
            props.showAlert("Failed to update note", "danger");
        }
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

        return [...filtered].sort((a, b) => {
            if (sortBy === "oldest") {
                return new Date(a.date) - new Date(b.date);
            }
            if (sortBy === "title") {
                return a.title.localeCompare(b.title);
            }
            return new Date(b.updatedAt || b.date) - new Date(a.updatedAt || a.date);
        });
    }, [notes, searchQuery, selectedTag, sortBy]);

    const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
    const otherNotes = filteredNotes.filter((n) => !n.isPinned);
    const totalTagsCount = Math.max(0, availableTags.length - 1);

    if (!localStorage.getItem('token')) {
        return null;
    }

    const viewModalColor = selectedNote ? getNoteColorStyle(selectedNote.color, darkMode) : null;

    return (
        <>
            {/* Hidden modal triggers */}
            <button ref={addRef} type="button" className="d-none" data-bs-toggle="modal" data-bs-target="#addNoteModal">
                Add Modal
            </button>
            <button ref={ref} type="button" className="d-none" data-bs-toggle="modal" data-bs-target="#editNoteModal">
                Edit Modal
            </button>
            <button ref={viewRef} type="button" className="d-none" data-bs-toggle="modal" data-bs-target="#viewNoteModal">
                View Modal
            </button>

            {/* Add Note Modal */}
            <div className="modal fade" id="addNoteModal" tabIndex="-1" aria-labelledby="addNoteModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content shadow-lg editorial-modal">
                        <div className="modal-header border-0 pb-1">
                            <div>
                                <div className="eyebrow-label mb-1">Create</div>
                                <h5 className="modal-title font-serif fw-bold mb-0" id="addNoteModalLabel">
                                    New Note
                                </h5>
                            </div>
                            <button ref={addCloseRef} type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <form onSubmit={handleAddSubmit}>
                            <div className="modal-body pt-2">
                                <div className="mb-3">
                                    <label htmlFor="newTitle" className="form-label fw-semibold small">Title</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="newTitle"
                                        placeholder="Enter note title..."
                                        value={newNote.title}
                                        onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                                        minLength={5}
                                        required
                                        style={{ borderRadius: "10px" }}
                                    />
                                    {newNote.title.trim().length > 0 && newNote.title.trim().length < 5 && (
                                        <small className="text-danger">Title must be at least 5 characters</small>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between">
                                        <label htmlFor="newDescription" className="form-label fw-semibold small">Description</label>
                                        <small className="text-muted font-mono">{newNote.description.length} chars</small>
                                    </div>
                                    <textarea
                                        className="form-control"
                                        id="newDescription"
                                        rows="4"
                                        placeholder="Write your note here..."
                                        value={newNote.description}
                                        onChange={(e) => setNewNote({ ...newNote, description: e.target.value })}
                                        minLength={5}
                                        required
                                        style={{ borderRadius: "10px" }}
                                    />
                                    {newNote.description.trim().length > 0 && newNote.description.trim().length < 5 && (
                                        <small className="text-danger">Description must be at least 5 characters</small>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="newTag" className="form-label fw-semibold small">Tag</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="newTag"
                                        placeholder="e.g., Work, Personal, Ideas..."
                                        value={newNote.tag}
                                        onChange={(e) => setNewNote({ ...newNote, tag: e.target.value })}
                                        style={{ borderRadius: "10px" }}
                                    />
                                    <div className="d-flex flex-wrap gap-1 mt-2">
                                        {QUICK_TAGS.map((t) => (
                                            <button
                                                key={t}
                                                type="button"
                                                className={`btn btn-sm rounded-pill py-0 px-2 font-mono ${newNote.tag === t ? 'btn-dark' : 'btn-outline-secondary'}`}
                                                style={{ fontSize: "0.73rem" }}
                                                onClick={() => setNewNote({ ...newNote, tag: t })}
                                            >
                                                #{t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold small d-block mb-1">
                                        <i className="fas fa-bell me-1 text-warning"></i>Reminder Alarm (Optional)
                                    </label>
                                    <div className="row g-2">
                                        <div className="col-sm-7">
                                            <input
                                                type="datetime-local"
                                                className="form-control form-control-sm"
                                                value={newNote.reminderAt}
                                                onChange={(e) => setNewNote({ ...newNote, reminderAt: e.target.value })}
                                                style={{ borderRadius: "10px" }}
                                            />
                                        </div>
                                        <div className="col-sm-5 d-flex gap-1">
                                            <select
                                                className="form-select form-select-sm"
                                                value={newNote.reminderTone}
                                                onChange={(e) => setNewNote({ ...newNote, reminderTone: e.target.value })}
                                                style={{ borderRadius: "10px" }}
                                            >
                                                {RINGTONES.map((t) => (
                                                    <option key={t.id} value={t.id}>{t.label}</option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => playRingtoneOnce(newNote.reminderTone)}
                                                title="Test ringtone"
                                                style={{ borderRadius: "10px" }}
                                            >
                                                <i className="fas fa-volume-up"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                    <div>
                                        <label className="form-label fw-semibold small d-block mb-1">Card Theme</label>
                                        <div className="d-flex align-items-center gap-2">
                                            {Object.entries(NOTE_COLORS).map(([key, cfg]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => setNewNote({ ...newNote, color: key })}
                                                    title={cfg.label}
                                                    className={`color-dot-btn ${newNote.color === key ? 'active' : ''}`}
                                                    style={{ backgroundColor: cfg.accent }}
                                                >
                                                    {newNote.color === key && <i className="fas fa-check text-white" style={{ fontSize: "10px" }}></i>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className={`btn btn-sm rounded-pill mt-3 ${newNote.isPinned ? 'btn-warning text-dark fw-semibold' : 'btn-outline-secondary'}`}
                                        onClick={() => setNewNote({ ...newNote, isPinned: !newNote.isPinned })}
                                    >
                                        <i className="fas fa-thumbtack me-1"></i>
                                        {newNote.isPinned ? "Pinned" : "Pin Note"}
                                    </button>
                                </div>
                            </div>
                            <div className="modal-footer border-0 pt-1">
                                <button type="button" className="btn btn-outline-secondary rounded-pill px-3" data-bs-dismiss="modal">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingNew || newNote.title.trim().length < 5 || newNote.description.trim().length < 5}
                                    className="btn btn-rgb-flow rounded-pill px-4"
                                >
                                    {savingNew ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-plus me-1"></i>Save Note
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* View Note Modal */}
            <div className="modal fade" id="viewNoteModal" tabIndex="-1" aria-labelledby="viewNoteModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
                    {selectedNote && (
                        <div className="modal-content shadow-lg editorial-modal" style={{ borderTop: `4px solid ${viewModalColor.accent}` }}>
                            <div className="modal-header border-0 pb-2">
                                <div className="d-flex flex-column gap-1">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        {selectedNote.isPinned && (
                                            <span className="badge bg-warning text-dark">
                                                <i className="fas fa-thumbtack me-1"></i>Pinned
                                            </span>
                                        )}
                                        {selectedNote.tag && (
                                            <span className="note-tag-badge font-mono">
                                                #{selectedNote.tag}
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="modal-title font-serif fw-bold mt-1" id="viewNoteModalLabel">
                                        {selectedNote.title}
                                    </h4>
                                </div>
                                <button ref={viewCloseRef} type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div className="modal-body pt-2">
                                <p className="mb-3" style={{ whiteSpace: "pre-wrap", lineHeight: 1.75, fontSize: "0.98rem" }}>
                                    {selectedNote.description}
                                </p>
                                {(() => {
                                    const createdTime = new Date(selectedNote.createdAt || selectedNote.date);
                                    const updatedTime = selectedNote.updatedAt ? new Date(selectedNote.updatedAt) : null;
                                    const wasEdited = updatedTime && (updatedTime.getTime() - createdTime.getTime() > 2000);
                                    const fmt = (d) => d.toLocaleString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit'
                                    });
                                    return (
                                        <div
                                            className="d-flex flex-wrap align-items-center gap-2 text-muted border-top pt-2 font-mono"
                                            style={{ borderColor: "var(--border-subtle)", fontSize: "0.73rem" }}
                                        >
                                            <span>
                                                <i className="far fa-calendar me-1"></i>
                                                Created {fmt(createdTime)}
                                            </span>
                                            {wasEdited && (
                                                <>
                                                    <span aria-hidden="true">·</span>
                                                    <span>
                                                        <i className="far fa-clock me-1"></i>
                                                        Edited {fmt(updatedTime)}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                            <div className="modal-footer border-0 pt-0">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                                    onClick={() => {
                                        navigator.clipboard.writeText(`${selectedNote.title}\n\n${selectedNote.description}`);
                                        props.showAlert("Copied to clipboard", "success");
                                    }}
                                >
                                    <i className="far fa-copy me-1"></i>Copy
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline-success btn-sm rounded-pill px-3"
                                    onClick={() => handleExportTxt(selectedNote)}
                                >
                                    <i className="fas fa-download me-1"></i>Export .txt
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-editorial btn-sm rounded-pill px-3"
                                    onClick={() => {
                                        viewCloseRef.current.click();
                                        updateNote(selectedNote);
                                    }}
                                >
                                    <i className="fas fa-pen me-1"></i>Edit
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Note Modal */}
            <div className="modal fade" id="editNoteModal" tabIndex="-1" aria-labelledby="editNoteModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content shadow-lg editorial-modal">
                        <div className="modal-header border-0 pb-1">
                            <div>
                                <div className="eyebrow-label mb-1">Update</div>
                                <h5 className="modal-title font-serif fw-bold mb-0" id="editNoteModalLabel">
                                    Edit Note
                                </h5>
                            </div>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body pt-2">
                            <form>
                                <div className="mb-3">
                                    <label htmlFor="etitle" className="form-label fw-semibold small">Title</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="etitle"
                                        name="etitle"
                                        value={note.etitle}
                                        onChange={(e) => setNote({ ...note, [e.target.name]: e.target.value })}
                                        minLength={5}
                                        required
                                        style={{ borderRadius: "10px" }}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="edescription" className="form-label fw-semibold small">Description</label>
                                    <textarea
                                        className="form-control"
                                        id="edescription"
                                        name="edescription"
                                        value={note.edescription}
                                        onChange={(e) => setNote({ ...note, [e.target.name]: e.target.value })}
                                        minLength={5}
                                        rows="4"
                                        required
                                        style={{ borderRadius: "10px" }}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="etag" className="form-label fw-semibold small">Tag</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="etag"
                                        name="etag"
                                        value={note.etag}
                                        onChange={(e) => setNote({ ...note, [e.target.name]: e.target.value })}
                                        style={{ borderRadius: "10px" }}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold small d-block mb-1">
                                        <i className="fas fa-bell me-1 text-warning"></i>Reminder Alarm (Optional)
                                    </label>
                                    <div className="row g-2">
                                        <div className="col-sm-7">
                                            <div className="input-group input-group-sm">
                                                <input
                                                    type="datetime-local"
                                                    className="form-control"
                                                    value={note.ereminderAt}
                                                    onChange={(e) => setNote({ ...note, ereminderAt: e.target.value })}
                                                    style={{ borderRadius: note.ereminderAt ? "10px 0 0 10px" : "10px" }}
                                                />
                                                {note.ereminderAt && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setNote({ ...note, ereminderAt: "" })}
                                                        title="Clear reminder"
                                                    >
                                                        <i className="fas fa-times"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="col-sm-5 d-flex gap-1">
                                            <select
                                                className="form-select form-select-sm"
                                                value={note.ereminderTone}
                                                onChange={(e) => setNote({ ...note, ereminderTone: e.target.value })}
                                                style={{ borderRadius: "10px" }}
                                            >
                                                {RINGTONES.map((t) => (
                                                    <option key={t.id} value={t.id}>{t.label}</option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => playRingtoneOnce(note.ereminderTone)}
                                                title="Test ringtone"
                                                style={{ borderRadius: "10px" }}
                                            >
                                                <i className="fas fa-volume-up"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                    <div>
                                        <label className="form-label fw-semibold small d-block mb-1">Card Theme</label>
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
                        <div className="modal-footer border-0 pt-1">
                            <button ref={refClose} type="button" className="btn btn-outline-secondary rounded-pill px-3" data-bs-dismiss="modal">
                                Close
                            </button>
                            <button
                                disabled={updatingNote || note.etitle.trim().length < 5 || note.edescription.trim().length < 5}
                                onClick={handleUpdateSubmit}
                                type="button"
                                className="btn btn-rgb-flow rounded-pill px-4"
                            >
                                {updatingNote ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-check me-1"></i>Update Note
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Dashboard */}
            <div className="container pb-5 mb-4 page-fade-in position-relative">
                <div className="home-rgb-glow" aria-hidden="true"></div>
                {/* Header Row */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-3">
                    <div>
                        <div className="eyebrow-label mb-1">Personal Notebook</div>
                        <h1 className="font-serif fw-bold mb-1 dashboard-heading">
                            Your Notes <span className="rgb-text-flow">({filteredNotes.length})</span>
                        </h1>
                        <p className="mb-0 dashboard-subtitle">
                            {notes.filter((n) => n.isPinned).length} pinned · {notes.length} total notes across {totalTagsCount} {totalTagsCount === 1 ? 'tag' : 'tags'}
                        </p>
                    </div>

                    {/* Desktop Search + New Note */}
                    <div className="d-none d-md-flex align-items-center gap-2">
                        <div className="editorial-search-wrap">
                            <i className="fas fa-search editorial-search-icon"></i>
                            <input
                                type="text"
                                className="form-control editorial-search-input"
                                placeholder="Search notes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="editorial-search-clear"
                                    onClick={() => setSearchQuery("")}
                                    title="Clear search"
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            )}
                        </div>
                        <button
                            type="button"
                            className="btn btn-rgb-flow rounded-pill px-4 py-2 text-nowrap shadow-sm"
                            onClick={openAddModal}
                        >
                            <i className="fas fa-plus me-2"></i>New Note
                        </button>
                    </div>
                </div>

                {/* Mobile Search + Sort Row */}
                <div className="d-flex d-md-none align-items-center gap-2 mb-3">
                    <div className="editorial-search-wrap flex-grow-1">
                        <i className="fas fa-search editorial-search-icon"></i>
                        <input
                            type="text"
                            className="form-control editorial-search-input"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className="editorial-search-clear"
                                onClick={() => setSearchQuery("")}
                                title="Clear search"
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        )}
                    </div>
                    <select
                        className="form-select editorial-sort-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort notes"
                    >
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="title">A-Z</option>
                    </select>
                </div>

                {/* Tag Pills + Desktop Sort Row */}
                <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
                    <div className="tag-filter-strip d-flex flex-nowrap flex-md-wrap gap-2 pb-1">
                        {availableTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                className={`editorial-tag-pill font-mono text-nowrap ${selectedTag === tag ? 'active' : ''}`}
                                onClick={() => setSelectedTag(tag)}
                            >
                                {tag === "All" ? "All Notes" : `#${tag}`}
                            </button>
                        ))}
                    </div>

                    <div className="d-none d-md-block flex-shrink-0">
                        <select
                            className="form-select editorial-sort-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            aria-label="Sort notes"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="title">Title (A-Z)</option>
                        </select>
                    </div>
                </div>

                {/* Loading Skeletons */}
                {loadingNotes ? (
                    <div className="row g-3 g-md-4">
                        {[1, 2, 3, 4].map((idx) => (
                            <div key={idx} className="col-md-6">
                                <div className="p-4" style={{ borderRadius: "16px", backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
                                    <div className="skeleton-shimmer mb-3" style={{ height: "24px", width: "55%" }}></div>
                                    <div className="skeleton-shimmer mb-2" style={{ height: "14px", width: "100%" }}></div>
                                    <div className="skeleton-shimmer mb-4" style={{ height: "14px", width: "70%" }}></div>
                                    <div className="skeleton-shimmer" style={{ height: "18px", width: "30%" }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : notesError && notes.length === 0 ? (
                    <div className="text-center py-5 px-3" style={{ borderRadius: "16px", backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
                        <i className="fas fa-wifi fa-3x mb-3 text-muted opacity-50"></i>
                        <h4 className="font-serif fw-bold">Unable to load notes</h4>
                        <p className="text-muted mb-3">The server took too long to respond. Please try again.</p>
                        <button type="button" className="btn btn-editorial rounded-pill px-4" onClick={getNotes}>
                            <i className="fas fa-sync-alt me-2"></i>Retry
                        </button>
                    </div>
                ) : filteredNotes.length === 0 ? (
                    <div className="text-center py-5 px-3" style={{ borderRadius: "16px", backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
                        <i className="fas fa-book-open fa-3x mb-3 text-muted opacity-50"></i>
                        <h4 className="font-serif fw-bold">
                            {notes.length === 0 ? "No notes yet!" : "No matching notes found"}
                        </h4>
                        <p className="text-muted mb-3">
                            {notes.length === 0
                                ? "Tap '+ New Note' to capture your first thought."
                                : "Try adjusting your search or tag filter."}
                        </p>
                        {notes.length === 0 && (
                            <button type="button" className="btn btn-editorial rounded-pill px-4" onClick={openAddModal}>
                                <i className="fas fa-plus me-2"></i>New Note
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {pinnedNotes.length > 0 && (
                            <div className="mb-4">
                                <h6 className="eyebrow-label mb-3">
                                    <i className="fas fa-thumbtack me-2"></i>Pinned
                                </h6>
                                <div className="row g-3 g-md-4">
                                    {pinnedNotes.map((n, idx) => (
                                        <Noteitem
                                            key={n._id}
                                            index={idx}
                                            updateNote={updateNote}
                                            viewNote={viewNote}
                                            showAlert={props.showAlert}
                                            note={n}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {otherNotes.length > 0 && (
                            <div>
                                {pinnedNotes.length > 0 && (
                                    <h6 className="text-uppercase text-muted fw-bold small mb-3" style={{ letterSpacing: "0.08em", fontSize: "0.72rem" }}>
                                        All Other Notes
                                    </h6>
                                )}
                                <div className="row g-3 g-md-4">
                                    {otherNotes.map((n, idx) => (
                                        <Noteitem
                                            key={n._id}
                                            index={idx}
                                            updateNote={updateNote}
                                            viewNote={viewNote}
                                            showAlert={props.showAlert}
                                            note={n}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Mobile Floating Action Button */}
            <button
                type="button"
                className="btn btn-rgb-flow rounded-pill mobile-fab d-md-none shadow-lg"
                onClick={openAddModal}
            >
                <i className="fas fa-plus me-2"></i>New Note
            </button>

            {/* Active Reminder Alarm Popup */}
            <AlarmModal
                note={activeAlarmNote}
                onDismiss={dismissReminder}
                onSnooze={snoozeReminder}
            />

            <style>{`
                .home-rgb-glow {
                    position: absolute;
                    top: -24px;
                    left: 0;
                    width: 280px;
                    height: 110px;
                    background: radial-gradient(circle, rgba(147, 51, 234, 0.16), rgba(14, 165, 233, 0.08), transparent 70%);
                    filter: blur(26px);
                    pointer-events: none;
                    z-index: -1;
                }
                .dashboard-heading {
                    font-size: 2rem;
                    color: var(--text-primary);
                    letter-spacing: -0.02em;
                }
                .dashboard-subtitle {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                }
                .editorial-search-wrap {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .editorial-search-icon {
                    position: absolute;
                    left: 14px;
                    color: var(--text-muted);
                    font-size: 0.85rem;
                    pointer-events: none;
                }
                .editorial-search-input {
                    border-radius: 50px;
                    padding: 8px 34px 8px 36px;
                    font-size: 0.88rem;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    color: var(--text-primary);
                    min-width: 220px;
                }
                .editorial-search-input:focus {
                    border-color: rgb(147, 51, 234);
                    box-shadow: 0 0 0 3px rgba(147, 51, 234, 0.14);
                }
                .editorial-search-clear {
                    position: absolute;
                    right: 10px;
                    background: transparent;
                    border: none;
                    color: var(--text-muted);
                    font-size: 0.8rem;
                    padding: 2px 6px;
                }
                .editorial-sort-select {
                    border-radius: 50px;
                    font-size: 0.82rem;
                    font-weight: 500;
                    padding: 7px 32px 7px 14px;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    color: var(--text-primary);
                    width: auto;
                }
                .editorial-tag-pill {
                    padding: 6px 14px;
                    border-radius: 50px;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                    color: var(--text-muted);
                    font-size: 0.78rem;
                    font-weight: 500;
                    transition: all 0.2s ease;
                }
                .editorial-tag-pill:hover {
                    color: var(--text-primary);
                    background-color: var(--bg-pill);
                }
                .editorial-tag-pill.active {
                    background-color: var(--active-pill-bg);
                    border-color: var(--active-pill-bg);
                    color: var(--active-pill-text);
                    font-weight: 600;
                }
                .tag-filter-strip {
                    overflow-x: auto;
                    scrollbar-width: none;
                }
                .tag-filter-strip::-webkit-scrollbar {
                    display: none;
                }
                .editorial-modal {
                    border-radius: 18px;
                    border: 1px solid var(--border-subtle);
                    background-color: var(--bg-surface);
                }
                .note-tag-badge {
                    background-color: var(--bg-pill);
                    color: var(--text-muted);
                    border-radius: 50px;
                    padding: 3px 10px;
                    font-size: 0.74rem;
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
                    transition: transform 0.2s ease;
                }
                .color-dot-btn:hover { transform: scale(1.12); }
                .color-dot-btn.active {
                    border-color: var(--text-primary);
                    box-shadow: 0 0 0 2px rgba(194, 65, 12, 0.25);
                }
                .mobile-fab {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 1020;
                    padding: 11px 20px;
                    font-size: 0.92rem;
                    box-shadow: 0 6px 18px rgba(129, 140, 248, 0.25) !important;
                }
                @media (max-width: 767px) {
                    .home-rgb-glow {
                    position: absolute;
                    top: -24px;
                    left: 0;
                    width: 280px;
                    height: 110px;
                    background: radial-gradient(circle, rgba(147, 51, 234, 0.16), rgba(14, 165, 233, 0.08), transparent 70%);
                    filter: blur(26px);
                    pointer-events: none;
                    z-index: -1;
                }
                .dashboard-heading { font-size: 1.65rem; }
                    .editorial-search-input { min-width: 0; width: 100%; }
                }
            `}</style>
        </>
    );
};

export default Notes;
