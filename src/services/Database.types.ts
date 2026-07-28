export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export enum UserRole {
  SystemAdmin = "SystemAdmin",
  Agronomist = "Agronomist",
  FieldOperator = "FieldOperator",
}

export interface Database {
  public: {
    Tables: {
      field_reports: {
        Row: {
          id: string
          created_at: string
          data: Json
          location: string | null
          savings: number | null
          nitrogen_lbs: number | null
        }
        Insert: {
          id: string
          created_at?: string
          data: Json
          location?: string | null
          savings?: number | null
          nitrogen_lbs?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          data?: Json
          location?: string | null
          savings?: number | null
          nitrogen_lbs?: number | null
        }
      }
      fields: {
        Row: {
          id: string
          name: string
          boundary: Json
          metadata: Json | null
          created_at: string
          updated_at: string
        }
        Insert: { id?: string; name: string; boundary: Json; metadata?: Json | null; created_at?: string; updated_at?: string }
        Update: { id?: string; name?: string; boundary?: Json; metadata?: Json | null; created_at?: string; updated_at?: string }
      }
    }
  }
}