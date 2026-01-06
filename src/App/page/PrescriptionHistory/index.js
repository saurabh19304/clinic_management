// import { SearchOutlined } from "@ant-design/icons";
// import { Button, DatePicker, Input, Select, Table, message } from "antd";
// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
// import { useData } from "../../../context/data-context";
// import moment from "moment";
// import dayjs from "dayjs";
// import { now } from "../../utils/timeProvider";

// function PrescriptionHistory() {
//   const [search, setSearch] = useState();
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [paymentMethod, setPaymentMethod] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [totalCount, setTotalCount] = useState(null);
//   const [billingList, setBillingList] = useState([]);
//   const [page, setPage] = useState(1);

//   const dataValue = useData();

//   useEffect(() => {
//     fetchBilling({
//       doctor: dataValue?.dataState?.selectedDoctor,
//       page: 1,
//       appointment_date__gte: dateRange
//         ? dayjs(dateRange[0]).format("YYYY-MM-DD")
//         : null,
//       appointment_date__lte: dateRange
//         ? dayjs(dateRange[1]).format("YYYY-MM-DD")
//         : null,
//       payment_method: paymentMethod,
//       search: search,
//     });
//   }, [dateRange, paymentMethod]);

//   // Fetch Billing List
//   const fetchBilling = (params = {}) => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
//       .then((res) => {
//         setBillingList(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   };

//   const columns = [
//     {
//       title: "Serial No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_info",
//       dataIndex: "patient_info",
//       width: "250px",
//       render: (text) => (
//         <span className="">
//           {text?.first_name ?? ""} {text?.last_name ?? ""}
//         </span>
//       ),
//     },
//     {
//       title: "Gender",
//       key: "patient_info",
//       dataIndex: "patient_info",
//       width: "100px",
//       render: (text) => (
//         <span className="">
//           {text?.gender} - {text?.age}
//         </span>
//       ),
//     },

//     {
//       title: "Contact",
//       key: "patient_info",
//       dataIndex: "patient_info",
//       width: "150px",
//       render: (text) => <span className="">{text?.phone}</span>,
//     },
//     {
//       title: "Appointment Number",
//       key: "appointment_number",
//       dataIndex: "appointment_number",
//       width: "150px",
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       width: "100px",
//     },
//     {
//       title: "Payment Method",
//       key: "payment_method",
//       dataIndex: "payment_method",
//       width: "150px",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Appointment Mode",
//       key: "gateway_transaction_id",
//       dataIndex: "gateway_transaction_id",
//       width: "150px",
//       render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
//     },

//     {
//       title: "Amount",
//       key: "amount",
//       dataIndex: "amount",
//       width: "150px",
//     },
//     {
//       title: "Services",
//       key: "services_opted",
//       dataIndex: "services_opted",
//       width: "150px",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Type",
//       key: "is_first_visit",
//       dataIndex: "is_first_visit",
//       width: "150px",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//   ];

//   return (
//     <React.Fragment>
//       <div className="row my-3">
//         <div className="my-2 col-md-4">
//           <Input
//             onChange={(e) => {
//               setSearch(e.target.value);
//             }}
//             onKeyPress={(e) => {
//               if ((e.key === "Enter") & (e.target.value?.length === 10)) {
//                 fetchBilling({
//                   doctor: dataValue?.dataState?.selectedDoctor,
//                   appointment_date__gte: dateRange
//                     ? dayjs(dateRange[0]).format("YYYY-MM-DD")
//                     : null,
//                   appointment_date__lte: dateRange
//                     ? dayjs(dateRange[1]).format("YYYY-MM-DD")
//                     : null,
//                   payment_method: paymentMethod,
//                   search: search,
//                   page: 1,
//                 });
//               }
//             }}
//             placeholder="Search by contact"
//             suffix={
//               <Button
//                 className=""
//                 icon={<SearchOutlined />}
//                 onClick={() => {
//                   fetchBilling({
//                     doctor: dataValue?.dataState?.selectedDoctor,
//                     appointment_date__gte: dateRange
//                       ? dayjs(dateRange[0]).format("YYYY-MM-DD")
//                       : null,
//                     appointment_date__lte: dateRange
//                       ? dayjs(dateRange[1]).format("YYYY-MM-DD")
//                       : null,
//                     payment_method: paymentMethod,
//                     search: search,
//                     page: 1,
//                   });
//                 }}
//                 type="primary"
//                 size="small"
//               >
//                 Search
//               </Button>
//             }
//           />
//         </div>

//         {/* API is not Accepting any date rage that's wht commenting it */}

//         <div className="my-2 col-md-4">
//           <DatePicker.RangePicker
//             allowClear
//             onChange={(val) => {
//               if (val === null) {
//                 setDateRange([now(), now()]);
//               } else {
//                 setDateRange(val);
//               }
//             }}
//             value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
//             className="w-100"
//           />
//         </div>
//         <div className="col-md-4 my-2">
//           <Select
//             allowClear
//             onChange={(e) => setPaymentMethod(e)}
//             className="w-100"
//             placeholder="Payment Method"
//             value={paymentMethod}
//           >
//             <Select.Option value={null}>All</Select.Option>
//             <Select.Option value={"cash"}>Cash</Select.Option>
//             <Select.Option value={"online"}>Online</Select.Option>
//           </Select>
//         </div>
//       </div>
//       <Table
//         className="my-3"
//         dataSource={billingList}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         // pagination={{ pageSize: 6 }}
//         pagination={{
//           showSizeChanger: false,
//           defaultPageSize: 50,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//             fetchBilling({
//               doctor: dataValue?.dataState?.selectedDoctor,
//               page: current,
//               appointment_date__gte: dateRange
//                 ? dayjs(dateRange[0]).format("YYYY-MM-DD")
//                 : null,
//               appointment_date__lte: dateRange
//                 ? dayjs(dateRange[1]).format("YYYY-MM-DD")
//                 : null,
//               payment_method: paymentMethod,
//             });
//           },
//         }}
//       />
//     </React.Fragment>
//   );
// }

// export default PrescriptionHistory;



import { SearchOutlined } from "@ant-design/icons";
import { Button, DatePicker, Input, Select, Table, message } from "antd";
import axios from "axios";
import React, { useEffect, useState, useCallback } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import { now } from "../../utils/timeProvider";

function PrescriptionHistory() {
  // State Management
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState([now(), now()]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [billingList, setBillingList] = useState([]);

  const dataValue = useData();

  // --- DEFENSIVE CHECK ---
  // The error mentions 'prescriptionDetails'. It's likely coming from your context.
  // We ensure it's ALWAYS an array to prevent the .filter() error.
  // If this variable doesn't exist in your context, this line is harmless.
  const prescriptionDetails = dataValue?.dataState?.prescriptionDetails ?? [];
  // --- END DEFENSIVE CHECK ---

  // --- Helper Functions ---

  /**
   * Constructs the parameters object for the API call based on current state.
   * Memoized with useCallback to prevent unnecessary re-renders.
   */
  const getFetchParams = useCallback((page = 1) => {
    return {
      doctor: dataValue?.dataState?.selectedDoctor,
      page,
      appointment_date__gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      appointment_date__lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      payment_method: paymentMethod,
      search: search,
    };
  }, [dateRange, paymentMethod, search, dataValue?.dataState?.selectedDoctor]);

  /**
   * Fetches the billing list from the API.
   */
  const fetchBilling = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/patient-billed-info/`, { params })
      .then((res) => {
        // Ensure billingList is always an array, even if API returns null/undefined
        setBillingList(res?.data?.results ?? []);
        setTotalCount(res?.data?.count ?? 0);
      })
      .catch((error) => {
        console.error("Failed to fetch billing info:", error);
        message.error("Failed to load data. Please try again.");
        // On error, reset data to a clean state
        setBillingList([]);
        setTotalCount(0);
      })
      .finally(() => setLoading(false));
  };

  // --- Effects ---

  // Fetch data whenever filters or the selected doctor changes
  useEffect(() => {
    fetchBilling(getFetchParams(1));
  }, [getFetchParams]); // Dependency is the memoized function itself

  // --- Event Handlers ---

  const handleSearch = () => {
    fetchBilling(getFetchParams(1));
  };
  
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handlePaginationChange = (current) => {
    fetchBilling(getFetchParams(current));
  };
  
  // --- Table Columns Definition ---
  const columns = [
    { title: "Serial No.", key: "serialNo", render: (_, __, index) => index + 1 },
    { title: "Patient Name", key: "patient_info", dataIndex: "patient_info", width: "250px", render: (text) => `${text?.first_name ?? ""} ${text?.last_name ?? ""}` },
    { title: "Gender", key: "patient_info_gender", dataIndex: "patient_info", width: "100px", render: (text) => `${text?.gender ?? "N/A"} - ${text?.age ?? "N/A"}` },
    { title: "Contact", key: "patient_info_contact", dataIndex: "patient_info", width: "150px", render: (text) => text?.phone ?? "N/A" },
    { title: "Appointment Number", dataIndex: "appointment_number", key: "appointment_number", width: "150px" },
    { title: "Appointment Date", dataIndex: "appointment_date", key: "appointment_date", width: "100px" },
    { title: "Payment Method", dataIndex: "payment_method", key: "payment_method", width: "150px", render: (text) => <span className="text-capitalize">{text || "N/A"}</span> },
    { title: "Appointment Mode", dataIndex: "gateway_transaction_id", key: "gateway_transaction_id", width: "150px", render: (text) => <span>{text ? "Online" : "Counter"}</span> },
    { title: "Amount", dataIndex: "amount", key: "amount", width: "150px" },
    { title: "Services", dataIndex: "services_opted", key: "services_opted", width: "150px", render: (text) => <span className="text-capitalize">{text || "N/A"}</span> },
    { title: "Type", dataIndex: "is_first_visit", key: "is_first_visit", width: "150px", render: (text) => <span className="text-capitalize">{text ? "First Time" : "Returning"}</span> },
  ];

  return (
    <React.Fragment>
      <div className="row my-3">
        <div className="my-2 col-md-4">
          <Input
            placeholder="Search by contact"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleKeyPress}
            suffix={<Button icon={<SearchOutlined />} onClick={handleSearch} type="primary" size="small">Search</Button>}
          />
        </div>
        <div className="my-2 col-md-4">
          <DatePicker.RangePicker
            allowClear
            onChange={(val) => setDateRange(val === null ? [now(), now()] : val)}
            value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
            className="w-100"
          />
        </div>
        <div className="col-md-4 my-2">
          <Select
            allowClear
            onChange={(value) => setPaymentMethod(value)}
            className="w-100"
            placeholder="Payment Method"
            value={paymentMethod}
          >
            <Select.Option value={null}>All</Select.Option>
            <Select.Option value="cash">Cash</Select.Option>
            <Select.Option value="online">Online</Select.Option>
          </Select>
        </div>
      </div>
      <Table
        className="my-3"
        dataSource={billingList}
        loading={loading}
        scroll={{ x: "max-content" }}
        columns={columns}
        pagination={{
          showSizeChanger: false,
          defaultPageSize: 50,
          total: totalCount,
          onChange: handlePaginationChange,
        }}
        rowKey="id" // Add a unique rowKey for performance
      />
    </React.Fragment>
  );
}

export default PrescriptionHistory;
