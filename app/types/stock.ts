export type StockRow = {
  rowId: string;
  id: number;
  name: string;
  brandName: string;
  category: string;
  specification?: string;
  dosageForm?: string;

  storeAvailable: number;
  dispensaryAvailable: number;

  minExpiry?: string;
  maxExpiry?: string;
  minBatch?: number | string;
  maxBatch?: number | string;

  group: "DRUG" | "NON_DRUG";
};