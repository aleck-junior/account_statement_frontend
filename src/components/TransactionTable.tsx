import React, { useState } from 'react';
import { FileText, FileSpreadsheet, File, Download } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { ArrowUpDown } from 'lucide-react';
import { Transaction } from '../types/transaction';
// import { ExportService } from '../services/exportService';

interface TransactionTableProps {
  transactions: Transaction[];
  searchCriteria?: { msisdn: string; startDate: string; endDate: string };
  onExport?: (format: string) => void;
}

type SortField = string; // Allow sorting by any field from backend
type SortDirection = 'asc' | 'desc';

export function TransactionTable({ transactions, onExport }: TransactionTableProps) {
  const { notify } = useToast();
  const [sortField, setSortField] = useState<SortField>('');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  // const [isExporting, setIsExporting] = useState(false); // No longer used

  // Get column headers from the first transaction if available
  const columns = transactions.length > 0 ? Object.keys(transactions[0]) : [];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedTransactions = [...transactions].sort((a, b) => {
    if (!sortField) return 0;
    
    let aValue: any = a[sortField];
    let bValue: any = b[sortField];

    // Try to detect if it's a date field
    if (typeof aValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(aValue)) {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    } else if (typeof aValue === 'number' || !isNaN(parseFloat(aValue))) {
      // Handle numeric values
      aValue = parseFloat(aValue) || 0;
      bValue = parseFloat(bValue) || 0;
    } else if (typeof aValue === 'string') {
      // Handle string values
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const formatValue = (value: any, key: string) => {
    if (value === null || value === undefined || value === '') return '-';
    
    // Check if it's a numeric field that might be currency
    if ((key.toLowerCase().includes('amount') || key.toLowerCase().includes('balance') || 
         key.toLowerCase().includes('debit') || key.toLowerCase().includes('credit')) && 
        !isNaN(parseFloat(value))) {
      const num = parseFloat(value);
      if (num === 0) return '-';
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(num);
    }
    
    // Check if it's a date field
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
      return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      });
    }
    
    return String(value);
  };

  const getColumnDisplayName = (key: string) => {
    // Convert camelCase or snake_case to Title Case
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase())
      .trim();
  };

  const isNumericColumn = (key: string) => {
    return key.toLowerCase().includes('amount') || 
           key.toLowerCase().includes('balance') || 
           key.toLowerCase().includes('debit') || 
           key.toLowerCase().includes('credit');
  };

  // handleExport is no longer used; export is handled via onExport prop

  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">No transactions found. Use the search form above to find transactions.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-x-auto">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Current Sheet Results ({transactions.length} records)
        </h2>
        <div className="flex flex-row flex-wrap gap-2 items-center justify-end">
          <button
            type="button"
            onClick={() => { onExport && onExport('pdf'); notify('Download started (PDF)', 'success'); }}
            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileText className="w-4 h-4 mr-2" /> PDF
          </button>
          <button
            type="button"
            onClick={() => { onExport && onExport('xlsx'); notify('Download started (Excel)', 'success'); }}
            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" /> Excel
          </button>
          <button
            type="button"
            onClick={() => { onExport && onExport('csv'); notify('Download started (CSV)', 'success'); }}
            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 mr-2" /> CSV
          </button>
          <button
            type="button"
            onClick={() => { onExport && onExport('txt'); notify('Download started (Text)', 'success'); }}
            className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <File className="w-4 h-4 mr-2" /> Text
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto w-full">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  onClick={() => handleSort(column)}
                  className={`px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${isNumericColumn(column) ? 'text-right' : 'text-left'} whitespace-nowrap`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <div className="flex items-center space-x-1">
                    <span>{getColumnDisplayName(column)}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {sortedTransactions.length > 0 ? (
              sortedTransactions.map((transaction, index) => (
                <tr
                  key={transaction.id || index}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  {columns.map((column) => (
                    <td
                      key={column}
                      className={`px-6 py-4 text-sm text-gray-900 dark:text-white ${isNumericColumn(column) ? 'text-right' : 'text-left'} whitespace-pre-line break-words max-w-xs`}
                      style={{ maxWidth: 240, wordBreak: 'break-word', whiteSpace: 'pre-line' }}
                    >
                      {formatValue(transaction[column], column)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                >
                  No results to display
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}