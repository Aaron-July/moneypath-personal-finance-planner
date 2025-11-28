import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { Card, Button, Input, Select } from '../components/UI';
import { generateDefaultBudgets } from '../services/storageService';
import { CheckCircle2, ChevronRight, Coins, ShieldCheck, TrendingUp } from 'lucide-react';

const Onboarding: React.FC = () => {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    name: '',
    income: '',
    fixed: '',
    risk: 'Moderate',
    currency: '¥'
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else finishOnboarding();
  };

  const finishOnboarding = () => {
    const monthlyIncome = parseFloat(formData.income) || 0;
    const fixedExpenses = parseFloat(formData.fixed) || 0;

    dispatch({
      type: 'UPDATE_PROFILE',
      payload: {
        name: formData.name,
        monthlyIncome,
        fixedExpenses,
        riskProfile: formData.risk as any,
        currencySymbol: formData.currency,
        onboardingComplete: true
      }
    });

    // Generate default budgets
    const budgets = generateDefaultBudgets(monthlyIncome);
    dispatch({ type: 'SET_BUDGETS', payload: budgets });

    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-indigo-50/50">
      <Card className="w-full max-w-md p-8 shadow-xl">
        <div className="mb-8">
          <div className="flex gap-2 mb-4 justify-center">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i <= step ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-200'}`} />
            ))}
          </div>
          <h2 className="text-2xl font-bold text-center text-slate-800">
            {step === 1 && "Welcome to MoneyPath"}
            {step === 2 && "Financial Basics"}
            {step === 3 && "Your Strategy"}
          </h2>
          <p className="text-center text-slate-500 mt-2">
            {step === 1 && "Let's set up your personal finance assistant."}
            {step === 2 && "We need a baseline to help you budget."}
            {step === 3 && "How do you handle money?"}
          </p>
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <>
              <Input 
                label="What should we call you?"
                placeholder="e.g. Alex"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                autoFocus
              />
              <Select
                label="Currency"
                value={formData.currency}
                onChange={e => setFormData({...formData, currency: e.target.value})}
              >
                <option value="$">USD ($)</option>
                <option value="¥">JPY (¥)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
              </Select>
            </>
          )}

          {step === 2 && (
            <>
              <Input 
                label="Total Monthly Income (After Tax)"
                type="number"
                placeholder="0"
                value={formData.income}
                onChange={e => setFormData({...formData, income: e.target.value})}
              />
              <Input 
                label="Fixed Monthly Expenses (Rent, Bills)"
                type="number"
                placeholder="0"
                value={formData.fixed}
                onChange={e => setFormData({...formData, fixed: e.target.value})}
              />
              <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg">
                Estimated Discretionary Income: <span className="font-bold text-indigo-600">{formData.currency}{Math.max(0, (parseFloat(formData.income)||0) - (parseFloat(formData.fixed)||0)).toLocaleString()}</span>
              </div>
            </>
          )}

          {step === 3 && (
            <>
               <div className="space-y-3">
                 <label className="text-sm font-medium text-slate-700">Investment Risk Appetite</label>
                 <button 
                  onClick={() => setFormData({...formData, risk: 'Conservative'})}
                  className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 ${formData.risk === 'Conservative' ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
                 >
                   <ShieldCheck className="text-emerald-500" />
                   <div>
                     <div className="font-bold text-slate-800">Conservative</div>
                     <div className="text-xs text-slate-500">Prioritize safety over returns</div>
                   </div>
                 </button>
                 <button 
                  onClick={() => setFormData({...formData, risk: 'Moderate'})}
                  className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 ${formData.risk === 'Moderate' ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
                 >
                   <Coins className="text-blue-500" />
                   <div>
                     <div className="font-bold text-slate-800">Moderate</div>
                     <div className="text-xs text-slate-500">Balanced growth and risk</div>
                   </div>
                 </button>
                 <button 
                  onClick={() => setFormData({...formData, risk: 'Aggressive'})}
                  className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 ${formData.risk === 'Aggressive' ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
                 >
                   <TrendingUp className="text-rose-500" />
                   <div>
                     <div className="font-bold text-slate-800">Aggressive</div>
                     <div className="text-xs text-slate-500">Maximize long-term growth</div>
                   </div>
                 </button>
               </div>
            </>
          )}

          <Button onClick={handleNext} className="w-full flex items-center justify-center gap-2 py-3" disabled={step === 1 && !formData.name}>
            {step === 3 ? 'Get Started' : 'Next Step'}
            {step !== 3 && <ChevronRight className="w-4 h-4" />}
            {step === 3 && <CheckCircle2 className="w-4 h-4" />}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Onboarding;