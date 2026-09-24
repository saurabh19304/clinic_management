/**
 * Type declarations for medicalHistoryService.js
 * Eliminates the need for @ts-ignore when importing this JS module.
 */
export interface MedicalHistoryItem {
  id?: string;
  _id?: string;
  name?: string;
  label?: string;
  text?: string;
  category_id?: string;
  [key: string]: any;
}

export interface MedicalHistoryChip {
  label: string;
  [key: string]: any;
}

export interface MedicalHistoryService {
  getMostUsed(doctorId: string): Promise<{ data?: any }>;
  getCategories(doctorId: string): Promise<{ data?: any }>;
  searchItems(
    doctorId: string,
    query: string,
    options?: {
      limit_per_category?: number;
      tab?: string;
      patient_id?: number | string;
      [key: string]: any;
    }
  ): Promise<{
    success?: boolean;
    results?: any[];
    results_by_category?: Record<string, any>;
    data?: any;
    [key: string]: any;
  }>;
  createItem(
    doctorId: string,
    payload: {
      name: string;
      chip_label?: string | null;
      category_id?: string | null;
      notes?: string;
      severity?: string | null;
      duration?: string | null;
      secondary?: string | null;
      patient_id?: string | null;
      [key: string]: any;
    }
  ): Promise<any>;
  deleteItem(itemId: string): Promise<any>;
  getChipsForCategory(
    doctorId: string,
    categoryId: string,
    options?: { limit?: number }
  ): Promise<{ chips?: MedicalHistoryChip[] }>;
}

declare const medicalHistoryService: MedicalHistoryService;
export default medicalHistoryService;
