import { supabase } from './supabaseClient';

export interface SyncResult {
  success: boolean;
  status: 'synced' | 'queued' | 'error';
  error?: string;
}

/**
 * syncOrchestrator: The Unified Persistence Engine
 * 1. Guarantees Data Sovereignty via Local Storage (The Ledger)
 * 2. Attempts Cloud Sync to Supabase
 * 3. Handles Offline scenarios by queuing records
 */
export async function syncOrchestrator(
  tableName: 'field_reports' | 'fields',
  payload: any
): Promise<SyncResult> {
  const recordId = payload.id || payload.name || `sync_${Date.now()}`;
  
  // 1. DATA SOVEREIGNTY: Commit to Local Storage Ledger immediately
  try {
    const localKey = `soilprove_ledger_${tableName}`;
    const ledger = JSON.parse(localStorage.getItem(localKey) || '[]');
    
    // Perform a local upsert to keep the offline ledger accurate
    const filteredLedger = ledger.filter((item: any) => 
      (payload.id && item.id !== payload.id) || (payload.name && item.name !== payload.name)
    );
    
    localStorage.setItem(localKey, JSON.stringify([...filteredLedger, payload]));
    console.log(`💾 Ledger Verified: ${recordId} committed to local storage.`);
  } catch (e) {
    console.error("❌ Ledger write failed:", e);
  }

  // 2. CONNECTIVITY GUARD
  if (!window.navigator.onLine) {
    console.warn(`📴 Field Offline: Queuing ${recordId} for background sync.`);
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'queued' };
  }

  // 3. CLOUD UPSERT
  if (!supabase) {
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'error', error: 'Supabase client unavailable' };
  }

  try {
    // Specify the conflict target for upsert operations
    // 'fields' uses the unique 'name' as the key, 'field_reports' uses 'id'
    const options = tableName === 'fields' ? { onConflict: 'name' } : { onConflict: 'id' };
    
    const { error } = await supabase.from(tableName).upsert(payload, options);
    
    if (error) {
      console.error(`❌ Supabase Error [${tableName}]:`, error.message);
      addToSyncQueue(tableName, payload);
      return { success: false, status: 'error', error: error.message };
    }

    console.log(`✅ Cloud Grounded: ${recordId} successfully synced to ${tableName}.`);
    return { success: true, status: 'synced' };
  } catch (err: any) {
    console.error(`❌ Persistence Interface Failure:`, err.message);
    addToSyncQueue(tableName, payload);
    return { success: false, status: 'error', error: err.message };
  }
}

/**
 * addToSyncQueue: Maintains a local retry queue for offline persistence
 */
function addToSyncQueue(tableName: string, payload: any) {
  try {
    const queue = JSON.parse(localStorage.getItem('soilprove_sync_queue') || '[]');
    queue.push({ tableName, payload, timestamp: new Date().toISOString() });
    localStorage.setItem('soilprove_sync_queue', JSON.stringify(queue));
  } catch (e) {
    console.error("❌ Failed to update sync queue:", e);
  }
}