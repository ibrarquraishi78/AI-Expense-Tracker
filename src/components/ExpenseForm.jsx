import React, { useState, useContext } from 'react';
import { parseExpenseWithGemini } from '../services/gemini';
import { BudgetContext } from '../context/BudgetContext';

const ExpenseForm = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { addExpense } = useContext(BudgetContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    try {
      const parsedData = await parseExpenseWithGemini(input);
      if (parsedData && parsedData.amount) {
        await addExpense({
          amount: parsedData.amount,
          category: parsedData.category || 'General',
          description: parsedData.description || input
        });
        setInput('');
      } else {
        alert("Expense samajh nahi aaya, kripya thoda clear likhein.");
      }
    } catch (error) {
      console.error("Error processing expense:", error);
      alert("Kuch gadbad ho gayi!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-md font-semibold text-gray-700 mb-3 text-center">Smart Add Expense (AI)</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type here... e.g. Aaj doston ke sath cafe me 450 rupey kharch kiye"
          rows="3"
          className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition text-sm shadow-sm disabled:bg-blue-300">
          {loading ? 'AI analyzing...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
};

export default ExpenseForm;