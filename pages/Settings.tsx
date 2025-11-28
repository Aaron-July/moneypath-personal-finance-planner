import React from 'react';
import { useApp } from '../App';
import { Card, Button } from '../components/UI';
import { Download, FileText, Database, Settings as SettingsIcon } from 'lucide-react';

const Settings: React.FC = () => {
  const { state } = useApp();

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleExportTransactions = () => {
    const headers = ['Date', 'Category', 'Type', 'Amount', 'Note', 'ID'];
    const rows = state.transactions.map(t => [
      t.date,
      t.category,
      t.categoryType,
      t.amount.toString(),
      `"${(t.note || '').replace(/"/g, '""')}"`, // Escape quotes
      t.id
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    downloadCSV(csvContent, `moneypath_transactions_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportBudgets = () => {
    const headers = ['Category', 'Limit', 'Spent', 'Remaining', 'Percentage Used'];
    const rows = state.budgets.map(b => [
      b.category,
      b.limit.toString(),
      b.spent.toString(),
      (b.limit - b.spent).toString(),
      `${Math.round((b.spent / (b.limit || 1)) * 100)}%`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    downloadCSV(csvContent, `moneypath_budgets_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-slate-400" />
          Settings
        </h1>
        <p className="text-slate-500">Manage your data and preferences.</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-xl">
              <Database className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Export Data</h3>
              <p className="text-slate-500 mb-6 max-w-xl">
                Download your financial data in CSV format for use in spreadsheet software like Excel or Google Sheets.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={handleExportTransactions} className="flex items-center gap-2 justify-center">
                  <FileText className="w-4 h-4" />
                  Export Transactions
                </Button>
                <Button onClick={handleExportBudgets} variant="secondary" className="flex items-center gap-2 justify-center">
                  <FileText className="w-4 h-4" />
                  Export Budgets
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
           <div className="flex items-start gap-4">
             <div className="p-3 bg-slate-50 rounded-xl">
               <Download className="w-6 h-6 text-slate-500" />
             </div>
             <div>
               <h3 className="text-lg font-bold text-slate-800 mb-1">About Data</h3>
               <p className="text-slate-500 text-sm">
                 All data is stored locally on your device's browser storage. Exporting data creates a copy for your personal records. 
                 Clearing your browser cache may remove your MoneyPath data if not backed up.
               </p>
             </div>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;