export interface RFQItem {
  LIFNR: string;
  EBELN: string;
  EKOTX: string;
  BEDAT: string;
  EBELP: string;
  MATNR: string;
  MAKTX: string;
  MEINS: string;
  LFDAT: string;
  WAERS: string;
}

export interface RFQResponse {
  status: string;
  message: string;
  data: RFQItem[];
}
