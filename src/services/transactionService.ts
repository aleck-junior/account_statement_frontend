import { getJSON } from './apiClient';
import { Transaction, SearchCriteria } from '../types/transaction';

export class TransactionService {
  static async searchTransactions(criteria: SearchCriteria): Promise<any> {
    try {
      const params = {
        msisdn: criteria.msisdn,
        fromDate: criteria.startDate,
        toDate: criteria.endDate,
        format: 'json'
      };

      const response = await getJSON('/api/fetch', params);
      
      // Return the response exactly as received from backend
      return response;
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      throw error;
    }
  }
}