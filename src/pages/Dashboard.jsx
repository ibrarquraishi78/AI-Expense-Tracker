import React, { useContext, useState } from 'react';
import { BudgetContext } from '../context/BudgetContext';
import ExpenseForm from '../components/ExpenseForm';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
  const { expenses, deleteExpense, resetExpenses, monthlyBudget, setMonthlyBudget } = useContext(BudgetContext);
  
  const [newBudgetInput, setNewBudgetInput] = useState(monthlyBudget);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  
  const totalSpent = expenses.reduce((total, item) => total + Number(item.amount), 0);
  const remainingBudget = monthlyBudget - totalSpent;
  const isOverBudget = totalSpent > monthlyBudget;

  const categoryTotals = expenses.reduce((acc, curr) => {
    const cat = curr.category || 'Other';
    acc[cat] = (acc[cat] || 0) + Number(curr.amount);
    return acc;
  }, {});

  const chartData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const handleBudgetUpdate = (e) => {
    e.preventDefault();
    if (newBudgetInput > 0) {
      setMonthlyBudget(Number(newBudgetInput));
      setIsEditingBudget(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 font-sans">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* Header Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">AI Expense Manager</h1>
          <p className="text-sm text-slate-500">Smart expense tracking powered by AI</p>
        </div>
        
        {/* Summary Card */}
        <div className={`p-6 rounded-2xl shadow-sm border transition-all text-center ${isOverBudget ? 'bg-red-50 border-red-200 text-red-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}>
          <div className="text-sm font-medium text-slate-600 mb-1">Total Spent</div>
          <div className="text-3xl font-extrabold text-slate-900 mb-4">₹{totalSpent}</div>
          
          {/* Budget Info & Edit */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 py-2 border-t border-b border-slate-200/60 my-3 text-sm">
            {!isEditingBudget ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-600">Monthly Budget: <b className="text-slate-800">₹{monthlyBudget}</b></span>
                <button 
                  onClick={() => setIsEditingBudget(true)}
                  className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-2.5 py-1 rounded-md transition shadow-sm">
                  Edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleBudgetUpdate} className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={newBudgetInput} 
                  onChange={(e) => setNewBudgetInput(e.target.value)}
                  className="border border-slate-300 rounded-lg px-2.5 py-1 w-28 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-md font-medium">Save</button>
                <button type="button" onClick={() => setIsEditingBudget(false)} className="bg-slate-400 hover:bg-slate-500 text-white text-xs px-3 py-1.5 rounded-md font-medium">Cancel</button>
              </form>
            )}
          </div>

          <div className={`font-semibold text-base mt-2 ${isOverBudget ? 'text-red-600' : 'text-emerald-700'}`}>
            {isOverBudget 
              ? `⚠️ Budget exceeded by ₹${Math.abs(remainingBudget)}!` 
              : `💰 Remaining Budget: ₹${remainingBudget}`
            }
          </div>

          {expenses.length > 0 && (
            <button 
              onClick={() => {
                if (window.confirm("Kya aap saare expenses delete karna chahte hain?")) {
                  resetExpenses();
                }
              }}
              className="mt-4 bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-semibold py-1.5 px-3 rounded-lg shadow-sm transition">
              🗑️ Reset All Expenses
            </button>
          )}
        </div>

        {/* Category Breakdown Chart */}
        {expenses.length > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center">
            <h3 className="text-md font-semibold text-slate-700 mb-4">Category Breakdown</h3>
            <div className="w-52 sm:w-60">
              <Doughnut data={chartData} />
            </div>
          </div>
        )}

        {/* Expense Input Form */}
        <ExpenseForm />
        
        {/* Recent Expenses List */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-md font-semibold text-slate-700 mb-4 border-b border-slate-100 pb-2">Recent Expenses</h3>
          {expenses.length === 0 ? (
            <p className="text-slate-400 text-center text-sm py-6">Abhi tak koi expense add nahi kiya gaya hai.</p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
              {expenses.map((exp, index) => (
                <li key={exp.id || index} className="py-3 flex justify-between items-center text-sm">
                  <div className="pr-2 truncate">
                    <span className="font-medium text-slate-800 block">{exp.description}</span>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                      {exp.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-red-600 font-bold">-₹{exp.amount}</span>
                    <button 
                      onClick={() => deleteExpense(exp.id)} 
                      className="text-slate-400 hover:text-red-600 text-xs bg-slate-50 hover:bg-red-50 px-2.5 py-1 rounded-md border border-slate-200 hover:border-red-200 transition">
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;