'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import type { Transaction, TransactionType, TransactionCategory, TransactionMethod } from '../../types';

const CATEGORIES: Record<TransactionType, TransactionCategory[]> = {
  income: ['Salary', 'Freelance', 'Investments'],
  expense: ['Food', 'Rent', 'Utilities', 'Entertainment', 'Other'],
};

const METHODS: TransactionMethod[] = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer'];

interface TransactionFormProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSubmit: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export function TransactionForm({ transaction, onClose, onSubmit }: TransactionFormProps) {
  const isEditing = !!transaction;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>>({
    defaultValues: {
      description: '',
      amount: 0,
      type: 'expense',
      category: 'Food',
      method: 'Cash',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const selectedType = watch('type');

  useEffect(() => {
    if (transaction) {
      setValue('description', transaction.description);
      setValue('amount', transaction.amount);
      setValue('type', transaction.type);
      setValue('category', transaction.category);
      setValue('method', transaction.method);
      setValue('date', transaction.date);
    } else {
      setValue('description', '');
      setValue('amount', 0);
      setValue('type', 'expense');
      setValue('category', 'Food');
      setValue('method', 'Cash');
      setValue('date', new Date().toISOString().split('T')[0]);
    }
  }, [transaction, setValue]);

  const onFormSubmit = (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    onSubmit(data);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEditing ? 'Edit Transaction' : 'Add Transaction'}
      size="md"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <Input
          label="Description"
          placeholder="e.g. Grocery Store"
          {...register('description', { required: 'Description is required' })}
          error={errors.description?.message}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            {...register('amount', { 
              required: 'Amount is required', 
              valueAsNumber: true,
              min: 0.01 
            })}
            error={errors.amount?.message}
          />
          <Select
            label="Type"
            {...register('type', { required: true })}
            options={[
              { value: 'income', label: 'Income' },
              { value: 'expense', label: 'Expense' },
            ]}
            error={errors.type?.message}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            {...register('category', { required: true })}
            options={CATEGORIES[selectedType].map((c) => ({ value: c, label: c }))}
            error={errors.category?.message}
          />
          <Select
            label="Method"
            {...register('method', { required: true })}
            options={METHODS.map((m) => ({ value: m, label: m }))}
            error={errors.method?.message}
          />
        </div>

        <Input
          label="Date"
          type="date"
          max={new Date().toISOString().split('T')[0]}
          {...register('date', { required: 'Date is required' })}
          error={errors.date?.message}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {isEditing ? 'Save Changes' : 'Add Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}