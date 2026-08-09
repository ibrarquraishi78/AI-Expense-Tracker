import React, { createContext, useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query } from 'firebase/firestore';

export const BudgetContext = createContext();

export const BudgetProvider = ({ children, user }) => {
  const [expenses, setExpenses] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(5000);

  // Har user ka independent collection path
  const expensesCollectionRef = user ? collection(db, "users", user.uid, "expenses") : null;

  useEffect(() => {
    if (!user) return;

    const fetchExpenses = async () => {
      try {
        const q = query(expensesCollectionRef);
        const querySnapshot = await getDocs(q);
        const fetchedExpenses = querySnapshot.docs.map(docItem => ({
          id: docItem.id,
          ...docItem.data()
        }));
        setExpenses(fetchedExpenses);
      } catch (error) {
        console.error("Error fetching expenses: ", error);
      }
    };
    fetchExpenses();
  }, [user]);

  const addExpense = async (expenseInfo) => {
    if (!user) return;
    try {
      const docRef = await addDoc(expensesCollectionRef, {
        amount: Number(expenseInfo.amount),
        category: expenseInfo.category,
        description: expenseInfo.description,
        createdAt: new Date()
      });
      setExpenses([{ id: docRef.id, ...expenseInfo }, ...expenses]);
    } catch (error) {
      console.error("Error adding expense: ", error);
    }
  };

  const deleteExpense = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "expenses", id));
      setExpenses(expenses.filter(exp => exp.id !== id));
    } catch (error) {
      console.error("Error deleting expense: ", error);
    }
  };

  const resetExpenses = async () => {
    if (!user) return;
    try {
      const querySnapshot = await getDocs(expensesCollectionRef);
      const deletePromises = querySnapshot.docs.map((document) => 
        deleteDoc(doc(db, "users", user.uid, "expenses", document.id))
      );
      await Promise.all(deletePromises);
      setExpenses([]);
    } catch (error) {
      console.error("Error resetting expenses: ", error);
    }
  };

  return (
    <BudgetContext.Provider value={{ expenses, addExpense, deleteExpense, resetExpenses, monthlyBudget, setMonthlyBudget }}>
      {children}
    </BudgetContext.Provider>
  );
};