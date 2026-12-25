import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'inotebook_alarms_v3';
const ACTION_TYPE_ID = 'REMINDER_ACTIONS';

let initPromise = null;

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
    if (!initPromise) {
      initPromise = (async () => {
        try {
          const perm = await LocalNotifications.checkPermissions();
          if (perm.display !== 'granted') {
            await LocalNotifications.requestPermissions();
          }
          await LocalNotifications.createChannel({
            id: CHANNEL_ID,
            name: 'Note Alarms & Reminders',
            description: 'High-priority heads-up reminders for your notes',
            importance: 5,
            visibility: 1,
            vibration: true,
            lights: true,
            lightColor: '#C2410C',
          });
          await LocalNotifications.registerActionTypes({
            types: [
              {
                id: ACTION_TYPE_ID,
                actions: [
                  { id: 'snooze', title: 'Snooze 10m', foreground: true },
                  { id: 'dismiss', title: 'Dismiss', foreground: true },
                ],
              },
            ],
          });
          if (typeof LocalNotifications.checkExactNotificationSetting === 'function') {
            const exact = await LocalNotifications.checkExactNotificationSetting();
            if (exact?.exact_alarm && exact.exact_alarm !== 'granted' && typeof LocalNotifications.changeExactNotificationSetting === 'function') {
              await LocalNotifications.changeExactNotificationSetting();
            }
          }
        } catch (err) {
          console.warn('Native notification init failed:', err);
          initPromise = null;
        }
      })();
    }
    return initPromise;
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // ignore
    }
  }
};

const buildNativePayload = (note, fireDate) => {
  const notifId = noteIdToInt(note._id);
  const bodyText = note.description
    ? note.description.slice(0, 140)
    : 'Tap to view your note';

  return {
    id: notifId,
    title: `⏰ ${note.title}`,
    body: bodyText,
    largeBody: bodyText,
    summaryText: 'iNotebook Reminder',
    smallIcon: 'ic_stat_notify',
    iconColor: '#C2410C',
    channelId: CHANNEL_ID,
    actionTypeId: ACTION_TYPE_ID,
    foreground: true,
    exact: true,
    autoCancel: true,
    schedule: {
      at: fireDate,
      allowWhileIdle: true,
    },
    extra: { noteId: note._id },
  };
};

export const scheduleNoteReminder = async (note) => {
  if (!note || !note._id) return;
  const notifId = noteIdToInt(note._id);

  if (isNativeApp()) {
    try {
      await initNotifications();
      await LocalNotifications.cancel({ notifications: [{ id: notifId }] });
      if (!note.reminderAt || note.reminderFired) return;
      const fireDate = new Date(note.reminderAt);
      if (fireDate.getTime() <= Date.now()) return;

      await LocalNotifications.schedule({
        notifications: [buildNativePayload(note, fireDate)],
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

export const registerNativeActionListener = (onAction) => {
  if (!isNativeApp()) return () => {};
  let handlePromise;
  try {
    handlePromise = LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const noteId = event?.notification?.extra?.noteId;
      const actionId = event?.actionId;
      if (noteId) {
        onAction(actionId, noteId);
      }
    });
  } catch {
    return () => {};
  }
  return () => {
    if (handlePromise && typeof handlePromise.then === 'function') {
      handlePromise.then((h) => h.remove()).catch(() => {});
    }
  };
};

export const showBrowserNotification = async (note) => {
  if (isNativeApp()) {
    try {
      await initNotifications();
      const notifId = noteIdToInt(note._id);
      const delivered = await LocalNotifications.getDeliveredNotifications();
      const alreadyShown = delivered?.notifications?.some((n) => n.id === notifId);
      if (alreadyShown) return;

      await LocalNotifications.schedule({
        notifications: [buildNativePayload(note, new Date(Date.now() + 150))],
      });
    } catch {
      // ignore
    }
    return;
  }

  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

  const bodyText = note.description
    ? note.description.slice(0, 140)
    : 'You have a note reminder';

  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(`⏰ ${note.title}`, {
          body: bodyText,
          icon: '/logo192.png',
          badge: '/favicon.png',
          tag: `note-reminder-${note._id}`,
          requireInteraction: true,
          actions: [
            { action: 'snooze', title: 'Snooze 10m' },
            { action: 'dismiss', title: 'Dismiss' },
          ],
          data: { noteId: note._id },
        });
        return;
      }
    } catch {
      // fallback to standard Notification below
    }
  }

  try {
    new Notification(`⏰ ${note.title}`, {
      body: bodyText,
      icon: '/logo192.png',
      tag: `note-reminder-${note._id}`,
    });
  } catch {
    // ignore
  }
};
