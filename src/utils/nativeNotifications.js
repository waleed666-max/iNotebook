import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'inotebook_reminders';

// Convert MongoDB _id (hex string) or temp id into a stable positive 32-bit int
const noteIdToInt = (idStr = '') => {
  let hash = 0;
  for (let i = 0; i < idStr.length; i++) {
    hash = ((hash << 5) - hash + idStr.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) || 1;
};

export const isNativeApp = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export const initNotifications = async () => {
  if (isNativeApp()) {
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') {
        await LocalNotifications.requestPermissions();
      }
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Note Reminders & Alarms',
        description: 'Alarms and reminders scheduled for your notes',
        importance: 5, // MAX importance for heads-up + sound
        visibility: 1,
        vibration: true,
      });
    } catch (err) {
      console.warn('Native notification init failed:', err);
    }
    return;
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // ignore
    }
  }
};

export const scheduleNoteReminder = async (note) => {
  if (!note || !note._id) return;
  const notifId = noteIdToInt(note._id);

  if (isNativeApp()) {
    try {
      await LocalNotifications.cancel({ notifications: [{ id: notifId }] });
      if (!note.reminderAt || note.reminderFired) return;
      const fireDate = new Date(note.reminderAt);
      if (fireDate.getTime() <= Date.now()) return;

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: `Reminder: ${note.title}`,
            body: note.description ? note.description.slice(0, 120) : 'Tap to open your note',
            channelId: CHANNEL_ID,
            schedule: {
              at: fireDate,
              allowWhileIdle: true,
            },
            extra: { noteId: note._id },
          },
        ],
      });
    } catch (err) {
      console.warn('Failed to schedule native reminder:', err);
    }
  }
};

export const cancelNoteReminder = async (noteId) => {
  if (!noteId || !isNativeApp()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: noteIdToInt(noteId) }] });
  } catch {
    // ignore
  }
};

export const syncAllNativeReminders = async (notes = []) => {
  if (!isNativeApp()) return;
  for (const n of notes) {
    await scheduleNoteReminder(n);
  }
};

export const showBrowserNotification = (note) => {
  if (isNativeApp()) return;
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(`Reminder: ${note.title}`, {
        body: note.description ? note.description.slice(0, 120) : 'You have a note reminder',
        icon: '/logo192.png',
        tag: `note-reminder-${note._id}`,
      });
    } catch {
      // ignore
    }
  }
};
