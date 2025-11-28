import React, { useState } from 'react';
import { useApp } from '../App';
import { Card, Button, Input, Select } from '../components/UI';
import { CATEGORIES } from '../constants';
import { parseTransactionFromText } from '../services/geminiService';
import { Mic, Sparkles, Plus, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const Expenses: React.FC = () => {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<'log' | 'list'>('log');
  const [isParsing, setIsParsing] = useState(false);
  const [naturalInput, setNaturalInput] = useState('');
  
  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    note: ''
  });

  const handleAdd = () => {
    if (!form.amount) return;
    
    const amount = parseFloat(form.amount);
    if (isNaN(amount) || amount <= 0) return;

    const categoryObj = CATEGORIES.find(c => c.name === form.category);

    const transaction = {
      id: uuidv4(),
      amount,
      category: form.category,
      categoryType: categoryObj?.type || 'Wants',
      date: form.date,
      note: form.note,
      isRecurring: false
    };

    dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
    setForm({ ...form, amount: '', note: '' });
    setNaturalInput('');
    // Switch to dashboard or list? Let's stay here but show success toast (simplified as alert for now or just UI update)
  };

  const handleAIParse = async () => {
    if (!naturalInput.trim()) return;
    setIsParsing(true);
    const result = await parseTransactionFromText(naturalInput);
    setIsParsing(false);

    if (result) {
      setForm({
        amount: result.amount.toString(),
        category: result.category || 'Other',
        date: result.date || new Date().toISOString().split('T')[0],
        note: result.note || ''
      });
    }
  };

  // Group transactions by date
  const sortedTransactions = [...state.transactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('log')}
          className={`pb-2 font-medium transition-colors ${activeTab === 'log' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
        >
          Log Expense
        </button>
        <button 
          onClick={() => setActiveTab('list')}
          className={`pb-2 font-medium transition-colors ${activeTab === 'list' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}
        >
          History
        </button>
      </div>

      {activeTab === 'log' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
             {/* AI Input */}
             <Card className="p-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none">
               <div className="flex items-center gap-2 mb-3">
                 <Sparkles className="w-5 h-5 text-yellow-300" />
                 <h3 className="font-bold">Magic Entry</h3>
               </div>
               <p className="text-indigo-100 text-sm mb-4">
                 Type casually like "Spent 2500 on dinner yesterday" and we'll fill the form.
               </p>
               <div className="flex gap-2">
                 <input 
                   type="text" 
                   value={naturalInput}
                   onChange={(e) => setNaturalInput(e.target.value)}
                   placeholder="e.g. 1500 taxi to station"
                   className="flex-1 px-4 py-2 rounded-xl text-slate-900 focus:outline-none"
                   onKeyDown={(e) => e.key === 'Enter' && handleAIParse()}
                 />
                 <button 
                   onClick={handleAIParse}
                   disabled={isParsing}
                   className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
                 >
                   {isParsing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Parse'}
                 </button>
               </div>
             </Card>

             {/* Manual Form */}
             <Card className="p-6">
               <h3 className="font-bold text-lg text-slate-800 mb-6">Transaction Details</h3>
               <div className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                   <Input 
                     label="Amount" 
                     type="number" 
                     value={form.amount} 
                     onChange={e => setForm({...form, amount: e.target.value})}
                     placeholder="0.00"
                     autoFocus
                   />
                   <Input 
                     label="Date" 
                     type="date" 
                     value={form.date} 
                     onChange={e => setForm({...form, date: e.target.value})}
                   />
                 </div>
                 
                 <Select 
                   label="Category"
                   value={form.category}
                   onChange={e => setForm({...form, category: e.target.value})}
                 >
                   {CATEGORIES.map(c => (
                     <option key={c.name} value={c.name}>{c.name}</option>
                   ))}
                 </Select>

                 <Input 
                   label="Note (Optional)" 
                   placeholder="What was this for?"
                   value={form.note}
                   onChange={e => setForm({...form, note: e.target.value})}
                 />

                 <Button 
                   onClick={handleAdd} 
                   className="w-full mt-4 flex items-center justify-center gap-2"
                   disabled={!form.amount}
                 >
                   <Plus className="w-5 h-5" />
                   Add Transaction
                 </Button>
               </div>
             </Card>
          </div>

          {/* Quick Categories Sidebar - Visual aid */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Popular Categories</h4>
            {CATEGORIES.slice(0, 6).map(cat => (
              <button
                key={cat.name}
                onClick={() => setForm({...form, category: cat.name})}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between ${form.category === cat.name ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <span>{cat.name}</span>
                <div className="w-3 h-3 rounded-full" style={{backgroundColor: cat.color}} />
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium">Note</th>
                  <th className="p-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 text-slate-600">{new Date(t.date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-sm font-medium">
                        {t.category}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 text-sm">{t.note}</td>
                    <td className="p-4 text-slate-800 font-bold text-right">
                      {state.profile.currencySymbol}{t.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {sortedTransactions.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400">No transactions recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Expenses;
