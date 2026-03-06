import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
// Import the CSS file (uncomment this in your actual project)
import './AllStatements.css';
import { useData } from '../../../context/data-context';
import axios from "axios";
import { getErrorMessage } from '../../utils/errorHelper';

function AllStatements({ token }) {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = u?seState(1);
    const [defaultDoctor, setDefaultDoctor] = useState(0);
    const [settlements, setSettlements] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const pageSize = 13; // Number of records per page
    const dataValue = useData();
    const storedData = dataValue?.dataState;

    const [selectedBranch, setSelectedBranch] = useState(
        storedData?.selectedBranch || ''
    );

    // Function to format dates for API calls
    const formatDate = (date) => {
        if (!date) return '';
        return date.replaceAll('-', '-'); // No need to replace '/' with '-' for HTML date inputs
    };

    useEffect(() => {
        // Only fetch data if both dates are selected
        if (!startDate || !endDate || !selectedBranch) {
            return;
        }

        const fetchDefaultDoctorData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const from = formatDate(startDate);
                const to = formatDate(endDate);

                const response = await axios.get(
                    `apiV1/branch/${selectedBranch}/transactions/doctor-filter/`,
                    {
                        params: {
                            from: from,
                            to: to,
                            page: 1,
                            page_size: pageSize
                        },
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (response.data && response.data.results && response.data.results.length > 0) {
                    setDefaultDoctor(response.data.results[0].doctor_id);
                }
            } catch (error) {
                console.error('Error fetching default doctor data:', error);
                setError(getErrorMessage(error?.response?.data, 'Failed to fetch doctor data'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchDefaultDoctorData();
    }, [startDate, endDate, selectedBranch, token, pageSize]);

    useEffect(() => {
        // Only fetch settlements if we have dates and a doctor
        if (!startDate || !endDate || !selectedBranch || defaultDoctor === 0) {
            return;
        }

        const fetchSettlementsData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const from = formatDate(startDate);
                const to = formatDate(endDate);

                const response = await axios.get(
                    `apiV1/branch/${selectedBranch}/settlements/`,
                    {
                        params: {
                            from: from,
                            to: to,
                            page: currentPage,
                            page_size: pageSize,
                            doctor: defaultDoctor,
                            ...(searchQuery ? { search: searchQuery } : {})
                        },
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const data = response.data;
                setSettlements(data.results || []);

                // Calculate total pages if pagination info is available
                if (data.count) {
                    setTotalPages(Math.ceil(data.count / pageSize));
                }
            } catch (error) {
                console.error('Error fetching settlements data:', error);
                setError(getErrorMessage(error?.response?.data, 'Failed to fetch settlements data'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchSettlementsData();
    }, [startDate, endDate, searchQuery, currentPage, defaultDoctor, pageSize, selectedBranch, token]);

    const getSettlementStatement = async (settlementId) => {
        if (!startDate || !endDate || defaultDoctor === 0) {
            setError('Please select start and end dates');
            return;
        }

        try {
            const from = formatDate(startDate);
            const to = formatDate(endDate);

            // Axios request for downloading the CSV
            const response = await axios.get(
                `apiV1/branch/${selectedBranch}/settlements-csv/`,
                {
                    params: {
                        from: from,
                        to: to,
                        doctor: defaultDoctor,
                        ...(settlementId ? { settlement_id: settlementId } : {})
                    },
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    responseType: 'blob', // Important for downloading files
                }
            );

            // Create a downloadable link
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `settlements_${from}_to_${to}.csv`);
            document.body.appendChild(link);
            link.click();

            // Clean up
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error fetching settlement statement:', error);
            setError(getErrorMessage(error?.response?.data, 'Failed to download CSV'));
        }
    };

    // Function to handle pagination
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    function formatDisplayDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // Better check for invalid date
        return date.getDate() + ' ' + date.toLocaleString('en-US', { month: 'short' }) + ' ' + date.getFullYear();
    }

    // Function to determine if a value is negative for styling purposes
    const isNegative = (value) => {
        if (typeof value === 'number') {
            return value < 0;
        }
        return typeof value === 'string' && value.startsWith('-');
    };

    return (
        <div className="welldone-container">
            <div className="welldone-header">
                <p className="welldone-title">Download reports generated when Welldone Health settles your account.</p>

                <div className="welldone-controls">
                    <div className="welldone-form-group">
                        <label className="welldone-label" htmlFor="startDate">From</label>
                        <input
                            type="date"
                            id="startDate"
                            className="welldone-input"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />

                        <label className="welldone-label" htmlFor="endDate">To</label>
                        <input
                            type="date"
                            id="endDate"
                            className="welldone-input"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>

                    <div className="welldone-search-container">
                        <label className="welldone-label" htmlFor="search">Find a transaction</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                id="search"
                                className="welldone-search-input"
                                placeholder="Enter Appointment number"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <div className="welldone-search-icon">
                                <Search size={18} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="welldone-error-message">
                    {typeof error === 'string' ? error : getErrorMessage(error, 'Something went wrong!')}
                </div>
            )}

            <div className="welldone-table-container">
                {isLoading ? (
                    <div className="welldone-loading">Loading settlements data...</div>
                ) : (
                    <>
                        <table className="welldone-table">
                            <thead>
                                <tr>
                                    <th className="welldone-th">Settlement Period</th>
                                    <th className="welldone-th">Beginning Balance</th>
                                    <th className="welldone-th">Services charge</th>
                                    <th className="welldone-th">Promo rebates Total</th>
                                    <th className="welldone-th">Welldone fees Total</th>
                                    <th className="welldone-th">Refunds</th>
                                    <th className="welldone-th">Expenses</th>
                                    <th className="welldone-th">Other Total</th>
                                    <th className="welldone-th">Deposit Total</th>
                                    <th className="welldone-th">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {settlements.length > 0 ? (
                                    settlements.map((settlement) => (
                                        <tr key={settlement.id} className="welldone-row">
                                            <td className="welldone-td">
                                                {formatDisplayDate(settlement.from)} - {formatDisplayDate(settlement.to)}
                                            </td>
                                            <td className="welldone-td">{settlement.beginning_balance}</td>
                                            <td className="welldone-td">{settlement.services_charge}</td>
                                            <td className="welldone-td">{settlement.promo_rebates_total}</td>
                                            <td className={`welldone-td ${isNegative(settlement.welldone_fees_total) ? 'negative-value' : ''}`}>
                                                {settlement.welldone_fees_total}
                                            </td>
                                            <td className="welldone-td">{settlement.refunds}</td>
                                            <td className={`welldone-td ${isNegative(settlement.expenses) ? 'negative-value' : ''}`}>
                                                {settlement.expenses}
                                            </td>
                                            <td className="welldone-td">{settlement.other_total}</td>
                                            <td className={`welldone-td ${isNegative(settlement.deposit_total) ? 'negative-value' : ''}`}>
                                                {settlement.deposit_total}
                                            </td>
                                            <td className="welldone-td">
                                                <button
                                                    onClick={() => getSettlementStatement(settlement.id)}
                                                    className="welldone-download-button"
                                                >
                                                    Download CSV
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="10" className="welldone-td welldone-no-data">
                                            No settlement data available. Please select date range.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {totalPages > 1 && (
                            <div className="welldone-pagination">
                                <button
                                    className="welldone-pagination-button"
                                    disabled={currentPage === 1}
                                    onClick={() => handlePageChange(currentPage - 1)}
                                >
                                    Previous
                                </button>
                                <span className="welldone-pagination-info">
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    className="welldone-pagination-button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => handlePageChange(currentPage + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default AllStatements;
