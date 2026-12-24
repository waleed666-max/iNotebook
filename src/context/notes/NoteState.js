import NoteContext from "./noteContext";
import { useState, useEffect, useCallback, useRef } from "react";
import {
    getCachedNotes,
    setCachedNotes,
    clearOfflineDb,
    getSyncQueue,
    enqueueSyncOp,
    removeSyncOp,
    updateQueuedTempId,
} from "../../utils/offlineDb";
import {
    initNotifications,
    scheduleNoteReminder,
    cancelNoteReminder,
    syncAllNativeReminders,
    registerNativeActionListener,
    showBrowserNotification,
} from "../../utils/nativeNotifications";
import { stopAlarmLoop } from "../../utils/alarmAudio";

const NOTES_CACHE_KEY = 'inotebook_notes_cache';

const NoteState = (props) => {
    const host = process.env.REACT_APP_API_URL || "http://localhost:5000";
    const [notes, setNotes] = useState(() => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return [];
            const cached = sessionStorage.getItem(NOTES_CACHE_KEY);
            return cached ? JSON.parse(cached) : [];
        } catch {
            return [];
        }
    });
    const [loadingNotes, setLoadingNotes] = useState(() => Boolean(localStorage.getItem('token')));
    const [notesError, setNotesError] = useState(false);
    const [isOnline, setIsOnline] = useState(() =>
        typeof navigator !== 'undefined' ? navigator.onLine : true
    );
    const [pendingSyncCount, setPendingSyncCount] = useState(0);
    const [syncing, setSyncing] = useState(false);
    const [activeAlarmNote, setActiveAlarmNote] = useState(null);
    const [user, setUser] = useState(null);
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('inotebook_theme') === 'dark';
    });

    const notesRef = useRef(notes);
    notesRef.current = notes;
    const triggeredInSessionRef = useRef(new Set());

    const syncCache = useCallback((nextNotes) => {
        try {
            sessionStorage.setItem(NOTES_CACHE_KEY, JSON.stringify(nextNotes));
        } catch {
            // ignore
        }
        setCachedNotes(nextNotes);
    }, []);

    // Load IndexedDB cache on mount so offline app startup has notes immediately
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;
        getCachedNotes().then((cached) => {
            if (Array.isArray(cached) && cached.length > 0 && notesRef.current.length === 0) {
                setNotes(cached);
                setLoadingNotes(false);
            }
        });
        getSyncQueue().then((q) => setPendingSyncCount(q.length));
        initNotifications();
    }, []);

    useEffect(() => {
        const theme = darkMode ? 'dark' : 'light';
        document.documentElement.setAttribute('data-bs-theme', theme);
        localStorage.setItem('inotebook_theme', theme);
    }, [darkMode]);

    const toggleDarkMode = () => setDarkMode((prev) => !prev);

    const getUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token || !navigator.onLine) {
            if (!token) setUser(null);
            return;
        }
        try {
            const response = await fetch(`${host}/api/auth/getuser`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': token
                }
            });
            if (response.ok) {
                const json = await response.json();
                setUser(json);
            }
        } catch (error) {
            console.error("Failed to fetch user:", error);
        }
    }, [host]);

    const clearUser = () => {
        setUser(null);
        setNotes([]);
        setNotesError(false);
        setActiveAlarmNote(null);
        setPendingSyncCount(0);
        try {
            sessionStorage.removeItem(NOTES_CACHE_KEY);
        } catch {
            // ignore
        }
        clearOfflineDb();
    };

    const flushSyncQueue = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token || !navigator.onLine) return;
        const queue = await getSyncQueue();
        if (queue.length === 0) {
            setPendingSyncCount(0);
            return;
        }

        setSyncing(true);
        try {
            for (const op of queue) {
                try {
                    if (op.type === 'add') {
                        const res = await fetch(`${host}/api/notes/addnote`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'auth-token': token },
                            body: JSON.stringify(op.payload)
                        });
                        if (res.ok) {
                            const saved = await res.json();
                            await updateQueuedTempId(op.tempId, saved._id);
                            await removeSyncOp(op.qid);
                        }
                    } else if (op.type === 'edit') {
                        if (String(op.id).startsWith('local_')) {
                            await removeSyncOp(op.qid);
                            continue;
                        }
                        const res = await fetch(`${host}/api/notes/updatenote/${op.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', 'auth-token': token },
                            body: JSON.stringify(op.payload)
                        });
                        if (res.ok || res.status === 404) {
                            await removeSyncOp(op.qid);
                        }
                    } else if (op.type === 'delete') {
                        if (String(op.id).startsWith('local_')) {
                            await removeSyncOp(op.qid);
                            continue;
                        }
                        const res = await fetch(`${host}/api/notes/deletenote/${op.id}`, {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json', 'auth-token': token }
                        });
                        if (res.ok || res.status === 404) {
                            await removeSyncOp(op.qid);
                        }
                    } else if (op.type === 'pin') {
                        if (!String(op.id).startsWith('local_')) {
                            await fetch(`${host}/api/notes/togglepin/${op.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', 'auth-token': token }
                            });
                        }
                        await removeSyncOp(op.qid);
                    }
                } catch {
                    // Stop flushing on network error; retry next time online
                    break;
                }
            }
        } finally {
            const remaining = await getSyncQueue();
            setPendingSyncCount(remaining.length);
            setSyncing(false);
        }
    }, [host]);

    // Get all Notes (with offline fallback + 1 retry for serverless cold starts)
    const getNotes = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        if (!navigator.onLine) {
            const cached = await getCachedNotes();
            if (cached.length > 0) setNotes(cached);
            setLoadingNotes(false);
            return;
        }

        if (notesRef.current.length === 0) {
            setLoadingNotes(true);
        }
        setNotesError(false);

        await flushSyncQueue();

        const fetchOnce = async () => {
            const response = await fetch(`${host}/api/notes/fetchallnotes`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': token
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        };

        try {
            let json;
            try {
                json = await fetchOnce();
            } catch {
                await new Promise((r) => setTimeout(r, 700));
                json = await fetchOnce();
            }
            if (Array.isArray(json)) {
                setNotes(json);
                syncCache(json);
                syncAllNativeReminders(json);
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
            const cached = await getCachedNotes();
            if (cached.length > 0) {
                setNotes(cached);
            } else {
                setNotesError(true);
            }
        } finally {
            setLoadingNotes(false);
        }
    }, [host, flushSyncQueue, syncCache]);

    // Listen for online / offline status changes
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            getNotes();
        };
        const handleOffline = () => {
            setIsOnline(false);
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [getNotes]);

    // Add a Note (online or offline queued)
    const addNote = async (title, description, tag, color = "default", isPinned = false, reminderAt = null, reminderTone = "chime") => {
        const payload = {
            title,
            description,
            tag: tag || "General",
            color,
            isPinned,
            reminderAt: reminderAt || null,
            reminderTone: reminderTone || "chime",
        };

        const saveLocally = async () => {
            const tempId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            const localNote = {
                _id: tempId,
                ...payload,
                reminderFired: false,
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                _offlinePending: true,
            };
            await enqueueSyncOp({ type: 'add', tempId, payload });
            const q = await getSyncQueue();
            setPendingSyncCount(q.length);
            setNotes((prev) => {
                const next = [localNote, ...prev];
                syncCache(next);
                return next;
            });
            await scheduleNoteReminder(localNote);
            return true;
        };

        if (!navigator.onLine) {
            return saveLocally();
        }

        try {
            const response = await fetch(`${host}/api/notes/addnote`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify(payload)
            });
            if (!response.ok) return false;
            const note = await response.json();
            setNotes((prev) => {
                const next = [note, ...prev];
                syncCache(next);
                return next;
            });
            await scheduleNoteReminder(note);
            return true;
        } catch (error) {
            console.warn("Offline fallback on addNote:", error);
            return saveLocally();
        }
    };

    // Delete a Note
    const deleteNote = async (id) => {
        const removeLocally = async () => {
            await enqueueSyncOp({ type: 'delete', id });
            const q = await getSyncQueue();
            setPendingSyncCount(q.length);
            setNotes((prev) => {
                const next = prev.filter((note) => note._id !== id);
                syncCache(next);
                return next;
            });
            await cancelNoteReminder(id);
            return true;
        };

        if (!navigator.onLine || String(id).startsWith('local_')) {
            return removeLocally();
        }

        try {
            const response = await fetch(`${host}/api/notes/deletenote/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                }
            });
            if (!response.ok) return false;
            await response.json();
            setNotes((prev) => {
                const next = prev.filter((note) => note._id !== id);
                syncCache(next);
                return next;
            });
            await cancelNoteReminder(id);
            return true;
        } catch (error) {
            console.warn("Offline fallback on deleteNote:", error);
            return removeLocally();
        }
    };

    // Edit a Note
    const editNote = async (id, title, description, tag, color, isPinned, reminderAt, reminderTone, reminderFired) => {
        const payload = { title, description, tag, color, isPinned };
        if (reminderAt !== undefined) payload.reminderAt = reminderAt;
        if (reminderTone !== undefined) payload.reminderTone = reminderTone;
        if (reminderFired !== undefined) payload.reminderFired = reminderFired;

        const updateLocally = async () => {
            await enqueueSyncOp({ type: 'edit', id, payload });
            const q = await getSyncQueue();
            setPendingSyncCount(q.length);
            let updatedLocal = null;
            setNotes((prev) => {
                const next = prev.map((n) => {
                    if (n._id === id) {
                        updatedLocal = { ...n, ...payload, updatedAt: new Date().toISOString() };
                        return updatedLocal;
                    }
                    return n;
                });
                syncCache(next);
                return next;
            });
            if (updatedLocal) await scheduleNoteReminder(updatedLocal);
            return true;
        };

        if (!navigator.onLine || String(id).startsWith('local_')) {
            return updateLocally();
        }

        try {
            const response = await fetch(`${host}/api/notes/updatenote/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify(payload)
            });
            if (!response.ok) return false;
            const updatedNote = await response.json();
            setNotes((prev) => {
                const next = prev.map((n) => (n._id === id ? updatedNote : n));
                syncCache(next);
                return next;
            });
            await scheduleNoteReminder(updatedNote);
            return true;
        } catch (error) {
            console.warn("Offline fallback on editNote:", error);
            return updateLocally();
        }
    };

    // Toggle Pin
    const togglePin = async (id) => {
        const toggleLocally = async () => {
            await enqueueSyncOp({ type: 'pin', id });
            const q = await getSyncQueue();
            setPendingSyncCount(q.length);
            let updatedLocal = null;
            setNotes((prev) => {
                const next = prev.map((n) => {
                    if (n._id === id) {
                        updatedLocal = { ...n, isPinned: !n.isPinned };
                        return updatedLocal;
                    }
                    return n;
                });
                syncCache(next);
                return next;
            });
            return updatedLocal;
        };

        if (!navigator.onLine || String(id).startsWith('local_')) {
            return toggleLocally();
        }

        try {
            const response = await fetch(`${host}/api/notes/togglepin/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                }
            });
            if (!response.ok) return null;
            const updatedNote = await response.json();
            setNotes((prev) => {
                const next = prev.map((n) => (n._id === id ? updatedNote : n));
                syncCache(next);
                return next;
            });
            return updatedNote;
        } catch (error) {
            console.warn("Offline fallback on togglePin:", error);
            return toggleLocally();
        }
    };

    // In-app Reminder Checker (runs every 15s while app is open)
    useEffect(() => {
        const checkDueReminders = () => {
            if (activeAlarmNote) return;
            const now = Date.now();
            const due = notesRef.current.find((n) => {
                if (!n.reminderAt || n.reminderFired) return false;
                const key = `${n._id}_${n.reminderAt}`;
                if (triggeredInSessionRef.current.has(key)) return false;
                return new Date(n.reminderAt).getTime() <= now;
            });
            if (due) {
                const key = `${due._id}_${due.reminderAt}`;
                triggeredInSessionRef.current.add(key);
                setActiveAlarmNote(due);
                showBrowserNotification(due);
            }
        };

        const timer = setInterval(checkDueReminders, 2000);
        checkDueReminders();
        return () => clearInterval(timer);
    }, [notes, activeAlarmNote]);

    const dismissReminder = useCallback(async (note) => {
        stopAlarmLoop();
        setActiveAlarmNote(null);
        await editNote(
            note._id,
            note.title,
            note.description,
            note.tag,
            note.color,
            note.isPinned,
            note.reminderAt,
            note.reminderTone,
            true
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const snoozeReminder = useCallback(async (note, minutes = 10) => {
        stopAlarmLoop();
        setActiveAlarmNote(null);
        const nextTime = new Date(Date.now() + minutes * 60 * 1000).toISOString();
        await editNote(
            note._id,
            note.title,
            note.description,
            note.tag,
            note.color,
            note.isPinned,
            nextTime,
            note.reminderTone,
            false
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Handle Snooze / Dismiss taps from native or Service Worker notifications
    useEffect(() => {
        const handleNotificationAction = (actionId, noteId) => {
            const target = notesRef.current.find((n) => n._id === noteId);
            if (!target) return;
            if (actionId === 'dismiss') {
                dismissReminder(target);
            } else if (actionId === 'snooze') {
                snoozeReminder(target, 10);
            } else {
                setActiveAlarmNote(target);
            }
        };

        const cleanupNative = registerNativeActionListener(handleNotificationAction);

        const handleSwMessage = (event) => {
            if (event?.data?.type === 'REMINDER_NOTIFICATION_ACTION') {
                handleNotificationAction(event.data.action, event.data.noteId);
            }
        };
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', handleSwMessage);
        }

        return () => {
            cleanupNative();
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.removeEventListener('message', handleSwMessage);
            }
        };
    }, [dismissReminder, snoozeReminder]);

    return (
        <NoteContext.Provider value={{
            notes,
            loadingNotes,
            notesError,
            isOnline,
            pendingSyncCount,
            syncing,
            activeAlarmNote,
            dismissReminder,
            snoozeReminder,
            user,
            darkMode,
            toggleDarkMode,
            getUser,
            clearUser,
            addNote,
            deleteNote,
            editNote,
            togglePin,
            getNotes
        }}>
            {props.children}
        </NoteContext.Provider>
    );
};

export default NoteState;
