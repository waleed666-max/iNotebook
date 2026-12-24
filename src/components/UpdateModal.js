import React, { useEffect, useState } from 'react';
import { isNativeApp } from '../utils/nativeNotifications';
import { APP_VERSION, VERSION_CHECK_URL, isNewerVersion } from '../utils/appVersion';

const UpdateModal = () => {
  const [updateInfo, setUpdateInfo] = useState(null);

  useEffect(() => {
    if (!isNativeApp() || !navigator.onLine) return;

    const checkUpdate = async () => {
      try {
        const res = await fetch(`${VERSION_CHECK_URL}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.version && data?.apkUrl && isNewerVersion(data.version, APP_VERSION)) {
          setUpdateInfo(data);
        }
      } catch {
        // ignore network errors silently
      }
    };

    const timer = setTimeout(checkUpdate, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!updateInfo) return null;

  return (
    <div className="update-backdrop" role="dialog" aria-modal="true" aria-labelledby="updateModalTitle">
      <div className="update-dialog shadow-lg">
        <div className="update-icon-badge mx-auto mb-3">
          <i className="fas fa-arrow-circle-down"></i>
        </div>
        <div className="eyebrow-label text-center mb-1">Update Available</div>
        <h4 id="updateModalTitle" className="font-serif fw-bold text-center mb-2">
          iNotebook v{updateInfo.version}
        </h4>
        <p className="text-muted text-center small mb-4">
          {updateInfo.notes || 'A new version of iNotebook is ready with improvements and fixes.'}
        </p>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary rounded-pill flex-fill fw-semibold"
            onClick={() => setUpdateInfo(null)}
          >
            Later
          </button>
          <a
            href={updateInfo.apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-editorial rounded-pill flex-fill fw-semibold text-center"
            onClick={() => setUpdateInfo(null)}
          >
            <i className="fas fa-download me-1"></i>Update Now
          </a>
        </div>
      </div>

      <style>{`
        .update-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(18, 17, 16, 0.65);
          backdrop-filter: blur(4px);
          z-index: 2040;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .update-dialog {
          width: 100%;
          max-width: 390px;
          border-radius: 20px;
          background-color: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          padding: 26px 22px 22px;
          animation: fadeSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .update-icon-badge {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background-color: var(--accent);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
        }
      `}</style>
    </div>
  );
};

export default UpdateModal;
