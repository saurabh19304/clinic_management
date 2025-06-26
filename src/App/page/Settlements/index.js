import React, { useState } from 'react';
import { Tabs } from 'antd';
import TransactionView from '../../component/TransactionView';
import AllStatements from '../../component/AllStatements';
import SettlementView from '../../component/SettlementView';
import StatementView from '../../component/StatementView';

function App() {
    const localAuthToken = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        "$1"
    );
    const [token] = useState(localAuthToken);
    const [activeKey, setActiveKey] = useState('1'); // Add this line

    const items = [
        {
            key: '1',
            label: 'Statement View',
            children: <StatementView token={token} goToTransactionView={() => setActiveKey('2')} />, // Pass function
        },
        {
            key: '2',
            label: 'Transaction View',
            children: <TransactionView token={token} />,
        },
        {
            key: '3',
            label: 'All Statements',
            children: <AllStatements token={token} />,
        },
        {
            key: '4',
            label: 'Settlements',
            children: <SettlementView token={token} />,
        },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <Tabs
                defaultActiveKey="1"
                activeKey={activeKey}
                onChange={setActiveKey}
                items={items}
            />
        </div>
    );
}

export default App;