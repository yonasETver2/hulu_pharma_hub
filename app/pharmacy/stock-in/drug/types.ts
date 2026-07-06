export type Drug = {
  id: number;
  batch_id?: number; // allow undefined from API
  variant_id: number;
  batch_number?: string;

  genericName: string;
  brandName: string;
  category: string;
  type: string;
  dosageForm: string;

  fullData?: any;
};


