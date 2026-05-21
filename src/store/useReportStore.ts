import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FieldReport } from '../services/schemaValidator';

interface ReportStore {
  fieldReports: FieldReport[];
  viewingReportId: string | null;
  isCaptureMode: boolean; // New flag for modal UI state
  setViewingReportId: (id: string | null) => void;
  setCaptureMode: (mode: boolean) => void; // New action
  addReport: (report: FieldReport) => void;
}

export const useReportStore = create<ReportStore>()(
  persist(
    (set) => ({
      fieldReports: [],
      viewingReportId: null,
      isCaptureMode: false,
      setViewingReportId: (id) => set({ viewingReportId: id }),
      setCaptureMode: (mode) => set({ isCaptureMode: mode }),
      addReport: (report) => set((state) => ({ 
        fieldReports: [...state.fieldReports.filter(r => r.id !== report.id), report] 
      })),
    }),
    { name: 'soil-prove-storage' }
  )
);