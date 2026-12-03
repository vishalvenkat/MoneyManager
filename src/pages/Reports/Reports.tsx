import React, { useState, useMemo } from 'react';
import { useTransactions } from '../../context/TransactionContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { MONTHS, QUARTERS, getAvailableYears, filterTransactionsByPeriod } from '../../utils/reportUtils';
import { groupTransactionsByNote, type NoteExpenseShare } from '../../utils/dashboardUtils';
import { Calendar } from 'lucide-react';
import { AnimatedCounter } from '../../components/AnimatedCounter';
import { ScrollReveal } from '../../components/ScrollReveal';
import { usePrivacy } from '../../context/PrivacyContext';
import './Reports.css';

type ReportPeriod = 'month' | 'quarter' | 'year';

export const Reports: React.FC = () => {
  const { transactions } = useTransactions();
  const { isNumbersHidden, formatCurrency } = usePrivacy();

  const now = new Date();
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [selectedQuarter, setSelectedQuarter] = useState<number>(Math.floor(now.getMonth() / 3) + 1);

  // Derive unique years dynamically from user transactions
  const availableYears = useMemo(() => {
    return getAvailableYears(transactions);
  }, [transactions]);

  // Filter transactions based on active period & selected dropdowns
  const filteredTransactions = useMemo(() => {
    return filterTransactionsByPeriod(
      transactions,
      period,
      selectedYear,
      selectedMonth,
      selectedQuarter
    );
  }, [transactions, period, selectedYear, selectedMonth, selectedQuarter]);

  const { totalIncome, totalExpense } = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      if (t.type === 'expense') expense += t.amount;
    });
    return { totalIncome: income, totalExpense: expense };
  }, [filteredTransactions]);

  const { breakdown: expensesByNotes } = useMemo(() => {
    return groupTransactionsByNote(filteredTransactions, 'expense');
  }, [filteredTransactions]);

  const { breakdown: incomeByNotes } = useMemo(() => {
    return groupTransactionsByNote(filteredTransactions, 'income');
  }, [filteredTransactions]);

  const renderBreakdownCard = (
    title: string,
    data: NoteExpenseShare[],
    emptyMessage: string,
    animationBegin: number
  ) => (
    <div className="card breakdown-card">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-container">
        {data.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={260} minWidth={0}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={data.length > 10 ? 1 : 4}
                  dataKey="value"
                  nameKey="name"
                  isAnimationActive={true}
                  animationDuration={950}
                  animationEasing="ease-out"
                  animationBegin={animationBegin}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload as NoteExpenseShare;
                      return (
                        <div
                          style={{
                            backgroundColor: 'var(--card-bg)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            borderRadius: '8px',
                            padding: '0.5rem 0.75rem',
                            boxShadow: 'var(--shadow-md)',
                            fontSize: '0.875rem',
                          }}
                        >
                          <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{item.name}</div>
                          <div>
                            <strong>{formatCurrency(item.value)}</strong> ({item.percentage}%)
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="category-list-mini">
              {data.map(item => (
                <div key={item.id} className="cat-mini-item">
                  <div className="cat-mini-left" title={item.name}>
                    <span className="cat-mini-color" style={{ backgroundColor: item.color }}></span>
                    <span className="cat-mini-name">{item.name}</span>
                  </div>
                  <span className="cat-mini-val">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-chart">{emptyMessage}</div>
        )}
      </div>
    </div>
  );

  const overviewData = [
    { name: 'Income', value: totalIncome, fill: 'var(--success)' },
    { name: 'Expense', value: totalExpense, fill: 'var(--danger)' },
  ];

  const getPeriodTitle = () => {
    if (period === 'month') {
      return `${MONTHS[selectedMonth]} ${selectedYear} Cash Flow Overview`;
    }
    if (period === 'quarter') {
      const qLabel = QUARTERS.find(q => q.value === selectedQuarter)?.label || `Q${selectedQuarter}`;
      return `${qLabel} ${selectedYear} Cash Flow Overview`;
    }
    return `${selectedYear} Annual Cash Flow Overview`;
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1 className="page-title">Reports & Insights</h1>
      </div>

      <div className="reports-header-controls card">
        <div className="period-tabs">
          <button className={`tab-btn ${period === 'month' ? 'active' : ''}`} onClick={() => setPeriod('month')}>Monthly</button>
          <button className={`tab-btn ${period === 'quarter' ? 'active' : ''}`} onClick={() => setPeriod('quarter')}>Quarterly</button>
          <button className={`tab-btn ${period === 'year' ? 'active' : ''}`} onClick={() => setPeriod('year')}>Annual</button>
        </div>

        <div className="filter-dropdowns">
          {/* Year Dropdown */}
          <div className="filter-group">
            <label className="filter-label">
              <Calendar size={14} /> Year:
            </label>
            <select
              className="filter-select"
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
            >
              {availableYears.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Month Dropdown (when Monthly view is active) */}
          {period === 'month' && (
            <div className="filter-group">
              <label className="filter-label">Month:</label>
              <select
                className="filter-select"
                value={selectedMonth}
                onChange={e => setSelectedMonth(Number(e.target.value))}
              >
                {MONTHS.map((m, idx) => (
                  <option key={idx} value={idx}>{m}</option>
                ))}
              </select>
            </div>
          )}

          {/* Quarter Dropdown (when Quarterly view is active) */}
          {period === 'quarter' && (
            <div className="filter-group">
              <label className="filter-label">Quarter:</label>
              <select
                className="filter-select"
                value={selectedQuarter}
                onChange={e => setSelectedQuarter(Number(e.target.value))}
              >
                {QUARTERS.map(q => (
                  <option key={q.value} value={q.value}>{q.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <ScrollReveal animation="fade-up" delay={50}>
        <div className="reports-grid">
          <div className="card overview-card">
            <h3 className="chart-title">{getPeriodTitle()}</h3>
            <div className="flow-stats">
              <div className="stat-box">
                <span className="stat-label">Total Income</span>
                <span className="stat-value income">
                  +<AnimatedCounter value={totalIncome} formatter={formatCurrency} />
                </span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Total Expense</span>
                <span className="stat-value expense">
                  -<AnimatedCounter value={totalExpense} formatter={formatCurrency} />
                </span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Net Savings</span>
                <span className={`stat-value ${totalIncome - totalExpense >= 0 ? 'income' : 'expense'}`}>
                  <AnimatedCounter value={totalIncome - totalExpense} formatter={formatCurrency} />
                </span>
              </div>
            </div>

            <div className="chart-container mt-4" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={overviewData} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
                  <XAxis type="number" tickFormatter={(val) => isNumbersHidden ? '***' : `₹${val}`} tick={{ fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-primary)', fontWeight: 500 }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} formatter={(val: any) => formatCurrency(val)} />
                  <Bar 
                    dataKey="value" 
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={true}
                    animationDuration={850}
                    animationEasing="ease-out"
                  >
                    {overviewData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {renderBreakdownCard(
            'Expense Breakdown',
            expensesByNotes,
            'No expenses for this period.',
            100
          )}

          {renderBreakdownCard(
            'Income Breakdown',
            incomeByNotes,
            'No income for this period.',
            150
          )}
        </div>
      </ScrollReveal>
    </div>
  );
};
