
import React, { useState } from 'react';
import { useApp } from '../App';
import { Card, Button, Input, Select, Modal } from '../components/UI';
import { Target, Trophy, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Transaction, Goal } from '../types';

const Goals: React.FC = () => {
  const { state, dispatch } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    amount: '',
    type: 'Savings',
    deadline: ''
  });

  // Contribution Modal State
  const [contributionModal, setContributionModal] = useState<{
    isOpen: boolean;
    goalId: string;
    goalName: string;
    amount: string;
    goalType: string;
  }>({ isOpen: false, goalId: '', goalName: '', amount: '', goalType: '' });
  
  const [logTransaction, setLogTransaction] = useState(true);
  const [sourceAccount, setSourceAccount] = useState('Checking Account');

  const handleCreate = () => {
    if (!newGoal.name || !newGoal.amount) return;
    
    dispatch({
      type: 'ADD_GOAL',
      payload: {
        id: uuidv4(),
        name: newGoal.name,
        targetAmount: parseFloat(newGoal.amount),
        currentAmount: 0,
        type: newGoal.type as any,
        deadline: newGoal.deadline,
        color: '#10b981'
      }
    });
    setShowCreate(false);
    setNewGoal({ name: '', amount: '', type: 'Savings', deadline: '' });
  };

  const openContributionModal = (goal: Goal, presetAmount: number) => {
    setContributionModal({
      isOpen: true,
      goalId: goal.id,
      goalName: goal.name,
      amount: presetAmount.toString(),
      goalType: goal.type
    });
    setLogTransaction(true);
    setSourceAccount('Checking Account');
  };

  const confirmContribution = () => {
    const amount = parseFloat(contributionModal.amount);
    if (!amount || amount <= 0) return;

    // 1. Update Goal Progress
    dispatch({
      type: 'UPDATE_GOAL_PROGRESS',
      payload: { id: contributionModal.goalId, amount }
    });

    // 2. Log Transaction if requested
    if (logTransaction) {
      let category = 'Investments';
      let categoryType = 'Savings';
      
      if (contributionModal.goalType === 'Debt') {
          category = 'Debt Repayment';
          categoryType = 'Debt';
      } 
      // Treat savings for purchase as an 'Investment/Savings' outflow until spent
      
      const transaction: Transaction = {
          id: uuidv4(),
          amount: amount,
          category: category,
          categoryType: categoryType as any,
          date: new Date().toISOString().split('T')[0],
          note: `Contribution to goal: ${contributionModal.goalName}`,
          isRecurring: false,
          sourceAccount: sourceAccount
      };
      dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
    }

    setContributionModal({ ...contributionModal, isOpen: false });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Your Goals</h1>
           <p className="text-slate-500">Track your savings and debt payoff progress</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create Goal
        </Button>
      </div>

      {showCreate && (
        <Card className="p-6 bg-slate-50 border-indigo-100 animate-fade-in">
          <h3 className="font-bold text-slate-800 mb-4">Set a New Target</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label="Goal Name" 
              placeholder="e.g. New Laptop" 
              value={newGoal.name}
              onChange={e => setNewGoal({...newGoal, name: e.target.value})}
            />
            <Input 
              label="Target Amount" 
              type="number"
              placeholder="0.00" 
              value={newGoal.amount}
              onChange={e => setNewGoal({...newGoal, amount: e.target.value})}
            />
            <Select
              label="Type"
              value={newGoal.type}
              onChange={e => setNewGoal({...newGoal, type: e.target.value})}
            >
              <option value="Savings">Savings</option>
              <option value="Investing">Investing</option>
              <option value="Debt">Debt Payoff</option>
              <option value="Purchase">Big Purchase</option>
            </Select>
            <Input 
              label="Deadline (Optional)" 
              type="date"
              value={newGoal.deadline}
              onChange={e => setNewGoal({...newGoal, deadline: e.target.value})}
            />
          </div>
          <div className="mt-4 flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Save Goal</Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.goals.map(goal => {
          const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
          
          let monthlyNeeded = 0;
          if (goal.deadline) {
             const monthsLeft = (new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30);
             if (monthsLeft > 0) {
               monthlyNeeded = (goal.targetAmount - goal.currentAmount) / monthsLeft;
             }
          }

          return (
            <Card key={goal.id} className="p-6 flex flex-col justify-between h-full relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
              
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className={`p-2 rounded-lg ${goal.type === 'Debt' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                     {goal.type === 'Debt' ? <TrendingUp className="w-5 h-5 rotate-180" /> : <Target className="w-5 h-5" />}
                  </div>
                  <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded">
                    {Math.round(progress)}%
                  </span>
                </div>
                
                <h3 className="font-bold text-lg text-slate-800">{goal.name}</h3>
                <div className="flex items-baseline gap-1 text-slate-600 mt-1">
                  <span className="font-bold">{state.profile.currencySymbol}{goal.currentAmount.toLocaleString()}</span>
                  <span className="text-sm text-slate-400">/ {state.profile.currencySymbol}{goal.targetAmount.toLocaleString()}</span>
                </div>

                {monthlyNeeded > 0 && progress < 100 && (
                   <div className="mt-3 text-xs text-indigo-600 bg-indigo-50 p-2 rounded border border-indigo-100">
                     Save <strong>{state.profile.currencySymbol}{Math.ceil(monthlyNeeded).toLocaleString()}</strong>/mo to hit target
                   </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => openContributionModal(goal, 100)} 
                  className="flex-1 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
                >
                  + {state.profile.currencySymbol}100
                </button>
                 <button 
                  onClick={() => openContributionModal(goal, 1000)}
                  className="flex-1 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
                >
                  + {state.profile.currencySymbol}1,000
                </button>
              </div>
            </Card>
          );
        })}
        
        {state.goals.length === 0 && !showCreate && (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 rounded-2xl">
            <div className="bg-slate-50 p-4 rounded-full mb-4">
              <Trophy className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-700">No goals yet</h3>
            <p className="text-slate-500 max-w-sm mt-2 mb-6">Setting clear financial targets is the first step to wealth.</p>
            <Button onClick={() => setShowCreate(true)}>Create First Goal</Button>
          </div>
        )}
      </div>

      {/* Contribution Modal */}
      <Modal 
        isOpen={contributionModal.isOpen} 
        onClose={() => setContributionModal({ ...contributionModal, isOpen: false })}
        title="Contribute to Goal"
      >
        <div className="space-y-4">
          <div className="bg-indigo-50 p-4 rounded-xl text-center">
            <p className="text-sm text-indigo-600 mb-1">You are adding to</p>
            <p className="font-bold text-lg text-slate-800">{contributionModal.goalName}</p>
          </div>

          <Input 
            label="Contribution Amount"
            type="number"
            value={contributionModal.amount}
            onChange={(e) => setContributionModal({ ...contributionModal, amount: e.target.value })}
            autoFocus
          />

          <div className="pt-2">
             <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
               <input 
                 type="checkbox" 
                 checked={logTransaction}
                 onChange={(e) => setLogTransaction(e.target.checked)}
                 className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
               />
               <div>
                 <div className="font-medium text-slate-800">Log as Transaction</div>
                 <div className="text-xs text-slate-500">Deduct this amount from your available budget</div>
               </div>
             </label>
          </div>

          {logTransaction && (
            <div className="animate-fade-in">
              <Select 
                label="Source Account" 
                value={sourceAccount}
                onChange={(e) => setSourceAccount(e.target.value)}
              >
                <option value="Checking Account">Checking Account</option>
                <option value="Savings Account">Savings Account</option>
                <option value="Cash">Cash</option>
                <option value="Credit Card">Credit Card</option>
              </Select>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <Button variant="secondary" onClick={() => setContributionModal({ ...contributionModal, isOpen: false })} className="flex-1">
              Cancel
            </Button>
            <Button onClick={confirmContribution} className="flex-1 flex items-center justify-center gap-2">
              Confirm <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Goals;
