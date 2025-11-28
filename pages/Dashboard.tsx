import React, { useMemo } from 'react';
import { useApp } from '../App';
import { Card } from '../components/UI';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Wallet, AlertTriangle } from 'lucide-react';
import { CATEGORIES } from '../constants';

const Dashboard: React.FC = () => {
  const { state } = useApp();
  const { profile, transactions, budgets, goals } = state;

  const currency = profile.currencySymbol;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const today = new Date().getDate();
  const daysRemaining = daysInMonth - today + 1; // inclusive of today

  const monthTransactions = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const totalSpent = monthTransactions.reduce((acc, t) => acc + t.amount, 0);
  const remainingBudget = Math.max(0, profile.monthlyIncome - totalSpent);
  const dailyBudget = remainingBudget / daysRemaining;

  // Chart Data
  const spendingByCategory = useMemo(() => {
    const data = budgets.map(b => {
      const catColor = CATEGORIES.find(c => c.name === b.category)?.color || '#94a3b8';
      return {
        name: b.category,
        value: b.spent,
        limit: b.limit,
        color: catColor
      };
    }).filter(d => d.value > 0);
    return data;
  }, [budgets]);

  const recentTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Hi, {profile.name} 👋</h1>
        <p className="text-slate-500">Here's your financial health for {new Date().toLocaleString('default', { month: 'long' })}.</p>
      </header>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-indigo-600 text-white border-none shadow-indigo-200 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-200 text-sm font-medium mb-1">Available Today</p>
              <h2 className="text-4xl font-bold">{currency}{Math.floor(dailyBudget).toLocaleString()}</h2>
            </div>
            <div className="p-2 bg-indigo-500 rounded-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 text-indigo-200 text-xs">
            {currency}{remainingBudget.toLocaleString()} remaining for {daysRemaining} days
          </div>
        </Card>

        <Card className="p-6">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">Monthly Spent</p>
              <h2 className="text-3xl font-bold text-slate-800">{currency}{totalSpent.toLocaleString()}</h2>
            </div>
            <div className="p-2 bg-rose-50 rounded-lg">
              <ArrowDownRight className="w-6 h-6 text-rose-500" />
            </div>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
             <div 
               className={`h-full rounded-full ${totalSpent > profile.monthlyIncome ? 'bg-rose-500' : 'bg-indigo-500'}`} 
               style={{ width: `${Math.min(100, (totalSpent / profile.monthlyIncome) * 100)}%` }} 
             />
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {Math.round((totalSpent / profile.monthlyIncome) * 100)}% of income used
          </p>
        </Card>

        <Card className="p-6">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">Savings Goal Progress</p>
              <h2 className="text-3xl font-bold text-slate-800">
                {goals.length > 0 ? `${Math.round((goals.reduce((a,c) => a+c.currentAmount,0) / Math.max(1, goals.reduce((a,c) => a+c.targetAmount,0))) * 100)}%` : '0%'}
              </h2>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <ArrowUpRight className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {goals.slice(0, 3).map(g => (
              <div key={g.id} className="text-xs px-2 py-1 bg-slate-50 rounded border border-slate-100 whitespace-nowrap">
                {g.name}: {currency}{g.currentAmount}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Spending Breakdown */}
        <Card className="p-6 flex flex-col min-h-[300px]">
          <h3 className="font-bold text-lg text-slate-800 mb-4">Spending by Category</h3>
          {spendingByCategory.length > 0 ? (
            <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={spendingByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {spendingByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${currency}${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
             <div className="flex-1 flex items-center justify-center text-slate-400">No data yet</div>
          )}
          <div className="grid grid-cols-2 gap-2 mt-4">
            {spendingByCategory.slice(0, 4).map(cat => (
              <div key={cat.name} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 rounded-full" style={{backgroundColor: cat.color}} />
                <span className="text-slate-600 truncate">{cat.name}</span>
                <span className="ml-auto font-medium">{currency}{cat.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Budget Status */}
        <Card className="p-6">
          <h3 className="font-bold text-lg text-slate-800 mb-4">Budget Health</h3>
          <div className="space-y-4">
            {budgets.filter(b => b.spent > 0).sort((a,b) => (b.spent/b.limit) - (a.spent/a.limit)).slice(0, 5).map(budget => {
               const percentage = Math.min(100, (budget.spent / budget.limit) * 100);
               const isOver = percentage >= 100;
               const isNear = percentage >= 80 && !isOver;
               
               return (
                 <div key={budget.category}>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="font-medium text-slate-700">{budget.category}</span>
                     <span className={`${isOver ? 'text-rose-500' : 'text-slate-500'}`}>
                       {currency}{budget.spent.toLocaleString()} / {currency}{budget.limit.toLocaleString()}
                     </span>
                   </div>
                   <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                     <div 
                        className={`h-full rounded-full ${isOver ? 'bg-rose-500' : isNear ? 'bg-amber-400' : 'bg-emerald-500'}`}
                        style={{ width: `${percentage}%` }}
                     />
                   </div>
                   {isOver && <div className="text-[10px] text-rose-500 flex items-center mt-1"><AlertTriangle className="w-3 h-3 mr-1" /> Over budget</div>}
                 </div>
               );
            })}
            {budgets.filter(b => b.spent > 0).length === 0 && (
              <div className="text-center text-slate-400 py-8">Start spending to see budget analysis</div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-800 mb-4">Recent Activity</h3>
        <div className="divide-y divide-slate-100">
          {recentTransactions.length > 0 ? recentTransactions.map(t => (
            <div key={t.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                   CATEGORIES.find(c => c.name === t.category)?.type === 'Wants' ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-500'
                 }`}>
                   {t.category[0]}
                 </div>
                 <div>
                   <p className="font-medium text-slate-800">{t.category}</p>
                   <p className="text-xs text-slate-400">{t.note || new Date(t.date).toLocaleDateString()}</p>
                 </div>
              </div>
              <span className="font-bold text-slate-800">-{currency}{t.amount.toLocaleString()}</span>
            </div>
          )) : (
            <div className="text-center text-slate-400 py-4">No transactions yet</div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
