import { SearchCriteria } from '../types/transaction';
import { downloadFrom, ENDPOINTS } from './apiClient';

export class ExportService {
  static async exportTransactions(criteria: SearchCriteria, format: 'csv' | 'xlsx' | 'txt'): Promise<void> {
    try {
      const params = {
        msisdn: criteria.msisdn,
        fromDate: criteria.startDate,
        toDate: criteria.endDate,
        format: format
      };

      const fallbackName = `transactions_${criteria.msisdn}_${criteria.startDate}_${criteria.endDate}.${format}`;

      await downloadFrom(ENDPOINTS.statementsExport, {
        params,
        fallbackName
      });
    } catch (error) {
      console.error(`Error exporting transactions as ${format}:`, error);
      throw new Error(`Failed to export transactions as ${format.toUpperCase()}. Please try again.`);
    }
  }

  static async downloadCSV(criteria: SearchCriteria): Promise<void> {
    return this.exportTransactions(criteria, 'csv');
  }

  static async downloadExcel(criteria: SearchCriteria): Promise<void> {
    return this.exportTransactions(criteria, 'xlsx');
  }

  static async downloadPDF(criteria: SearchCriteria): Promise<void> {
    return this.exportTransactions(criteria, 'txt');
  }
}