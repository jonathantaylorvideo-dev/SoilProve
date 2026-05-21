import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FieldReport } from '../services/schemaValidator';

interface ReportStore {
  fieldReports: FieldReport[];
  viewingReportId: string | null;
  setViewingReportId: (id: string | null) => void;
  addReport: (report: FieldReport) => void;
}

export const useReportStore = create<ReportStore>()(
  persist(
    (set) => ({
      fieldReports: [],
      viewingReportId: null,
      setViewingReportId: (id) => set({ viewingReportId: id }),
      addReport: (report) => set((state) => ({ 
        fieldReports: [...state.fieldReports.filter(r => r.id !== report.id), report] 
      })),
    }),
    { name: 'soil-prove-storage' }
  )
);