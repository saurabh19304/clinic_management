import { useState } from 'react';
// Import the CSS file (uncomment this in your actual project)
import './SettlementView.css';

export default function SettlementView({ token }) {
    const [selectedMonth, setSelectedMonth] = useState('Dec-24');

    // Sample data for the transactions
    const transactions = [
        { id: 1, date: '12/12/2024', utr: '-', amount: '₹ 1', status: 'Un-Settled' },
        { id: 2, date: '12/12/2024', utr: 'AXNPN4051129202', amount: '₹ 1', status: 'Settled' },
    ];

    console.log("Token in settlement view", token);

    // Months for the selector
    const months = [
        'Jan-24', 'Feb-24', 'Mar-24', 'Apr-24', 'May-24', 'Jun-24',
        'Jul-24', 'Aug-24', 'Sep-24', 'Oct-24', 'Nov-24', 'Dec-24', 'Custom'
    ];

    return (
        <div className="transaction-container">
            <div className="month-selector">
                {months.map((month) => (
                    <button
                        key={month}
                        className={`month-button ${selectedMonth === month ? 'active' : ''}`}
                        onClick={() => setSelectedMonth(month)}
                    >
                        {month}
                    </button>
                ))}
            </div>

            <div className="transaction-table-container">
                <table className="transaction-table">
                    <thead>
                        <tr>
                            <th className="transaction-th">Date</th>
                            <th className="transaction-th">UTR</th>
                            <th className="transaction-th">Amount</th>
                            <th className="transaction-th">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((transaction) => (
                            <tr key={transaction.id} className="transaction-row">
                                <td className="transaction-td">{transaction.date}</td>
                                <td className="transaction-td">{transaction.utr}</td>
                                <td className="transaction-td">{transaction.amount}</td>
                                <td className="transaction-td">
                                    <span
                                        className={`transaction-status ${transaction.status === 'Settled' ? 'status-settled' : 'status-unsettled'
                                            }`}
                                    >
                                        {transaction.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}