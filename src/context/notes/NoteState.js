import NoteContext from "./noteContext";
import { useState, useEffect, useCallback, useRef } from "react";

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
    const [user, setUser] = useState(null);
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('inotebook_theme') === 'dark';
    });

    const syncCache = (nextNotes) => {
        try {
            sessionStorage.setItem(NOTES_CACHE_KEY, JSON.stringify(nextNotes));
        } catch {
            // ignore storage quota errors
        }
    };

    useEffect(() => {
        const theme = darkMode ? 'dark' : 'light';
        document.documentElement.setAttribute('data-bs-theme', theme);
        localStorage.setItem('inotebook_theme', theme);
    }, [darkMode]);

    const toggleDarkMode = () => setDarkMode((prev) => !prev);

    const getUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setUser(null);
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
        try {
            sessionStorage.removeItem(NOTES_CACHE_KEY);
        } catch {
            // ignore
        }
    };

    const notesCountRef = useRef(notes.length);
    notesCountRef.current = notes.length;

    // Get all Notes (with 1 automatic retry for serverless cold starts)
    const getNotes = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        if (notesCountRef.current === 0) {
            setLoadingNotes(true);
        }
        setNotesError(false);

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
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
            setNotesError(true);
        } finally {
            setLoadingNotes(false);
        }
    }, [host]);

    // Add a Note
    const addNote = async (title, description, tag, color = "default", isPinned = false) => {
        try {
            const response = await fetch(`${host}/api/notes/addnote`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({ title, description, tag, color, isPinned })
            });
            if (!response.ok) return false;
            const note = await response.json();
            setNotes((prev) => {
                const next = [note, ...prev];
                syncCache(next);
                return next;
            });
            return true;
        } catch (error) {
            console.error("Error adding note:", error);
            return false;
        }
    };

    // Delete a Note
    const deleteNote = async (id) => {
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
            return true;
        } catch (error) {
            console.error("Error deleting note:", error);
            return false;
        }
    };

    // Edit a Note
    const editNote = async (id, title, description, tag, color, isPinned) => {
        try {
            const response = await fetch(`${host}/api/notes/updatenote/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token')
                },
                body: JSON.stringify({ title, description, tag, color, isPinned })
            });
            if (!response.ok) return false;
            const updatedNote = await response.json();
            setNotes((prev) => {
                const next = prev.map((n) => (n._id === id ? updatedNote : n));
                syncCache(next);
                return next;
            });
            return true;
        } catch (error) {
            console.error("Error updating note:", error);
            return false;
        }
    };

    // Toggle Pin
    const togglePin = async (id) => {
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
            console.error("Error toggling pin:", error);
            return null;
        }
    };

    return (
        <NoteContext.Provider value={{
            notes,
            loadingNotes,
            notesError,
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