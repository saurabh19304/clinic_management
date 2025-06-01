import React, { useEffect, useState, useRef } from "react";
import "./StatementView.css";
import { Clock } from "lucide-react";
import axios from "axios";
import { TRANSACTION_TYPE } from "../../utils/constants";
import { useData } from "../../../context/data-context";

const StatementView = ({ token, goToTransactionView }) => {
  // State management
  const [transactionType, setTransactionType] = useState('Electronic Transactions(Credit Cards/Debit Cards/Wallet/Net Banking/UPI)');
  const [availableBalanceType, setAvailableBalanceType] = useState('Now');
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isAvailableBalanceDropdownOpen, setIsAvailableBalanceDropdownOpen] = useState(false);
  const [dateRange, setDateRange] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [dateRangeOptions, setDateRangeOptions] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    net_proceeds: "0.00",
    beginning_balance: "0.00",
    total_service_charges: "0.00",
    refunds: "0.00",
    expenses: "0.00",
    reserved_funds: "0.00",
    total_service_charges_without_tax: "0.00",
    tax: "0.00",
    other: "0.00",
    refunded_expenses: "0.00",
    refunded_sales: "0.00",
    total_promotional_rebates: "0.00",
    welldone_fees: "0.00"
  });
  const [totalBalance, setTotalBalance] = useState({
    prepaid: "0.00",
    postpaid: "0.00",
    all_accounts: "0.00"
  });
  const [availableBalance, setAvailableBalance] = useState({
    prepaid: "0.00",
    postpaid: "0.00",
    all_accounts: "0.00"
  });
  const [recentPayouts, setRecentPayouts] = useState([]);

  // Get current date
  const today = new Date().toISOString().split('T')[0].replaceAll('-', '/');

  const dataValue = useData();
  const storedData = dataValue?.dataState;

  const [selectedBranch, setSelectedBranch] = useState(
    storedData?.selectedBranch
  );

  // Refs for handling outside clicks
  const popupRef = useRef(null);
  const triggerRef = useRef(null);
  const typeDropdownRef = useRef(null);
  const dateDropdownRef = useRef(null);
  const availableBalanceDropdownRef = useRef(null);

  // Fetch date ranges on component mount
  useEffect(() => {
    const fetchDateRanges = async () => {
      try {
        const response = await axios.get('apiV1/settlement-cycle?page=2&page_size=10');
        if (response.data && response.data.settlement_cycles && response.data.settlement_cycles.length > 0) {
          let settlement_cycles = response.data.settlement_cycles;
          for (let i = 0; i < settlement_cycles.length; i++) {
            settlement_cycles[i][0] = settlement_cycles[i][0].replaceAll('-', '/');
            settlement_cycles[i][1] = settlement_cycles[i][1].replaceAll('-', '/');
          }
          setDateRange(settlement_cycles[0]);
          setDateRangeOptions(settlement_cycles);
        }
      } catch (error) {
        console.error('Error fetching date ranges:', error);
        // Set default date range if API fails
        const defaultDateRange = [
          new Date().toISOString().split('T')[0].replaceAll('-', '/'),
          new Date().toISOString().split('T')[0].replaceAll('-', '/')
        ];
        setDateRange(defaultDateRange);
        setDateRangeOptions([defaultDateRange]);
      }
    };

    fetchDateRanges();
  }, []);

  // Fetch dashboard data when dateRange or transactionType changes
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!dateRange || dateRange.length < 2) return;

      try {
        const from = dateRange[0].replaceAll('/', '-');
        const to = dateRange[1].replaceAll('/', '-');
        const type = TRANSACTION_TYPE.find(item => item.label === transactionType)?.value || 'all';

        const response = await axios.get(
          `apiV1/branch/${selectedBranch}/dashboard-settlements/?to=${to}&from=${from}&account_type=${type}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data) {
          setDashboardData(response.data);
          setTotalBalance(response.data.total_balance || {
            prepaid: "0.00",
            postpaid: "0.00",
            all_accounts: "0.00"
          });
          setAvailableBalance(response.data.available_balance || {
            prepaid: "0.00",
            postpaid: "0.00",
            all_accounts: "0.00"
          });
          setRecentPayouts(response.data.recent_payouts || []);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    if (dateRange.length > 0) {
      fetchDashboardData();
    }
  }, [dateRange, transactionType, token]);

  // Handle clicking outside of dropdowns
  const handleClickOutside = (e) => {
    // Handle popup click outside
    if (
      isOpen &&
      popupRef.current &&
      !popupRef.current.contains(e.target) &&
      triggerRef.current &&
      !triggerRef.current.contains(e.target)
    ) {
      setIsOpen(false);
    }

    // Handle type dropdown click outside
    if (
      isTypeDropdownOpen &&
      typeDropdownRef.current &&
      !typeDropdownRef.current.contains(e.target)
    ) {
      setIsTypeDropdownOpen(false);
    }

    // Handle date dropdown click outside
    if (
      isDateDropdownOpen &&
      dateDropdownRef.current &&
      !dateDropdownRef.current.contains(e.target)
    ) {
      setIsDateDropdownOpen(false);
    }

    // Handle available balance dropdown click outside
    if (
      isAvailableBalanceDropdownOpen &&
      availableBalanceDropdownRef.current &&
      !availableBalanceDropdownRef.current.contains(e.target)
    ) {
      setIsAvailableBalanceDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, isTypeDropdownOpen, isDateDropdownOpen, isAvailableBalanceDropdownOpen]);

  // Toggle dropdown functions
  const toggleTypeDropdown = () => {
    setIsTypeDropdownOpen(!isTypeDropdownOpen);
    if (isDateDropdownOpen) setIsDateDropdownOpen(false);
    if (isAvailableBalanceDropdownOpen) setIsAvailableBalanceDropdownOpen(false);
  };

  const toggleDateDropdown = () => {
    setIsDateDropdownOpen(!isDateDropdownOpen);
    if (isTypeDropdownOpen) setIsTypeDropdownOpen(false);
    if (isAvailableBalanceDropdownOpen) setIsAvailableBalanceDropdownOpen(false);
  };

  const toggleAvailableBalanceDropdown = () => {
    setIsAvailableBalanceDropdownOpen(!isAvailableBalanceDropdownOpen);
    if (isTypeDropdownOpen) setIsTypeDropdownOpen(false);
    if (isDateDropdownOpen) setIsDateDropdownOpen(false);
  };

  // Select option functions
  const selectOption = (option) => {
    setTransactionType(option);
    setIsTypeDropdownOpen(false);
  };

  const selectDateRange = (range) => {
    setDateRange(range);
    setIsDateDropdownOpen(false);
  };

  const selectAvailableBalanceOption = (option) => {
    setAvailableBalanceType(option);
    setIsAvailableBalanceDropdownOpen(false);
  };

  const handleViewTransactions = () => {
    if (goToTransactionView) {
      goToTransactionView();
    }
  };

  // Helper function to format date display
  const formatDateRangeDisplay = (range) => {
    if (!range || range.length < 2) return '';
    const isOpen = range[1] >= today;
    return `${range[0]} - ${range[1]} ${isOpen ? '(Open)' : ''}`;
  };

  // Dropdown options
  const transactionOptions = [

    'Electronic Transactions(Credit Cards/Debit Cards/Wallet/Net Banking/UPI)',
    'Cash on Counter(COC) Transactions',
    'Non-Transactional Fees',
  ];

  const availableBalanceDropdownOptions = [
    "Now",
    "Last 7 days",
    "Last 30 days"
  ];

  return (
    <div>
      {/* Balance Table Section */}
      <div className="balance-table">
        <div className="balance-header">
          <div>
            {/* Empty first cell */}
            <span>&nbsp;</span>
          </div>
          <hr />
          <div>
            <span>Pay at Welldone App/Prepaid</span><br />
            <span>(Electronic transactions and Non-transactional fees)</span>
          </div>
          <hr />
          <div>
            <span>Pay at Clinic/COC/Postpaid</span><br />
            <span>(Cash + Electronic Transactions)</span>
          </div>
          <hr />
          <div>
            <span>All Accounts</span>
          </div>
        </div>

        <div className="total-balance">
          <p>Total Balance</p>

          <div className="total-cell">
            <p>₹ {totalBalance?.prepaid || "0.00"}</p>
          </div>
          <div className="total-cell">
            <p>₹ {totalBalance?.postpaid || "0.00"}</p>
          </div>
          <div className="total-cell">
            <p>₹ {totalBalance?.all_accounts || "0.00"}</p>
          </div>
        </div>

        <div className="available-balance">
          <div className="available-header">
            <p>Available Balance</p>
            <div className="available-dropdown-container" ref={availableBalanceDropdownRef}>
              <button
                className="dropdown-available-button"
                onClick={toggleAvailableBalanceDropdown}
                aria-haspopup="true"
                aria-expanded={isAvailableBalanceDropdownOpen}
              >
                {availableBalanceType} <span className="dropdown-arrow">▼</span>
              </button>
              {isAvailableBalanceDropdownOpen && (
                <div className="dropdown-options">
                  {availableBalanceDropdownOptions.map(option => (
                    <div
                      key={option}
                      className="dropdown-option"
                      onClick={() => selectAvailableBalanceOption(option)}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="available-cell">
            <p>₹ {availableBalance?.prepaid || "0.00"}</p>
            <p className="payment-request">Request Payment</p>
          </div>
          <div className="available-cell">
            <p>₹ {availableBalance?.postpaid || "0.00"}</p>
            <p className="payment-request">Request Payment</p>
          </div>
          <div className="available-cell">
            <p>₹ {availableBalance?.all_accounts || "0.00"}</p>
          </div>
        </div>

        <div className="recent-payouts">
          <div>Recent Payouts</div>

          {recentPayouts && recentPayouts.length > 0 ? (
            recentPayouts.map((payout, index) => (
              <div key={index} className="recent-cell">
                <span>{payout.date}</span>
                <span>₹ {payout.amount}</span>
              </div>
            ))
          ) : (
            <div className="recent-cell">
              <span>No recent payouts</span>
              <span>₹ 0.00</span>
            </div>
          )}
        </div>
      </div>

      {/* Settlement Table Section */}
      <div className="settlement-table">
        <div className="settlement-header">
          <div className="settlement-filters">
            <div className="account-type">
              <label className="account-label">Account Type</label>
              <div className="dropdown-container" ref={typeDropdownRef}>
                <button
                  className="dropdown-button"
                  onClick={toggleTypeDropdown}
                  aria-haspopup="true"
                  aria-expanded={isTypeDropdownOpen}
                >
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
              <div className="dropdown-container" ref={dateDropdownRef}>
                <button
                  className="dropdown-button"
                  onClick={toggleDateDropdown}
                  aria-haspopup="true"
                  aria-expanded={isDateDropdownOpen}
                >
                  {dateRange && dateRange.length > 0 ? formatDateRangeDisplay(dateRange) : 'Select date range'}
                  <span className="dropdown-arrow">▼</span>
                </button>
                {isDateDropdownOpen && (
                  <div className="dropdown-options">
                    {dateRangeOptions.map((option, index) => (
                      <div
                        key={index}
                        className="dropdown-option"
                        onClick={() => selectDateRange(option)}
                      >
                        {formatDateRangeDisplay(option)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Settlement Cycle Icon & Popup */}
          <div className="settlement-icon" onClick={() => setIsOpen(!isOpen)} ref={triggerRef}>
            <Clock size={18} />
            <p>My Settlement Cycle</p>
          </div>

          {isOpen && (
            <div className="popup" ref={popupRef}>
              <div className="popup-header">
                <span className="popup-title">Settlement Cycle</span>
                <button className="popup-close" onClick={() => setIsOpen(false)} aria-label="Close popup">
                  &times;
                </button>
              </div>
              <hr />
              <div className="popup-body">
                <p>• Payments default settlement cycle</p>
                <div className="popup-row">
                  <span>Domestic Payments</span>
                  <span><strong>Every 7 Days</strong></span>
                </div>

                <p>• Other Settlement cycle</p>
                <div className="popup-row">
                  <span>Refunds</span>
                  <span><strong>Instant</strong></span>
                </div>

                <p className="popup-note">Note: Bank holidays aren't counted as working days.</p>
              </div>
            </div>
          )}
        </div>
        <hr />

        {/* Financial Summary Section */}
        <div className="financial-summary-container">
          <div className="financial-card">
            <div className="summary-section">
              <div className="summary-header">
                <div className="row-label">Net Proceeds</div>
                <p className="date-range">
                  {dateRange && dateRange.length > 0 ? formatDateRangeDisplay(dateRange) : 'Select date range'}
                </p>
                <p className="total-amount">₹ {dashboardData?.net_proceeds || "0.00"}</p>
              </div>

              <div className="summary-row highlight">
                <div className="row-label">Beginning/Opening balance</div>
                <div className="row-amount">₹ {dashboardData?.beginning_balance || "0.00"}</div>
              </div>

              <div className="summary-row">
                <div className="row-label">Sales/ Services</div>
                <div className="row-amount">₹ {dashboardData?.total_service_charges || "0.00"}</div>
              </div>

              <div className="summary-row">
                <div className="row-label">Refunds</div>
                <div className="row-amount negative">-₹{dashboardData?.refunds || "0.00"}</div>
              </div>

              <div className="summary-row">
                <div className="row-label">Expenses</div>
                <div className="row-amount negative">-₹{dashboardData?.expenses || "0.00"}</div>
              </div>

              <div className="summary-row highlight">
                <div className="row-label">Account level reserve/Open invoices/ Open Case reserve/ Unclose casepepar/ Reserved funds</div>
                <div className="row-amount negative">-₹ {dashboardData?.reserved_funds || "0.00"}</div>
              </div>
            </div>

            <div className="flow-diagram">
              <div className="flow-item income">
                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Sales/ Service charges</div>
                  <div className="flow-amount">₹ {dashboardData?.total_service_charges_without_tax || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Tax</div>
                  <div className="flow-amount">₹ {dashboardData?.tax || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Other</div>
                  <div className="flow-amount">₹ {dashboardData?.other || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Refunded expenses</div>
                  <div className="flow-amount">₹ {dashboardData?.refunded_expenses || "0.00"}</div>
                </div>
              </div>

              <div className="flow-item expense">
                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Refunded Sales/ Services</div>
                  <div className="flow-amount negative">-₹ {dashboardData?.refunded_sales || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Promo rebates</div>
                  <div className="flow-amount negative">-₹{dashboardData?.total_promotional_rebates || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Welldone fees</div>
                  <div className="flow-amount negative">-₹{dashboardData?.welldone_fees || "0.00"}</div>
                </div>

                <div className="flow-line">
                  <div className="flow-curve"></div>
                  <div className="flow-label">Other</div>
                  <div className="flow-amount negative">-₹{dashboardData?.other || "0.00"}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="view-transactions">
            <button onClick={handleViewTransactions} className="view-button">
              View transactions for this period
            </button>
          </div>
        </div>
      </div>

      {/* Footer Section */}
      <div className="footer-text">
        {dateRange && dateRange.length > 0 && dashboardData?.net_proceeds && dashboardData.net_proceeds !== "0.00" && (
          <>
            <p>A transfer was made to your bank account ending in 3477 in the amount of ₹ {dashboardData.net_proceeds} on 13/01/2021. Funds can take 3-5 business days to appear in your account.</p>
            <p>Bank transfer ID for this fund transfer: 210114P3TX2192HA</p>
          </>
        )}
      </div>
    </div>
  );
};

export default StatementView;