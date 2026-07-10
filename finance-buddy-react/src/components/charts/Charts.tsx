import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, BarElement, Title, Tooltip, Legend, Filler);

const COLORS = {
  primary: '#6366f1',
  primaryLight: 'rgba(99, 102, 241, 0.1)',
  income: '#10b981',
  expense: '#ef4444',
  grid: 'rgba(148, 163, 184, 0.1)',
  text: 'rgba(148, 163, 184, 0.7)',
};

interface LineChartProps {
  data: Array<{ date: string; income: number; expense: number; balance: number }>;
  height?: number;
}

export function LineChart({ data, height = 300 }: LineChartProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  const chartData = {
    labels: data.map((d) => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Net Balance',
        data: data.map((d) => d.balance),
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
        fill: true,
        tension: 0.35,
        borderWidth: 3,
        pointRadius: 4,
        pointBackgroundColor: COLORS.primary,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        titleFont: { size: 14, weight: 'bold' as const, family: 'Poppins' },
        bodyFont: { size: 13, family: 'Poppins' },
        callbacks: {
          label: (context: any) => `Balance: $${context.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: COLORS.text, font: { family: 'Poppins', size: 11 } },
      },
      y: {
        grid: { color: COLORS.grid },
        ticks: { 
          color: COLORS.text, 
          font: { family: 'Poppins', size: 11 },
          callback: (value: number | string) => `$${Number(value).toLocaleString()}`,
        },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart' as const,
    },
  };

  return (
    <div className="w-full" style={{ height }}>
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
}

interface DoughnutChartProps {
  data: Array<{ category: string; amount: number; color: string }>;
  height?: number;
}

export function DoughnutChart({ data, height = 300 }: DoughnutChartProps) {
  const chartData = {
    labels: data.map((d) => d.category),
    datasets: [
      {
        data: data.map((d) => d.amount),
        backgroundColor: data.map((d) => d.color),
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: COLORS.text,
          font: { family: 'Poppins', size: 11 },
          padding: 16,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        titleFont: { size: 14, weight: 'bold' as const, family: 'Poppins' },
        bodyFont: { size: 13, family: 'Poppins' },
        callbacks: {
          label: (context: any) => {
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${context.label}: $${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
      easing: 'easeOutQuart' as const,
    },
  };

  if (data.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
        No expense data available
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
}

interface BarChartProps {
  income: number;
  expense: number;
  height?: number;
}

export function BarChart({ income, expense, height = 300 }: BarChartProps) {
  const chartData = {
    labels: ['Income', 'Expenses'],
    datasets: [
      {
        data: [income, expense],
        backgroundColor: [COLORS.income, COLORS.expense],
        borderRadius: 8,
        barThickness: 48,
        maxBarThickness: 60,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        titleFont: { size: 14, weight: 'bold' as const, family: 'Poppins' },
        bodyFont: { size: 13, family: 'Poppins' },
        callbacks: {
          label: (context: any) => `${context.label}: $${context.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: COLORS.text, font: { family: 'Poppins', size: 11 } },
      },
      y: {
        grid: { color: COLORS.grid },
        ticks: { 
          color: COLORS.text, 
          font: { family: 'Poppins', size: 11 },
          callback: (value: number | string) => `$${Number(value).toLocaleString()}`,
        },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart' as const,
    },
  };

  return (
    <div className="w-full" style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}