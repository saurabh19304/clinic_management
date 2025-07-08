import React, { useState, useEffect } from 'react';
import './TransactionView.css';
import axios from 'axios';
import { SearchOutlined } from '@ant-design/icons';
import { APPOINTMENT_BY, ALL_TRANSACTION_TYPE } from '../../utils/constants';
import ReactPaginate from 'react-paginate';
import { useData } from "../../../context/data-context";
import timeProvider from "../../utils/timeProvider";
const TransactionView = ({ token }) => {
    // State for each filter
    const [transactionType, setTransactionType] = useState('Patient Payment');
    const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [dateRange, setDateRange] = useState([]);
    const [defaultDateRange, setDefaultDateRange] = useState([]);
    const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
    const [activeToggle, setActiveToggle] = useState('Patient-to-Clinic');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState([]);

    // Store both the original transactions and filtered transactions
    const [allTransactions, setAllTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [totalTransactions, setTotalTransactions] = useState(0);
    const [totalFilteredTransactions, setTotalFilteredTransactions] = useState(0);

    const today = timeProvider.format('YYYY/MM/DD');
    const [defaultDoctor, setDefaultDoctor] = useState();

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;

    const dataValue = useData();
    const storedData = dataValue?.dataState;

    const [selectedBranch, setSelectedBranch] = useState(
        storedData?.selectedBranch
    );

    const transactionOptions = [
        'Patient Payment',
        'Refund',
        'Welldone charges'
    ];

    // Function to fetch all transactions (we'll fetch all to enable client-side filtering)
    const fetchAllTransactions = async () => {
        try {
            if (!defaultDateRange || defaultDateRange.length === 0) return;

            const from = defaultDateRange[0].replaceAll('/', '-');
            const to = defaultDateRange[1].replaceAll('/', '-');
            const selectedLabel = activeToggle;
            const selectedValue = APPOINTMENT_BY.find(item => item.label === selectedLabel)?.value;
            const transactionTypeValue = ALL_TRANSACTION_TYPE.find(item => item.label === transactionType)?.value;

            // We'll fetch with a large page_size to get all transactions for client-side filtering

            const response = await axios.get(
                `apiV1/branch/${selectedBranch}/transactions/?from=${from}&to=${to}&page=1&page_size=${rowsPerPage}&payment_type=${transactionTypeValue}&appointment_by=${selectedValue}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setAllTransactions(response.data.results);
            setTotalTransactions(response.data.count);

            // After fetching, apply any existing search filter
            filterTransactions(response.data.results, searchQuery);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    };

    // Function to filter transactions based on search query
    const filterTransactions = (transactions, query) => {
        if (!query || query.trim() === '') {
            setFilteredTransactions(transactions);
            setTotalFilteredTransactions(transactions.length);
            return;
        }

        const lowerQuery = query.toLowerCase().trim();
        const filtered = transactions.filter(transaction => {
            // Search in appointment ID (convert to string to ensure it works)
            const appointmentIdMatch = transaction.appointment_or_order_id.toString().toLowerCase().includes(lowerQuery);

            // Search in service details (if it exists)
            const serviceDetailsMatch = transaction.service_details ?
                transaction.service_details.toLowerCase().includes(lowerQuery) : false;

            // Add more fields to search in as needed
            return appointmentIdMatch || serviceDetailsMatch;
        });

        setFilteredTransactions(filtered);
        setTotalFilteredTransactions(filtered.length);
    };

    // Get paginated results from filtered transactions
    const getPaginatedResults = () => {
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        return filteredTransactions.slice(startIndex, endIndex);
    };

    // Handle pagination
    const handlePageClick = (event) => {
        const selectedPage = event.selected + 1; // ReactPaginate uses zero-based indexing
        setCurrentPage(selectedPage);
    };

    // Fetch date ranges on component mount
    useEffect(() => {
        const fetchDateRanges = async () => {
            try {
                const response = await axios.get(`apiV1/settlement-cycle?page=2&page_size=${rowsPerPage}`);
                let settlement_cycles = response.data.settlement_cycles;
                for (let i = 0; i < settlement_cycles.length; i++) {
                    settlement_cycles[i][0] = settlement_cycles[i][0].replaceAll('-', '/');
                    settlement_cycles[i][1] = settlement_cycles[i][1].replaceAll('-', '/');
                }
                setDefaultDateRange(settlement_cycles[0]);
                setDateRange(settlement_cycles);
            } catch (error) {
                console.error('Error fetching date ranges:', error);
            }
        };

        fetchDateRanges();
    }, []);

    // Fetch doctor data when default date range changes
    useEffect(() => {
        const fetchDoctor = async () => {
            if (!defaultDateRange || defaultDateRange.length === 0) return;

            try {
                const from = defaultDateRange[0].replaceAll('/', '-');
                const to = defaultDateRange[1].replaceAll('/', '-');

                const response = await axios.get(
                    `apiV1/branch/${selectedBranch}/transactions/doctor-filter/?from=${from}&to=${to}&page=1&page_size=${rowsPerPage}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );
                console.log("doctor response", response.data.results);
                setSelectedDoctor(response.data.results);
                if (response.data.results.length > 0) {
                    setDefaultDoctor(response.data.results[0].doctor_id);
                }
            } catch (error) {
                console.error('Error fetching doctor data:', error);
            }
        };

        fetchDoctor();
    }, [defaultDateRange]);

    // Fetch transactions when filters change
    useEffect(() => {
        fetchAllTransactions();
        setCurrentPage(1); // Reset to first page when filters change
    }, [activeToggle, transactionType, defaultDateRange]);

    // Apply search filtering when search query changes
    useEffect(() => {
        // Reset to first page when search changes
        setCurrentPage(1);
        filterTransactions(allTransactions, searchQuery);
    }, [searchQuery]);

    const downloadCSV = async () => {
        try {
            const from = defaultDateRange[0].replaceAll('/', '-');
            const to = defaultDateRange[1].replaceAll('/', '-');
            const selectedLabel = activeToggle;
            const selectedValue = APPOINTMENT_BY.find(item => item.label === selectedLabel)?.value;
            const transactionTypeValue = ALL_TRANSACTION_TYPE.find(item => item.label === transactionType)?.value;

            const response = await axios.get(
                `apiV1/branch/${selectedBranch}/settlements-csv/?to=${to}&payment_type=${transactionTypeValue}&appointment_by=${selectedValue}&from=${from}&doctor=${defaultDoctor}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // If we want to download only filtered data, we would need to generate CSV on client-side
            // For this example, we'll download all data from server
            const csvData = response.data;
            const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });

            // Create a downloadable link
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.setAttribute('download', 'transactions.csv');
            document.body.appendChild(link);
            link.click();

            // Clean up
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading CSV:', error);
        }
    };

    const toggleTypeDropdown = () => {
        setIsTypeDropdownOpen(!isTypeDropdownOpen);
        if (isDateDropdownOpen) setIsDateDropdownOpen(false);
    };

    const toggleDateDropdown = () => {
        setIsDateDropdownOpen(!isDateDropdownOpen);
        if (isTypeDropdownOpen) setIsTypeDropdownOpen(false);
    };

    const selectOption = (option) => {
        setTransactionType(option);
        setIsTypeDropdownOpen(false);
    };

    const selectDateRange = (range) => {
        setDefaultDateRange(range);
        setIsDateDropdownOpen(false);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleToggleSelect = (toggle) => {
        setActiveToggle(toggle);
    };

    // Get current page items
    const currentTransactions = getPaginatedResults();

    return (
        <div>
            <div className="transaction-filters">
                <div className="filter-group">
                    <label className="filter-label">Filter view by</label>
                    <div className="dropdown-container">
                        <button className="dropdown-button" onClick={toggleTypeDropdown}>
                            {transactionType} <span className="dropdown-arrow">▼</span>
                        </button>
                        {isTypeDropdownOpen && (
                            <div className="dropdown-options">
                                {transactionOptions.map(option => (
                                    <div
                                        key={option}
                                        className="dropdown-option"
                                        onClick={() => selectOption(option)}
                                    >
                                        {option}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="filter-group">
                    <label className="filter-label">Settlement Period</label>
                    <div className="dropdown-container">
                        <button className="dropdown-button" onClick={toggleDateDropdown}>
                            {defaultDateRange.length > 0 ? `${defaultDateRange[0]} - ${defaultDateRange[1]} ${defaultDateRange[1] >= today ? '(Open)' : ''}` : ' '}
                            <span className="dropdown-arrow">▼</span>
                        </button>
                        {isDateDropdownOpen && (
                            <div className="dropdown-options">
                                {dateRange.map((option, index) => (
                                    <div
                                        key={index}
                                        className="dropdown-option"
                                        onClick={() => selectDateRange(option)}
                                    >
                                        {`${option[0]} - ${option[1]}  ${option[1] >= today ? '(Open)' : ''} `}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="toggle-buttons">
                    <button
                        className={`toggle-button ${activeToggle === 'Patient-to-Clinic' ? 'active' : ''}`}
                        onClick={() => handleToggleSelect('Patient-to-Clinic')}
                    >
                        Patient-to-Clinic
                    </button>
                    <button
                        className={`toggle-button ${activeToggle === 'Patient-to-Welldone-to-Clinic' ? 'active' : ''}`}
                        onClick={() => handleToggleSelect('Patient-to-Welldone-to-Clinic')}
                    >
                        Patient-to-Welldone-to-Clinic
                    </button>
                </div>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search by Patient name, Appointment number"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="search-input"
                    />
                    <SearchOutlined className='search-butto' />
                </div>
            </div>

            <div>
                <p className='doctor-heading'>Doctor Wise</p>
                <div className='doctor-wise'>
                    {selectedDoctor.length > 0 ? selectedDoctor.map((doctor, index) => (
                        <div className="doctor-card" key={index}>
                            <div className="doctor-name">{doctor.first_name + ' ' + doctor.last_name}</div>
                            <div className="doctor-amount">₹ {doctor.amount}</div>
                        </div>
                    )) : <p className='no-doctor'>No doctor found</p>}
                </div>
            </div>

            <div className="transaction-container">
                <div className="transaction-header">
                    <span className="statement-period">
                        {defaultDateRange.length > 0 ?
                            `Transactions for statement period ${defaultDateRange[0]} - ${defaultDateRange[1]} ${defaultDateRange[1] >= today ? '(Open)' : ''}` :
                            'Transactions for statement period'}
                        {searchQuery && ` (Filtered: ${totalFilteredTransactions} results)`}
                    </span>
                    <button onClick={downloadCSV} className="download-button">Download</button>
                </div>

                <div className="table-container">
                    <table className="transaction-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Transaction type</th>
                                <th>Appointment/ Order ID</th>
                                <th>Service Details</th>
                                <th>Total Service charges</th>
                                <th>Total promotional rebates</th>
                                <th>Welldone fees</th>
                                <th>Other</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTransactions.length > 0 ? (
                                currentTransactions.map((transaction, index) => (
                                    <tr key={index}>
                                        <td>{transaction.date}</td>
                                        <td>{transaction.transaction_type}</td>
                                        <td>{transaction.appointment_or_order_id}</td>
                                        <td>{transaction.service_details}</td>
                                        <td>{transaction.total_service_charges}</td>
                                        <td>{transaction.total_promotional_rebates}</td>
                                        <td className={transaction.welldoneFees}>
                                            {transaction.welldone_fees}
                                        </td>
                                        <td>{transaction.other}</td>
                                        <td
                                            className="total-value"
                                            style={{ cursor: 'pointer', textDecoration: 'underline' }}
                                            onClick={() => {
                                                setSelectedTransaction(transaction);
                                                setShowPopup(true);
                                            }}
                                        >
                                            {transaction.total}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                                        {searchQuery ? 'No matching transactions found.' : 'No transactions found.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {totalFilteredTransactions > 0 && (
                        <ReactPaginate
                            previousLabel={"← Previous"}
                            nextLabel={"Next →"}
                            pageCount={Math.ceil(totalFilteredTransactions / rowsPerPage)}
                            onPageChange={handlePageClick}
                            containerClassName={"pagination"}
                            previousLinkClassName={"pagination-link"}
                            nextLinkClassName={"pagination-link"}
                            disabledClassName={"pagination-disabled"}
                            activeClassName={"pagination-active"}
                            forcePage={currentPage - 1} // ReactPaginate uses zero-based indexing
                        />
                    )}
                </div>
            </div>

            {showPopup && selectedTransaction && (
                <div className="transaction-popup-overlay" onClick={() => setShowPopup(false)}>
                    <div className="transaction-popup" onClick={e => e.stopPropagation()}>
                        <div className="popup-header">
                            <span>Transaction Details</span>
                            <button className="popup-close" onClick={() => setShowPopup(false)}>&times;</button>
                        </div>
                        <div className="popup-content">
                            <div style={{ fontWeight: 500, marginBottom: 8 }}>
                                Patient Payment for Appointment/ Order ID {selectedTransaction.appointment_or_order_id}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>Appointment Mode</strong> - Welldone platform
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>Transaction Date</strong>- {selectedTransaction.date}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>Services</strong>
                                <div>First Consult Qty-1 ₹{selectedTransaction.total_service_charges}</div>
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>Other</strong>
                                <div>GST ₹0</div>
                            </div>
                            <div style={{ margin: "8px 0", background: "#f5f5f5", padding: 6 }}>
                                <strong>Services revenue</strong> ₹{selectedTransaction.total_service_charges}
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                Collection fee+GST <span style={{ color: "#e53935" }}>-₹35.40</span>
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                <strong>Welldone fees</strong>
                                <div>Welldone fixed fee on patient referral (PWC) <span style={{ color: "#e53935" }}>-₹5</span></div>
                                <div>Commission <span style={{ color: "#e53935" }}>-₹0.90</span></div>
                            </div>
                            <div style={{ marginBottom: 8 }}>
                                GST <span style={{ color: "#e53935" }}>₹0</span>
                            </div>
                            <div style={{ margin: "8px 0", background: "#f5f5f5", padding: 6 }}>
                                <strong>Change to your office account balance</strong> ₹{selectedTransaction.total}
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default TransactionView;