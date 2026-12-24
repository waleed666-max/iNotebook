import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'inotebook_alarms_v3';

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
        name: 'Note Alarms & Reminders',
        description: 'High-priority heads-up reminders for your notes',
        importance: 5, // MAX importance -> heads-up banner + sound
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#C2410C',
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

      const bodyText = note.description
        ? note.description.slice(0, 140)
        : 'Tap to view your note';

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: `⏰ ${note.title}`,
            body: bodyText,
            largeBody: bodyText,
            summaryText: 'iNotebook Reminder',
            smallIcon: 'ic_stat_notify',
            iconColor: '#C2410C',
            channelId: CHANNEL_ID,
            autoCancel: true,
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

export const showBrowserNotification = async (note) => {
  const bodyText = note.description
    ? note.description.slice(0, 140)
    : 'You have a note reminder';

  if (isNativeApp()) {
    try {
      const immediateId = noteIdToInt(`${note._id}_now`);
      await LocalNotifications.schedule({
        notifications: [
          {
            id: immediateId,
            title: `⏰ ${note.title}`,
            body: bodyText,
            largeBody: bodyText,
            summaryText: 'iNotebook Reminder',
            smallIcon: 'ic_stat_notify',
            iconColor: '#C2410C',
            channelId: CHANNEL_ID,
            autoCancel: true,
            schedule: {
              at: new Date(Date.now() + 250),
              allowWhileIdle: true,
            },
            extra: { noteId: note._id },
          },
        ],
      });
    } catch {
      // ignore
    }
    return;
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(`⏰ ${note.title}`, {
        body: bodyText,
        icon: '/logo192.png',
        tag: `note-reminder-${note._id}`,
      });
    } catch {
      // ignore
    }
  }
};
