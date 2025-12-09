import { useState, useEffect, useMemo } from 'react'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import transactionsData from './data/transactions.json'
import './App.css'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B6B']

function App() {
  const [transactions] = useState(transactionsData)

  // Вычисление общего баланса
  const totalBalance = useMemo(() => {
    return transactions.reduce((sum, transaction) => sum + transaction.amount, 0)
  }, [transactions])

  // Группировка расходов по категориям за текущий месяц
  const expensesByCategory = useMemo(() => {
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    
    const expenses = transactions
      .filter(t => {
        const transactionDate = new Date(t.date)
        return t.amount < 0 && 
               transactionDate.getMonth() === currentMonth && 
               transactionDate.getFullYear() === currentYear
      })
      .reduce((acc, transaction) => {
        const category = transaction.category
        if (!acc[category]) {
          acc[category] = 0
        }
        acc[category] += Math.abs(transaction.amount)
        return acc
      }, {})

    return Object.entries(expenses).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    })).sort((a, b) => b.value - a.value)
  }, [transactions])

  // Данные для линейного графика изменения баланса
  const balanceHistory = useMemo(() => {
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    )
    
    let runningBalance = 0
    return sortedTransactions.map(transaction => {
      runningBalance += transaction.amount
      return {
        date: new Date(transaction.date).toLocaleDateString('ru-RU', { 
          day: '2-digit', 
          month: '2-digit' 
        }),
        balance: parseFloat(runningBalance.toFixed(2))
      }
    })
  }, [transactions])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          Банковский дашборд
        </h1>

        {/* Общий баланс */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Общий баланс
          </h2>
          <p className={`text-4xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalBalance.toLocaleString('ru-RU', { 
              style: 'currency', 
              currency: 'RUB',
              minimumFractionDigits: 2 
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Круговая диаграмма расходов по категориям */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">
              Расходы по категориям (текущий месяц)
            </h2>
            {expensesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => value.toLocaleString('ru-RU', { 
                      style: 'currency', 
                      currency: 'RUB' 
                    })}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Нет расходов за текущий месяц
              </p>
            )}
            
            {/* Список категорий */}
            <div className="mt-4 space-y-2">
              {expensesByCategory.map((category, index) => (
                <div key={category.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded mr-2" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="text-gray-700">{category.name}</span>
                  </div>
                  <span className="font-semibold text-gray-800">
                    {category.value.toLocaleString('ru-RU', { 
                      style: 'currency', 
                      currency: 'RUB' 
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Линейный график изменения баланса */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">
              Изменение баланса
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={balanceHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  tickFormatter={(value) => value.toLocaleString('ru-RU')}
                />
                <Tooltip 
                  formatter={(value) => value.toLocaleString('ru-RU', { 
                    style: 'currency', 
                    currency: 'RUB' 
                  })}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#0088FE" 
                  strokeWidth={2}
                  name="Баланс"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Таблица транзакций */}
        <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Все транзакции
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Дата
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Категория
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Описание
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Сумма
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(transaction.date).toLocaleDateString('ru-RU')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {transaction.category}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {transaction.description}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${
                        transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.amount.toLocaleString('ru-RU', { 
                          style: 'currency', 
                          currency: 'RUB' 
                        })}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
