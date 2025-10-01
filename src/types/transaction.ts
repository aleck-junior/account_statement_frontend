export interface Transaction {
  [key: string]: any; // Allow any fields from backend
}

export interface SearchCriteria {
  msisdn: string;
  startDate: string;
  endDate: string;
}