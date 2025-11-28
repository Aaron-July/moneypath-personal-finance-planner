import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppState, Transaction, Goal, Budget, UserProfile } from './types';
import { loadState, saveState } from './services/storageService';
import { INITIAL_STATE } from './constants';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Goals from './pages/Goals';
import Coach from './pages/Coach';
import Investments from './pages/Investments';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';

// Action Types
type Action =
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'ADD_GOAL'; payload: Goal }
  | { type: 'UPDATE_GOAL_PROGRESS'; payload: { id: string; amount: number } }
  | { type: 'SET_BUDGETS'; payload: Budget[] }
  | { type: 'RESET' };

// Reducer
const appReducer = (state: AppState, action: Action): AppState => {
  let newState = state;

  switch (action.type) {
    case 'UPDATE_PROFILE':
      newState = { ...state, profile: { ...state.profile, ...action.payload } };
      break;
    case 'ADD_TRANSACTION':
      // Update transaction list
      const transactions = [...state.transactions, action.payload];
      // Update budget spent amount
      const budgets = state.budgets.map(b => 
        b.category === action.payload.category 
          ? { ...b, spent: b.spent + action.payload.amount }
          : b
      );
      newState = { ...state, transactions, budgets };
      break;
    case 'ADD_GOAL':
      newState = { ...state, goals: [...state.goals, action.payload] };
      break;
    case 'UPDATE_GOAL_PROGRESS':
      newState = {
        ...state,
        goals: state.goals.map(g => 
          g.id === action.payload.id 
            ? { ...g, currentAmount: g.currentAmount + action.payload.amount }
            : g
        )
      };
      break;
    case 'SET_BUDGETS':
      newState = { ...state, budgets: action.payload };
      break;
    case 'RESET':
      newState = INITIAL_STATE as AppState;
      break;
    default:
      return state;
  }
  
  saveState(newState);
  return newState;
};

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({
  state: INITIAL_STATE as AppState,
  dispatch: () => null,
});

export const useApp = () => useContext(AppContext);

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { state } = useApp();
  if (!state.profile.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
};

const App: React.FC = () => {
  // Initialize state lazily from local storage
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE as AppState, loadState);

  // Sync state changes to storage (redundant due to reducer side-effect, but good for safety)
  useEffect(() => {
    saveState(state);
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
            <Route path="/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
            <Route path="/invest" element={<ProtectedRoute><Investments /></ProtectedRoute>} />
            <Route path="/coach" element={<ProtectedRoute><Coach /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          </Routes>
        </Layout>
      </HashRouter>
    </AppContext.Provider>
  );
};

export default App;