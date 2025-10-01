import { Transaction } from '../types/transaction';

export class ExportUtils {
  static downloadCSV(transactions: Transaction[], filename: string = 'transactions.csv') {
    const headers = ['Date', 'Description', 'Reference', 'Debit', 'Credit', 'Balance'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        `"${t.description}"`,
        t.reference,
        t.debit || '',
        t.credit || '',
        t.balance
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    this.downloadFile(blob, filename);
  }

  static downloadExcel(transactions: Transaction[], filename: string = 'transactions.xlsx') {
    // For a full Excel implementation, you'd use a library like xlsx or exceljs
    // Here we'll create a simple tab-delimited file that Excel can open
    const headers = ['Date', 'Description', 'Reference', 'Debit', 'Credit', 'Balance'];
    const content = [
      headers.join('\t'),
      ...transactions.map(t => [
        t.date,
        t.description,
        t.reference,
        t.debit || '',
        t.credit || '',
        t.balance
      ].join('\t'))
    ].join('\n');

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    this.downloadFile(blob, filename.replace('.xlsx', '.xls'));
  }

  static downloadPDF(transactions: Transaction[], filename: string = 'transactions.pdf') {
    // For a full PDF implementation, you'd use a library like jsPDF
    // Here we'll create a simple text-based PDF-like format
    let content = 'ZBFH - Transaction Statement\n\n';
    content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    content += 'Date\t\tDescription\t\t\t\tReference\t\tDebit\t\tCredit\t\tBalance\n';
    content += '='.repeat(100) + '\n';
    
    transactions.forEach(t => {
      content += `${t.date}\t\t${t.description.substring(0, 25).padEnd(25)}\t\t${t.reference}\t\t${t.debit || ''}\t\t${t.credit || ''}\t\t${t.balance}\n`;
    });

    const blob = new Blob([content], { type: 'application/pdf' });
    this.downloadFile(blob, filename.replace('.pdf', '.txt'));
  }

  private static downloadFile(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}