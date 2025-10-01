import React, { useState } from 'react';
import { Search, Calendar } from 'lucide-react';
// import { TableVirtuoso } from 'react-virtuoso';
import { SearchCriteria } from '../types/transaction';
import { useToast } from '../hooks/useToast';
import { ENDPOINTS, getJSON, downloadFrom } from '../services/apiClient';
import { TransactionTable } from './TransactionTable';

interface SearchFormProps {
  onSearch: (criteria: SearchCriteria) => void;
  isLoading: boolean;
}

interface Column {
  dataKey: string;
  label: string;
  width: number;
  numeric?: boolean;
}

interface TableRow {
  [key: string]: any;
}

function toTitle(key: string): string {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^\w/, (c) => c.toUpperCase());
}

function download(filename: string, text: string): void {
  const element = document.createElement('a');
  const file = new Blob([text], { type: 'text/plain' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  URL.revokeObjectURL(element.href);
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  // Shale green color for button
  const shaleGreen = 'bg-[#4E6E5D] hover:bg-[#3e594a] focus:ring-[#4E6E5D]';
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [columns, setColumns] = useState<Column[]>([]);
  const [dataRows, setDataRows] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchId, setSearchId] = useState<string>('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(dataRows.length / pageSize));
  const paginatedRows = dataRows.slice((page - 1) * pageSize, page * pageSize);

  // Always generate a unique searchId for each search
  async function fetchStatements(): Promise<void> {
    if (!query.trim()) {
      const msg = 'Please enter an MSISDN (e.g. 263771234567).';
      setError(msg);
      notify(msg, 'warning');
      return;
    }

    // Generate unique searchId
    const currentSearchId = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    setSearchId(currentSearchId);

    // Clear previous results and errors
    setDataRows([]);
    setColumns([]);
    setError('');
    setLoading(true);

    try {
      const today = new Date();
      const toStr = dateTo || today.toISOString().slice(0, 10);
      const fromStr = dateFrom || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);

      // Always send searchId with every request
      const res = await getJSON(ENDPOINTS.statements, {
        msisdn: query.trim(),
        fromDate: fromStr,
        toDate: toStr,
        format: 'json',
        searchId: currentSearchId, // Always send searchId
      });

      // Only update UI if response searchId matches the latest searchId
      if (!res || res.searchId !== currentSearchId) return;

      let newColumns: Column[] = [];
      let newRows: TableRow[] = [];

      if (res && Array.isArray(res.rows) && Array.isArray(res.columns)) {
        newColumns = res.columns;
        newRows = res.rows;
      } else if (Array.isArray(res)) {
        newRows = res;
        const keys = res.length ? Object.keys(res[0]) : [];
        newColumns = keys.map((k) => ({ dataKey: k, label: toTitle(k), width: 120 }));
      } else if (res && typeof res === 'object' && Array.isArray(res.data)) {
        newRows = res.data;
        const keys = newRows.length ? Object.keys(newRows[0]) : [];
        newColumns = keys.map((k) => ({ dataKey: k, label: toTitle(k), width: 120 }));
      } else if (res && typeof res === 'object' && Array.isArray(res.records)) {
        newRows = res.records;
        const keys = newRows.length ? Object.keys(newRows[0]) : [];
        newColumns = keys.map((k) => ({ dataKey: k, label: toTitle(k), width: 120 }));
      } else {
        throw new Error('Unexpected API response.');
      }

      setColumns(newColumns);
      setDataRows(newRows);

      // Call the parent onSearch with the criteria
      onSearch({
        msisdn: query.trim(),
        startDate: fromStr,
        endDate: toStr
      });
    } catch (e) {
      const msg = (e as Error).message || 'Failed to load statements.';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  }

  // For exports, always send searchId and check response if possible
  const handleDownload = async (format: string): Promise<void> => {
    try {
      if (!query.trim()) {
        exportData(format);
        return;
      }

      setLoading(true);
      setError('');

      const today = new Date();
      const toStr = dateTo || today.toISOString().slice(0, 10);
      const fromStr = dateFrom || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);

      // Use the current searchId or generate a new one if missing
      const currentSearchId = searchId || `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      setSearchId(currentSearchId);

      const response = await downloadFrom(ENDPOINTS.statementsExport, {
        params: {
          msisdn: query.trim(),
          fromDate: fromStr,
          toDate: toStr,
          format,
          searchId: currentSearchId, // Always send searchId
        },
        fallbackName: `statement_${query.trim()}_${fromStr}_${toStr}.${format}`,
      });

      // If backend returns searchId in response, check it
      if (response && response.searchId && response.searchId !== currentSearchId) {
        setError('Mismatched export response. Please try again.');
        notify('Export failed due to mismatched search session.', 'error');
        return;
      }

      notify(`Download started (${format.toUpperCase()})`, 'success');
    } catch (e) {
      try {
        exportData(format);
        notify(`Server download failed. Exported ${format.toUpperCase()} locally.`, 'warning');
      } catch (_) {
        const msg = (e as Error).message || 'Failed to download file.';
        setError(msg);
        notify(msg, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const exportData = (type: string): void => {
    const today = new Date();
    const toStr = dateTo || today.toISOString().slice(0, 10);
    const fromStr = dateFrom || new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
    const acc = query.trim() || 'noaccount';
    const data = filtered;
    const json = JSON.stringify(data, null, 2);

    switch (type) {
      case 'json':
        download(`statement_${acc}_${fromStr}_${toStr}.json`, json);
        break;
      case 'csv': {
        const headers = columns.map(c => c.label).join(',');
        const lines = data.map(r => columns.map(c => JSON.stringify(r[c.dataKey] ?? '')).join(','));
        download(`statement_${acc}_${fromStr}_${toStr}.csv`, [headers, ...lines].join('\n'));
        break;
      }
      case 'txt':
        download(`statement_${acc}_${fromStr}_${toStr}.txt`, data.map(d => JSON.stringify(d)).join('\n'));
        break;
      case 'xml': {
        const xml = '<rows>' + data.map(d => '<row>' + columns.map(c => `<${c.dataKey}>${String(d[c.dataKey])}</${c.dataKey}>`).join('') + '</row>').join('') + '</rows>';
        download(`statement_${acc}_${fromStr}_${toStr}.xml`, xml);
        break;
      }
      case 'xlsx':
      case 'docx':
        throw new Error(`${type.toUpperCase()} export requires server download`);
      default:
        throw new Error(`Unsupported export format: ${type}`);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Search Card */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Search Transactions</h2>
        <form onSubmit={(e) => { e.preventDefault(); fetchStatements(); }} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label htmlFor="msisdn" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Account Number
              </label>
              <input
                id="msisdn"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') fetchStatements(); }}
                placeholder="Enter account number"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4E6E5D] focus:border-[#4E6E5D]"
                required
              />
            </div>
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date
              </label>
              <div className="relative">
                <input
                  id="startDate"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#4E6E5D] focus:border-[#4E6E5D]"
                />
                <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                End Date
              </label>
              <div className="relative">
                <input
                  id="endDate"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#4E6E5D] focus:border-[#4E6E5D]"
                />
                <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className={`w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${shaleGreen} disabled:opacity-50 disabled:cursor-not-allowed transition-colors h-[42px]`}
                style={{ minHeight: '42px' }}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Search className="w-4 h-4 mr-2" />
                )}
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
          {/* Download buttons removed, now handled in TransactionTable */}
        </form>
        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}
      </div>

      {/* Results Card */}
      {dataRows.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-300 dark:border-gray-700 p-4 flex flex-col w-full max-w-full overflow-x-auto">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-2">
            <h3 className="text-md font-semibold text-gray-900 dark:text-white">
              Results ({dataRows.length} records)
            </h3>
            <div className="flex flex-row flex-wrap gap-2 items-center justify-end">
              <button
                className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium disabled:opacity-50"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Page {page} of {totalPages}
              </span>
              <button
                className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium disabled:opacity-50"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
          <div className="border border-gray-200 dark:border-gray-700 rounded-md overflow-x-auto flex-1 min-w-0" style={{ height: 400 }}>
            <TransactionTable transactions={paginatedRows} onExport={handleDownload} />
          </div>
        </div>
      )}
    </div>
  );
}
