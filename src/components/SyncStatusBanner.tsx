import { FC } from 'react';

interface SyncStatusBannerProps {
  readonly isOnline: boolean;
  readonly pendingSyncCount: number;
  readonly lastSyncedAt: string | null;
}

export const SyncStatusBanner: FC<SyncStatusBannerProps> = ({
  isOnline,
  pendingSyncCount,
  lastSyncedAt,
}) => {
  return (
    <aside className={`sync-status-banner ${isOnline ? 'online' : 'offline'}`} aria-label="Database Synchronization Status">
      <div className="status-indicator-dot" />
      <span className="status-label">
        {isOnline ? 'Local DB Synchronized' : 'Offline Mode (IndexedDB Active)'}
      </span>
      {pendingSyncCount > 0 && (
        <span className="pending-badge">{pendingSyncCount} mutations pending upload</span>
      )}
      {lastSyncedAt && <span className="last-sync-time">Last sync: {lastSyncedAt}</span>}
    </aside>
  );
};
