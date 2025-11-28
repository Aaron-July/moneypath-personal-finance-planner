import React, { useState, useMemo } from 'react';
import { Card, Input, Button } from '../components/UI';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertCircle } from 'lucide-react';
import { useApp } from '../App';

const Investments: React.FC = () => {
  const { state } = useApp();
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(5000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(5); // 5% default

  const projectionData = useMemo(() => {
    const data = [];
    let currentBalance = initial;
    const monthlyRate = rate / 100 / 12;

    for (let i = 0; i <= years * 12; i++) {
      if (i % 12 === 0) { // Record yearly data points
        data.push({
          year: `Year ${i / 12}`,
          amount: Math.round(currentBalance),
          invested: initial + (monthly * i)
        });
      }
      currentBalance = (currentBalance + monthly) * (1 + monthlyRate);
    }
    return data;
  }, [initial, monthly, years, rate]);

  const finalAmount = projectionData[projectionData.length - 1].amount;
  const totalInvested = projectionData[projectionData.length - 1].invested;
  const interestEarned = finalAmount - totalInvested;

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="text-emerald-500" />
          Investment Projection
        </h1>
        <p className="text-slate-500">Visualize the power of compound interest.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <Card className="p-6 h-fit">
          <h3 className="font-bold text-slate-800 mb-6">Parameters</h3>
          <div className="space-y-4">
            <Input 
              label={`Starting Amount (${state.profile.currencySymbol})`}
              type="number"
              value={initial}
              onChange={e => setInitial(Number(e.target.value))}
            />
             <Input 
              label={`Monthly Contribution (${state.profile.currencySymbol})`}
              type="number"
              value={monthly}
              onChange={e => setMonthly(Number(e.target.value))}
            />
            <div className="space-y-1">
               <label className="block text-sm font-medium text-slate-700">Duration: {years} Years</label>
               <input 
                 type="range" 
                 min="1" max="50" 
                 value={years} 
                 onChange={e => setYears(Number(e.target.value))}
                 className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
               />
            </div>
             <div className="space-y-1">
               <label className="block text-sm font-medium text-slate-700">Annual Return: {rate}%</label>
               <input 
                 type="range" 
                 min="1" max="15" step="0.5"
                 value={rate} 
                 onChange={e => setRate(Number(e.target.value))}
                 className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
               />
               <p className="text-xs text-slate-400">S&P 500 historically avg ~10%, safer bonds ~3-5%.</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex gap-2 items-start text-xs text-slate-500">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>This is a simulation for educational purposes only and does not predict actual market performance.</p>
            </div>
          </div>
        </Card>

        {/* Results */}
        <div className="lg:col-span-2 space-y-6">
           {/* Summary Cards */}
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-4 bg-indigo-50 border-indigo-100">
                <p className="text-sm text-indigo-600 mb-1">Total Projected Value</p>
                <p className="text-2xl font-bold text-slate-900">{state.profile.currencySymbol}{finalAmount.toLocaleString()}</p>
              </Card>
               <Card className="p-4 bg-slate-50 border-slate-100">
                <p className="text-sm text-slate-500 mb-1">Total Invested</p>
                <p className="text-xl font-bold text-slate-700">{state.profile.currencySymbol}{totalInvested.toLocaleString()}</p>
              </Card>
               <Card className="p-4 bg-emerald-50 border-emerald-100">
                <p className="text-sm text-emerald-600 mb-1">Interest Earned</p>
                <p className="text-xl font-bold text-emerald-700">+{state.profile.currencySymbol}{interestEarned.toLocaleString()}</p>
              </Card>
           </div>

           {/* Chart */}
           <Card className="p-6 h-[400px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={projectionData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" stroke="#94a3b8" tick={{fontSize: 12}} />
                  <YAxis 
                    stroke="#94a3b8" 
                    tick={{fontSize: 12}} 
                    tickFormatter={(val) => `${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
                  />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    formatter={(val: number) => [`${state.profile.currencySymbol}${val.toLocaleString()}`, 'Value']}
                  />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <Area type="monotone" dataKey="amount" stroke="#4f46e5" fillOpacity={1} fill="url(#colorAmount)" />
                  <Area type="monotone" dataKey="invested" stroke="#94a3b8" fill="none" strokeDasharray="5 5" />
               </AreaChart>
             </ResponsiveContainer>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default Investments;
