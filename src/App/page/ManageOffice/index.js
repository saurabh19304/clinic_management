// import {
//   Avatar,
//   Badge,
//   Button,
//   Drawer,
//   Dropdown,
//   Empty,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Row,
//   Segmented,
//   Select,
//   Space,
//   Table,
//   Tabs,
//   Tag,
//   Typography,
//   message,
//   Card,
//   Divider,
// } from "antd";

// import axios from "axios";
// import React, { useState, useEffect } from "react";
// import { useData } from "../../../context/data-context";
// import { useForm } from "antd/es/form/Form";
// import {
//   CloseCircleOutlined,
//   CloseOutlined,
//   DeleteOutlined,
//   DownOutlined,
//   PlusOutlined,
//   RightOutlined,
//   SettingOutlined,
//   SearchOutlined,
//   UserAddOutlined,
//   MailOutlined,
//   PhoneOutlined,
//   IdcardOutlined,
// } from "@ant-design/icons";
// import TabPane from "antd/es/tabs/TabPane";
// import dayjs from "dayjs";
// import { useAuth } from "../../../context/auth-context";

// const roles = {
//   All: null,
//   Doctor: 4,
//   Staff: 6,
//   Admin: 8,
// };

// const access = {
//   4: "Patient Profile, OPD Register",
//   6: "Appointment Confirmations, Daily Schedule",
//   7: "Ownership + Patient Profile, OPD Register",
//   8: "Ownership",
// };

// function ManageOffice() {
//   const authData = useAuth();
//   const currUserData = authData?.currUser;
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const [referForm] = useForm();
//   const [officeMembers, setOfficeMembers] = useState([]);
//   const [branchLoading, setBranchLoading] = useState(false);
//   const [submitLoader, setSubmitLoader] = useState(false);
//   const [openDocInfoDrawer, setOpenDocInfoDrawer] = useState(false);
//   const [selectedDocDetails, setSelectedDocDetails] = useState(null);
//   const [openReferModal, setOpenReferModal] = useState(false);
//   const [activeTab, setActiveTab] = useState("All");
//   const [contact, setContact] = useState(null);
//   const [doctorList, setDoctorList] = useState(null);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [openStatusModal, setOpenStatusModal] = useState(false);
//   const [invitedDoctorList, setInvitedDoctorList] = useState(null);
//   const [inviteRole, setInviteRole] = useState(null);
//   const [revokeLoading, setRevokeLoading] = useState(false);
//   const [totalCount, setTotalCount] = useState(0);
//   const [page, setPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);

//   useEffect(() => {
//     fetchofficeMembers({
//       page: page,
//       pageSize: pageSize,
//       branch: storedData?.selectedBranch,
//       roles: roles[activeTab],
//     });
//   }, [storedData]);

//   const fetchofficeMembers = (params = {}) => {
//     setBranchLoading(true);
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setTotalCount(res?.data?.count);
//         setOfficeMembers(res.data?.results);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setBranchLoading(false);
//       });
//   };

//   const columns = [
//     {
//       title: "Name",
//       key: "user",
//       render: (details) => {
//         const name = [4, 7].includes(details?.roles)
//           ? details?.registration?.name
//           : details?.user?.name;
//         return (
//           <div className="d-flex align-items-center">
//             <Badge
//               dot
//               color={details?.is_active ? "green" : "red"}
//               offset={[-8, 26]}
//             >
//               <Avatar className="mx-1" style={{ backgroundColor: '#7265e6' }}>
//                 {[
//                   name?.split(" ")[0]?.substring(0, 1) ?? "",
//                   name?.split(" ")[1]?.substring(0, 1) ?? "",
//                 ]?.join("")}
//               </Avatar>
//             </Badge>
//             <div className="ml-2">
//               <p className="m-0 th-16 th-fw-600">{name}</p>
//               <p className="m-0 th-12 text-muted">{details?.user?.email}</p>
//             </div>
//             <Tag
//               color={details?.is_active ? "green" : "red"}
//               className="ml-2"
//               style={{ borderRadius: '12px' }}
//             >
//               {details?.is_active ? "Active" : "Inactive"}
//             </Tag>
//           </div>
//         );
//       },
//     },
//     {
//       title: "Role",
//       key: "access_type",
//       render: (data) => {
//         let accessList = data?.roles_name?.split("_");
//         let accessString =
//           accessList?.length > 2
//             ? [accessList[2], accessList[1]]?.join(" + ")
//             : accessList?.pop();

//         return <span className="th-12 th-fw-500">{accessString ?? "N/A"}</span>;
//       },
//     },
//     {
//       title: "Permissions",
//       key: "access",
//       render: (data) => {
//         let accessList = access[data?.roles];
//         return <span className="text-muted">{accessList ?? "N/A"}</span>;
//       },
//     },
//     {
//       title: "Action",
//       key: "",
//       width: 100,
//       render: (record) => (
//         <Button
//           className="d-flex align-items-center"
//           onClick={() => {
//             setSelectedDocDetails(record);
//             setOpenDocInfoDrawer(true);
//           }}
//           type="text"
//           icon={<SettingOutlined />}
//         >
//           Manage
//         </Button>
//       ),
//     },
//   ];

//   const [invitationCount, setInvitationCount] = useState(0);
//   const [invitationLoading, setInvitationLoading] = useState(1);
//   const [invitaionPage, setInvitationPage] = useState(1);
//   const [invitaionPageSize, setInvitaionPageSize] = useState(5);
//   const [invitationActiveTab, setInvitationActiveTab] = useState(1);
  
//   useEffect(() => {
//     if (openStatusModal) {
//       invitationStatus({
//         page: invitaionPage,
//         page_size: invitaionPageSize,
//         is_accepted: invitationActiveTab == 2,
//         is_denied: invitationActiveTab == 3,
//       });
//     } else {
//       setInvitationPage(1);
//       setInvitaionPageSize(5);
//       setInvitationActiveTab(1);
//     }
//   }, [openStatusModal, invitaionPage, invitaionPageSize]);

//   function invitationStatus(params = {}) {
//     setInvitationLoading(true);
//     axios
//       .get(`apiV1/check-user/?branch=${storedData.selectedBranch}`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         setInvitedDoctorList(res.data?.results);
//         setInvitationCount(res?.data?.count);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setInvitationLoading(false);
//       });
//   }

//   const numberCheck = (contact_no) => {
//     setContact(contact_no);
//     setSearchLoading(true);
//     axios
//       .get(`apiV1/check-user/?contact=${contact_no}`)
//       .then((res) => {
//         if (res?.data?.length === 0) {
//           message.info("No contacts found! Add a new contact");
//         } else if (
//           Object.prototype.toString.call(res?.data[0]) === "[object Array]"
//         ) {
//           setDoctorList([]);
//         } else {
//           setDoctorList(res.data);
//         }
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setSearchLoading(false);
//       });
//   };

//   const referDocAndStaff = (values, newUser) => {
//     setSubmitLoader(true);
//     let formData = {};
//     if (newUser) {
//       formData = { branch: [storedData?.selectedBranch], ...values };
//     } else {
//       formData = {
//         branch: storedData?.selectedBranch,
//         ...values,
//         role: inviteRole == "Doctor" ? 4 : inviteRole == "Admin" ? 8 : 6,
//         is_invitation: true,
//       };
//     }
//     axios
//       .post(`apiV1/send-invitation/`, formData)
//       .then((res) => {
//         message.success(
//           `${formData.role == 4
//             ? "Doctor"
//             : formData.role == 8
//               ? "Admin"
//               : "Staff"
//           } invited successfully!`
//         );
//         setOpenReferModal(false);
//         setDoctorList(null);
//         setContact(null);
//         setInviteRole(null);
//         referForm.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setSubmitLoader(false);
//       });
//   };

//   const handleCloseDrawer = () => {
//     setOpenDocInfoDrawer(false);
//     setSelectedDocDetails(null);
//   };

//   function resendInvite(id) {
//     setRevokeLoading(true);
//     axios
//       .post(`/apiV1/resend-invite/`, { invitation_id: id })
//       .then((res) => {
//         message.success("Invitation Resent!");
//         invitationStatus({
//           page: invitaionPage,
//           page_size: invitaionPageSize,
//           is_accepted: invitationActiveTab == 2,
//           is_denied: invitationActiveTab == 3,
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setRevokeLoading(false);
//       });
//   }

//   function revokeOffer(id) {
//     setRevokeLoading(true);
//     axios
//       .post(`/apiV1/revoke-invite/`, { invitation_id: id })
//       .then((res) => {
//         message.success("Invitation Revoked!");
//         invitationStatus({
//           page: invitaionPage,
//           page_size: invitaionPageSize,
//           is_accepted: invitationActiveTab == 2,
//           is_denied: invitationActiveTab == 3,
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setRevokeLoading(false);
//       });
//   }

//   function alterMemberStatus(method, active) {
//     const formData = {};
//     if (method == "activity") {
//       formData.is_active = !active;
//     } else {
//       formData.is_deleted = true;
//     }
//     axios
//       .put(`/apiV1/team/${selectedDocDetails?.id}/`, formData)
//       .then((res) => {
//         message.success("Action executed successfully!");
//         handleCloseDrawer();
//         setPage(1);
//         fetchofficeMembers({
//           page: 1,
//           pageSize: pageSize,
//           branch: storedData?.selectedBranch,
//           roles: roles[activeTab],
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => { });
//   }

//   const columnsOfInvitation = [
//     {
//       title: "User",
//       key: "user",
//       render: (record) => (
//         <div>
//           <p className="m-0 th-16 th-fw-500">{record?.contact}</p>
//           <p className="m-0 th-14 th-grey ">
//             {record?.name} - Invited by{" "}
//             <span className="th-primary">{record?.invited_by}</span>
//           </p>
//           <p className="m-0 th-14 text-capitalize">
//             {record?.roles_name?.split("_").pop()?.toLowerCase()}
//           </p>
//         </div>
//       ),
//     },
//     {
//       title: "Invited Date",
//       key: "created_date",
//       dataIndex: "created_at",
//       render: (data) => <span>{dayjs(data).format("Do MMM, YYYY")}</span>,
//     },
//   ];

//   const getRoles = (roleNames) => {
//     let accessList = roleNames?.split("_");
//     let accessString =
//       accessList?.length > 2
//         ? [accessList[2], accessList[1]]?.join(" + ")
//         : accessList?.pop();
//     return accessString;
//   };

//   // CSS styles for the invite form grid
//   const inviteFormStyles = {
//     inviteFormGrid: {
//       display: 'grid',
//       gridTemplateColumns: '1fr 1fr',
//       gap: '16px',
//     },
//     fullWidthField: {
//       gridColumn: '1 / span 2',
//     },
//     searchSection: {
//       backgroundColor: '#f5f7fa',
//       borderRadius: '8px',
//       padding: '16px',
//       marginBottom: '20px'
//     },
//     roleCard: {
//       border: '1px solid #d9d9d9',
//       borderRadius: '8px',
//       padding: '12px',
//       marginBottom: '16px',
//       cursor: 'pointer',
//       transition: 'all 0.3s ease'
//     },
//     roleCardSelected: {
//       border: '2px solid #1890ff',
//       backgroundColor: '#e6f7ff'
//     },
//     userCard: {
//       border: '1px solid #e8e8e8',
//       borderRadius: '8px',
//       padding: '12px',
//       marginBottom: '12px',
//       cursor: 'pointer',
//       transition: 'all 0.2s ease'
//     },
//     userCardHover: {
//       boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
//       borderColor: '#1890ff'
//     }
//   };

//   return (
//     <>
//       <Card 
//         title="Team Management" 
//         extra={
//           <Space>
//             <Button
//               className="th-pointer"
//               onClick={() => setOpenStatusModal(true)}
//               icon={<MailOutlined />}
//             >
//               Invitation Status
//             </Button>
//             <Button
//               type="primary"
//               icon={<UserAddOutlined />}
//               onClick={() => setOpenReferModal(true)}
//             >
//               Invite Member
//             </Button>
//           </Space>
//         }
//         style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
//       >
//         <div className="mb-3">
//           <Segmented
//             value={activeTab}
//             onChange={(value) => {
//               setActiveTab(value);
//               setPage(1);
//               fetchofficeMembers({
//                 page: 1,
//                 pageSize: pageSize,
//                 branch: storedData?.selectedBranch,
//                 roles: roles[value],
//               });
//             }}
//             options={["All", "Doctor", "Staff", "Admin"]}
//             style={{ backgroundColor: '#f5f7fa', padding: '4px' }}
//           />
//         </div>
        
//         <Table
//           showHeader
//           columns={columns}
//           loading={branchLoading}
//           dataSource={officeMembers}
//           pagination={{
//             pageSize: pageSize,
//             total: totalCount,
//             onChange: (newPage, newPageSize) => {
//               setPage(newPage);
//               setPageSize(newPageSize);
//             },
//           }}
//           style={{ borderRadius: '8px', overflow: 'hidden' }}
//         />
//       </Card>

//       {/* Doctor Info Drawer */}
//       {openDocInfoDrawer && (
//         <Drawer
//           open={openDocInfoDrawer}
//           onClose={handleCloseDrawer}
//           width="500"
//           closeIcon={<CloseOutlined />}
//           title="Member Details"
//         >
//           <Row justify={"space-between"} align={"top"}>
//             <Space align="start">
//               {selectedDocDetails?.user?.avatar ? (
//                 <Avatar size={64} src={selectedDocDetails?.user?.avatar} />
//               ) : (
//                 <Avatar size={64} style={{ backgroundColor: '#7265e6', fontSize: '20px' }}>
//                   {[
//                     selectedDocDetails?.registration?.name
//                       ?.split(" ")[0]
//                       ?.substring(0, 1) ?? "",
//                     selectedDocDetails?.registration?.name
//                       ?.split(" ")[1]
//                       ?.substring(0, 1) ?? "",
//                   ]}
//                 </Avatar>
//               )}
//               <div className="">
//                 <Space>
//                   <p className="m-0 th-16 th-fw-600">
//                     {selectedDocDetails?.registration?.name}
//                   </p>
//                   <Tag
//                     color={
//                       selectedDocDetails?.is_active
//                         ? "green"
//                         : "red"
//                     }
//                   >
//                     {selectedDocDetails?.is_active ? "Active" : "Inactive"}
//                   </Tag>
//                 </Space>
//                 <p className="th-12 text-muted">
//                   Role: {getRoles(selectedDocDetails?.roles_name) ?? "N/A"}
//                 </p>
//               </div>
//             </Space>
//             {selectedDocDetails?.user?.id !== currUserData?.id && (
//               <Space>
//                 <Dropdown
//                   placement="bottomRight"
//                   menu={{
//                     items: [
//                       {
//                         key: "1",
//                         label: (
//                           <Popconfirm
//                             title={`Are you sure to mark ${selectedDocDetails?.user?.name
//                               } ${selectedDocDetails?.is_active ? "Inactive" : "Active"
//                               }?`}
//                             okText={"Yes"}
//                             onConfirm={() => {
//                               alterMemberStatus(
//                                 "activity",
//                                 selectedDocDetails?.is_active
//                               );
//                             }}
//                           >
//                             Mark as{" "}
//                             {selectedDocDetails?.is_active ? "Inactive" : "Active"}
//                           </Popconfirm>
//                         ),
//                         className: "th-12",
//                         icon: <CloseCircleOutlined />,
//                       },
//                       {
//                         key: "2",
//                         label: (
//                           <Popconfirm
//                             title={`Are you sure to remove ${selectedDocDetails?.user?.name} ?`}
//                             okText={"Yes"}
//                             onConfirm={() => {
//                               alterMemberStatus("delete");
//                             }}
//                           >
//                             Remove
//                           </Popconfirm>
//                         ),
//                         className: "th-12",
//                         icon: <DeleteOutlined />,
//                         danger: true,
//                       },
//                     ],
//                   }}
//                   trigger={["click"]}
//                 >
//                   <Button icon={<DownOutlined />} type="text">Actions</Button>
//                 </Dropdown>
//               </Space>
//             )}
//           </Row>
          
//           <Divider />
          
//           <Tabs tabBarGutter={16} className="h-100">
//             <TabPane tab="Details" key="1">
//               <div className="detail-list">
//                 <div className="detail-item">
//                   <span className="detail-label">Contact:</span>
//                   <span className="detail-value">{selectedDocDetails?.user?.contact || "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Email:</span>
//                   <span className="detail-value">{selectedDocDetails?.user?.email || "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Experience:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.total_experience ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Speciality:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.practice_specialty ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Qualification:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.qualification ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Registration Authority:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.registration_authority ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Registration No:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.registration_no ?? "N/A"}</span>
//                 </div>
//               </div>
//             </TabPane>
//           </Tabs>
//         </Drawer>
//       )}

//       {/* Invite Modal */}
//       <Modal
//         title={
//           <div className="d-flex align-items-center">
//             <UserAddOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
//             <span>Invite Team Member</span>
//           </div>
//         }
//         open={openReferModal}
//         footer={null}
//         maskClosable={false}
//         onCancel={() => {
//           setOpenReferModal(false);
//           setDoctorList(null);
//           setContact(null);
//           setInviteRole(null);
//           referForm.resetFields();
//         }}
//         width={700}
//         style={{ top: 20 }}
//       >
//         <div style={inviteFormStyles.searchSection}>
//           <div className="d-flex justify-content-center align-items-center">
//             <Input
//               placeholder="Search by contact number or email"
//               className="w-100"
//               value={contact}
//               prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
//               onKeyDown={(e) => {
//                 if (e.key == "Enter") {
//                   numberCheck(e.target.value);
//                 }
//               }}
//               onChange={(e) => setContact(e.target.value)}
//               style={{ padding: '10px 12px', borderRadius: '6px' }}
//             />
//             <Button
//               loading={searchLoading}
//               type="primary"
//               onClick={() => numberCheck(contact)}
//               icon={<SearchOutlined />}
//               style={{ marginLeft: '8px', borderRadius: '6px' }}
//             >
//               Search
//             </Button>
//           </div>
//         </div>
        
//         {doctorList ? (
//           doctorList?.length == 0 ? (
//             <Form
//               form={referForm}
//               name="referForm"
//               initialValues={{ remember: true }}
//               onFinish={(values) => {
//                 referDocAndStaff(values, true);
//               }}
//               autoComplete="off"
//               layout="vertical"
//               size="middle"
//             >
//               <div className="mb-3">
//                 <label className="th-fw-500">Select Role</label>
//                 <div className="d-flex gap-3 mt-2">
//                   {['Doctor', 'Staff', 'Admin'].map(role => (
//                     <div 
//                       key={role}
//                       style={{
//                         ...inviteFormStyles.roleCard,
//                         ...(inviteRole === role ? inviteFormStyles.roleCardSelected : {})
//                       }}
//                       onClick={() => setInviteRole(role)}
//                     >
//                       <div className="text-center">
//                         <div style={{ fontSize: '24px', marginBottom: '8px', color: inviteRole === role ? '#1890ff' : '#595959' }}>
//                           {role === 'Doctor' ? <IdcardOutlined /> : 
//                            role === 'Staff' ? <UserAddOutlined /> : <SettingOutlined />}
//                         </div>
//                         <div className="th-fw-500">{role}</div>
//                         <div className="th-12 text-muted mt-1">
//                           {role === 'Doctor' ? 'Medical professionals' : 
//                            role === 'Staff' ? 'Office and support staff' : 'Administrative access'}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
              
//               {inviteRole && (
//                 <>
//                   <Divider />
                  
//                   <div style={inviteFormStyles.inviteFormGrid}>
//                     <Form.Item
//                       initialValue={contact}
//                       label="Contact Number"
//                       name="contact"
//                       rules={[
//                         { required: true },
//                         {
//                           validator(_, value) {
//                             if (value && value?.length !== 10) {
//                               return Promise.reject(
//                                 "Invalid contact number!"
//                               );
//                             }
//                             if (!value) {
//                               return Promise.reject(
//                                 "Enter contact number!"
//                               );
//                             }
//                             return Promise.resolve();
//                           },
//                         },
//                       ]}
//                     >
//                       <Input 
//                         prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         maxLength={10} 
//                         placeholder="10-digit contact number" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Email Address"
//                       name="email"
//                       rules={[
//                         {
//                           required: inviteRole == "Doctor",
//                           message: "Please input your Email!",
//                         },
//                       ]}
//                     >
//                       <Input 
//                         prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Email address" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="First Name"
//                       name="first_name"
//                       rules={[{ required: true, message: "Required!" }]}
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="First name" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Middle Name"
//                       name="middle_name"
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Middle name" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Last Name"
//                       name="last_name"
//                       rules={[{ required: true, message: "Required!" }]}
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Last name" 
//                       />
//                     </Form.Item>
                    
//                     {inviteRole == "Doctor" && (
//                       <Form.Item
//                         label="Registration Number"
//                         name="registration_no"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please input your Registration Number!",
//                           },
//                         ]}
//                       >
//                         <Input 
//                           prefix={<IdcardOutlined style={{ color: '#bfbfbf' }} />}
//                           style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                           placeholder="Medical registration number" 
//                         />
//                       </Form.Item>
//                     )}
                    
//                     <div style={inviteFormStyles.fullWidthField}>
//                       <Form.Item 
//                         label="Access Level" 
//                         name={"role"} 
//                         required
//                       >
//                         {inviteRole == "Doctor" ? (
//                           <Radio.Group defaultValue={4}>
//                             <Radio value={7}>Administrator (Full access)</Radio>
//                             <Radio value={4}>Doctor (Clinical access)</Radio>
//                           </Radio.Group>
//                         ) : (
//                           <Radio.Group defaultValue={6}>
//                             <Radio value={6}>Reception (Limited access)</Radio>
//                           </Radio.Group>
//                         )}
//                       </Form.Item>
//                     </div>
//                   </div>
                  
//                   <Divider />
                  
//                   <div className="d-flex justify-content-end">
//                     <Button
//                       onClick={() => {
//                         setOpenReferModal(false);
//                         setDoctorList(null);
//                         setContact(null);
//                         setInviteRole(null);
//                         referForm.resetFields();
//                       }}
//                       style={{ marginRight: '12px', borderRadius: '6px' }}
//                     >
//                       Cancel
//                     </Button>
//                     <Button
//                       type="primary"
//                       htmlType="submit"
//                       loading={submitLoader}
//                       style={{ borderRadius: '6px' }}
//                     >
//                       Send Invitation
//                     </Button>
//                   </div>
//                 </>
//               )}
//             </Form>
//           ) : (
//             <div className="d-flex flex-column">
//               <div className="mb-3">
//                 <label className="th-fw-500">Select Role for Invitation</label>
//                 <Select
//                   className="w-100 mt-2"
//                   onChange={(e) => {
//                     setInviteRole(e);
//                   }}
//                   value={inviteRole}
//                   placeholder="Choose role"
//                   style={{ borderRadius: '6px' }}
//                 >
//                   <Select.Option value="Doctor">Doctor</Select.Option>
//                   <Select.Option value="Staff">Staff</Select.Option>
//                   <Select.Option value="Admin">Admin</Select.Option>
//                 </Select>
//               </div>
              
//               <div className="mt-3">
//                 <label className="th-fw-500">Select User to Invite</label>
//                 {doctorList?.map((each) => (
//                   <div
//                     key={each?.id}
//                     style={inviteFormStyles.userCard}
//                     onMouseEnter={(e) => {
//                       e.currentTarget.style.backgroundColor = '#f9f9f9';
//                     }}
//                     onMouseLeave={(e) => {
//                       e.currentTarget.style.backgroundColor = 'white';
//                     }}
//                     onClick={() => {
//                       if (!inviteRole) {
//                         return message.error("Please select a role first!");
//                       }
//                       referDocAndStaff(
//                         {
//                           doctor_user: each?.id,
//                           doctor: each?.doctor,
//                         },
//                         false
//                       );
//                     }}
//                   >
//                     <div className="d-flex justify-content-between align-items-center">
//                       <Space>
//                         <Avatar size={40} style={{ backgroundColor: '#7265e6' }}>
//                           {each?.name?.substring(0, 1)}
//                         </Avatar>
//                         <div className="">
//                           <Typography className="th-fw-500">{each?.name}</Typography>
//                           <Typography className="th-12 text-muted">
//                             {each?.email} • {each?.contact}
//                           </Typography>
//                         </div>
//                       </Space>
//                       <Button
//                         type="primary"
//                         size="small"
//                         icon={<RightOutlined />}
//                         style={{ borderRadius: '6px' }}
//                       >
//                         Invite
//                       </Button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )
//         ) : (
//           <Empty 
//             description="Search for users to invite" 
//             image={Empty.PRESENTED_IMAGE_SIMPLE}
//           />
//         )}
//       </Modal>

//       {/* Invitations Status Modal */}
//       <Modal
//         title="Invitation Status"
//         open={openStatusModal}
//         footer={null}
//         onCancel={() => {
//           setOpenStatusModal(false);
//         }}
//         width={900}
//         style={{ top: 20 }}
//       >
//         <Tabs
//           onChange={(key) => {
//             setInvitationActiveTab(key);
//             invitationStatus({
//               page: 1,
//               page_size: invitaionPageSize,
//               is_accepted: key == 2,
//               is_denied: key == 3,
//             });
//           }}
//           tabBarGutter={16}
//           className="h-100"
//         >
//           <TabPane tab="Pending" key="1">
//             <Table
//               showHeader
//               columns={[
//                 ...columnsOfInvitation,
//                 {
//                   title: "Action",
//                   key: "",
//                   render: (record) =>
//                     record?.status ? (
//                       <Space>
//                         <Button
//                           size="small"
//                           onClick={() => resendInvite(record?.id)}
//                           icon={<MailOutlined />}
//                         >
//                           Resend
//                         </Button>
//                         <Popconfirm
//                           title="Are you sure you want to revoke this invitation?"
//                           okText="Yes"
//                           cancelText="No"
//                           onConfirm={() => revokeOffer(record?.id)}
//                         >
//                           <Button size="small" danger icon={<CloseOutlined />}>
//                             Revoke
//                           </Button>
//                         </Popconfirm>
//                       </Space>
//                     ) : (
//                       <Tag color="error">REVOKED</Tag>
//                     ),
//                 },
//               ]}
//               loading={invitationLoading}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//               scroll={{ x: "max-scroll", y: 300 }}
//             />
//           </TabPane>
//           <TabPane tab="Accepted" key="2">
//             <Table
//               showHeader
//               loading={invitationLoading}
//               columns={columnsOfInvitation}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//             />
//           </TabPane>
//           <TabPane tab="Rejected" key="3">
//             <Table
//               showHeader
//               loading={invitationLoading}
//               columns={columnsOfInvitation}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//             />
//           </TabPane>
//         </Tabs>
//       </Modal>

//       <style jsx>{`
//         .detail-list {
//           display: flex;
//           flex-direction: column;
//           gap: 12px;
//         }
//         .detail-item {
//           display: flex;
//           justify-content: space-between;
//           padding: 8px 0;
//           border-bottom: 1px solid #f0f0f0;
//         }
//         .detail-label {
//           font-weight: 500;
//           color: #595959;
//         }
//         .detail-value {
//           color: #262626;
//         }
//         @media (max-width: 768px) {
//           .invite-form-grid {
//             grid-template-columns: 1fr;
//           }
//           .full-width-field {
//             grid-column: 1;
//           }
//         }
//       `}</style>
//     </>
//   );
// }

// export default ManageOffice;



// import {
//   Avatar,
//   Badge,
//   Button,
//   Drawer,
//   Dropdown,
//   Empty,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Row,
//   Segmented,
//   Select,
//   Space,
//   Table,
//   Tabs,
//   Tag,
//   Typography,
//   message,
//   Card,
//   Divider,
// } from "antd";

// import axios from "axios";
// import React, { useState, useEffect } from "react";
// import { useData } from "../../../context/data-context";
// import { useForm } from "antd/es/form/Form";
// import {
//   CloseCircleOutlined,
//   CloseOutlined,
//   DeleteOutlined,
//   DownOutlined,
//   PlusOutlined,
//   RightOutlined,
//   SettingOutlined,
//   SearchOutlined,
//   UserAddOutlined,
//   MailOutlined,
//   PhoneOutlined,
//   IdcardOutlined,
// } from "@ant-design/icons";
// import TabPane from "antd/es/tabs/TabPane";
// import dayjs from "dayjs";
// import { useAuth } from "../../../context/auth-context";

// const roles = {
//   All: null,
//   Doctor: 4,
//   Staff: 6,
//   Admin: 8,
// };

// const access = {
//   4: "Patient Profile, OPD Register",
//   6: "Appointment Confirmations, Daily Schedule",
//   7: "Ownership + Patient Profile, OPD Register",
//   8: "Ownership",
// };

// function ManageOffice() {
//   const authData = useAuth();
//   const currUserData = authData?.currUser;
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const [referForm] = useForm();
//   const [officeMembers, setOfficeMembers] = useState([]);
//   const [branchLoading, setBranchLoading] = useState(false);
//   const [submitLoader, setSubmitLoader] = useState(false);
//   const [openDocInfoDrawer, setOpenDocInfoDrawer] = useState(false);
//   const [selectedDocDetails, setSelectedDocDetails] = useState(null);
//   const [openReferModal, setOpenReferModal] = useState(false);
//   const [activeTab, setActiveTab] = useState("All");
//   const [contact, setContact] = useState(null);
//   const [doctorList, setDoctorList] = useState(null);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [openStatusModal, setOpenStatusModal] = useState(false);
//   const [invitedDoctorList, setInvitedDoctorList] = useState(null);
//   const [inviteRole, setInviteRole] = useState(null);
//   const [revokeLoading, setRevokeLoading] = useState(false);
//   const [totalCount, setTotalCount] = useState(0);
//   const [page, setPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);

//   useEffect(() => {
//     fetchofficeMembers({
//       page: page,
//       pageSize: pageSize,
//       branch: storedData?.selectedBranch,
//       roles: roles[activeTab],
//     });
//   }, [storedData]);

//   const fetchofficeMembers = (params = {}) => {
//     setBranchLoading(true);
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setTotalCount(res?.data?.count);
//         setOfficeMembers(res.data?.results);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setBranchLoading(false);
//       });
//   };

//   const columns = [
//     {
//       title: "Name",
//       key: "user",
//       render: (details) => {
//         const name = [4, 7].includes(details?.roles)
//           ? details?.registration?.name
//           : details?.user?.name;
        
//         // Extract first and last name from the full name
//         const nameParts = name?.split(" ") || [];
//         const firstName = nameParts[0] || "";
//         const lastName = nameParts.slice(1).join(" ") || "";

//         return (
//           <div className="d-flex align-items-center">
//             <Badge
//               dot
//               color={details?.is_active ? "green" : "red"}
//               offset={[-8, 26]}
//             >
//               {/* Use avatar if available, otherwise use initials */}
//               {details?.user?.avatar ? (
//                 <Avatar className="mx-1" src={details.user.avatar} />
//               ) : (
//                 <Avatar className="mx-1" style={{ backgroundColor: '#7265e6' }}>
//                   {[
//                     firstName?.substring(0, 1) ?? "",
//                     lastName?.substring(0, 1) ?? "",
//                   ]?.join("")}
//                 </Avatar>
//               )}
//             </Badge>
//             <div className="ml-2">
//               <p className="m-0 th-16 th-fw-600">{name}</p>
//               <p className="m-0 th-12 text-muted">{details?.user?.email}</p>
//             </div>
//             <Tag
//               color={details?.is_active ? "green" : "red"}
//               className="ml-2"
//               style={{ borderRadius: '12px' }}
//             >
//               {details?.is_active ? "Active" : "Inactive"}
//             </Tag>
//           </div>
//         );
//       },
//     },
//     {
//       title: "Role",
//       key: "access_type",
//       render: (data) => {
//         let accessList = data?.roles_name?.split("_");
//         let accessString =
//           accessList?.length > 2
//             ? [accessList[2], accessList[1]]?.join(" + ")
//             : accessList?.pop();

//         return <span className="th-12 th-fw-500">{accessString ?? "N/A"}</span>;
//       },
//     },
//     {
//       title: "Permissions",
//       key: "access",
//       render: (data) => {
//         let accessList = access[data?.roles];
//         return <span className="text-muted">{accessList ?? "N/A"}</span>;
//       },
//     },
//     {
//       title: "Action",
//       key: "",
//       width: 100,
//       render: (record) => (
//         <Button
//           className="d-flex align-items-center"
//           onClick={() => {
//             setSelectedDocDetails(record);
//             setOpenDocInfoDrawer(true);
//           }}
//           type="text"
//           icon={<SettingOutlined />}
//         >
//           Manage
//         </Button>
//       ),
//     },
//   ];

//   const [invitationCount, setInvitationCount] = useState(0);
//   const [invitationLoading, setInvitationLoading] = useState(1);
//   const [invitaionPage, setInvitationPage] = useState(1);
//   const [invitaionPageSize, setInvitaionPageSize] = useState(5);
//   const [invitationActiveTab, setInvitationActiveTab] = useState(1);
  
//   useEffect(() => {
//     if (openStatusModal) {
//       invitationStatus({
//         page: invitaionPage,
//         page_size: invitaionPageSize,
//         is_accepted: invitationActiveTab == 2,
//         is_denied: invitationActiveTab == 3,
//       });
//     } else {
//       setInvitationPage(1);
//       setInvitaionPageSize(5);
//       setInvitationActiveTab(1);
//     }
//   }, [openStatusModal, invitaionPage, invitaionPageSize]);

//   function invitationStatus(params = {}) {
//     setInvitationLoading(true);
//     axios
//       .get(`apiV1/check-user/?branch=${storedData.selectedBranch}`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         setInvitedDoctorList(res.data?.results);
//         setInvitationCount(res?.data?.count);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setInvitationLoading(false);
//       });
//   }

//   const numberCheck = (contact_no) => {
//     setContact(contact_no);
//     setSearchLoading(true);
//     axios
//       .get(`apiV1/check-user/?contact=${contact_no}`)
//       .then((res) => {
//         if (res?.data?.length === 0) {
//           message.info("No contacts found! Add a new contact");
//           setDoctorList([]);
//         } else if (Array.isArray(res?.data)) {
//           // Process the array response with avatar, name, and last_name fields
//           const users = res.data.map(user => ({
//             id: user.id,
//             name: user.name || "Unknown User",
//             email: user.email,
//             contact: user.contact,
//             avatar: user.avatar, // Avatar URL from API
//             last_name: user.last_name, // Last name from API
//             roles: user.roles,
//             doctor: user.doctor
//           }));
//           setDoctorList(users);
//         } else {
//           setDoctorList([]);
//         }
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//         setDoctorList([]);
//       })
//       .finally(() => {
//         setSearchLoading(false);
//       });
//   };

//   const referDocAndStaff = (values, newUser) => {
//     setSubmitLoader(true);
//     let formData = {};
//     if (newUser) {
//       formData = { branch: [storedData?.selectedBranch], ...values };
//     } else {
//       formData = {
//         branch: storedData?.selectedBranch,
//         ...values,
//         role: inviteRole == "Doctor" ? 4 : inviteRole == "Admin" ? 8 : 6,
//         is_invitation: true,
//       };
//     }
//     axios
//       .post(`apiV1/send-invitation/`, formData)
//       .then((res) => {
//         message.success(
//           `${formData.role == 4
//             ? "Doctor"
//             : formData.role == 8
//               ? "Admin"
//               : "Staff"
//           } invited successfully!`
//         );
//         setOpenReferModal(false);
//         setDoctorList(null);
//         setContact(null);
//         setInviteRole(null);
//         referForm.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setSubmitLoader(false);
//       });
//   };

//   const handleCloseDrawer = () => {
//     setOpenDocInfoDrawer(false);
//     setSelectedDocDetails(null);
//   };

//   function resendInvite(id) {
//     setRevokeLoading(true);
//     axios
//       .post(`/apiV1/resend-invite/`, { invitation_id: id })
//       .then((res) => {
//         message.success("Invitation Resent!");
//         invitationStatus({
//           page: invitaionPage,
//           page_size: invitaionPageSize,
//           is_accepted: invitationActiveTab == 2,
//           is_denied: invitationActiveTab == 3,
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setRevokeLoading(false);
//       });
//   }

//   function revokeOffer(id) {
//     setRevokeLoading(true);
//     axios
//       .post(`/apiV1/revoke-invite/`, { invitation_id: id })
//       .then((res) => {
//         message.success("Invitation Revoked!");
//         invitationStatus({
//           page: invitaionPage,
//           page_size: invitaionPageSize,
//           is_accepted: invitationActiveTab == 2,
//           is_denied: invitationActiveTab == 3,
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setRevokeLoading(false);
//       });
//   }

//   function alterMemberStatus(method, active) {
//     const formData = {};
//     if (method == "activity") {
//       formData.is_active = !active;
//     } else {
//       formData.is_deleted = true;
//     }
//     axios
//       .put(`/apiV1/team/${selectedDocDetails?.id}/`, formData)
//       .then((res) => {
//         message.success("Action executed successfully!");
//         handleCloseDrawer();
//         setPage(1);
//         fetchofficeMembers({
//           page: 1,
//           pageSize: pageSize,
//           branch: storedData?.selectedBranch,
//           roles: roles[activeTab],
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => { });
//   }

//   const columnsOfInvitation = [
//     {
//       title: "User",
//       key: "user",
//       render: (record) => (
//         <div>
//           <p className="m-0 th-16 th-fw-500">{record?.contact}</p>
//           <p className="m-0 th-14 th-grey ">
//             {record?.name} - Invited by{" "}
//             <span className="th-primary">{record?.invited_by}</span>
//           </p>
//           <p className="m-0 th-14 text-capitalize">
//             {record?.roles_name?.split("_").pop()?.toLowerCase()}
//           </p>
//         </div>
//       ),
//     },
//     {
//       title: "Invited Date",
//       key: "created_date",
//       dataIndex: "created_at",
//       render: (data) => <span>{dayjs(data).format("Do MMM, YYYY")}</span>,
//     },
//   ];

//   const getRoles = (roleNames) => {
//     let accessList = roleNames?.split("_");
//     let accessString =
//       accessList?.length > 2
//         ? [accessList[2], accessList[1]]?.join(" + ")
//         : accessList?.pop();
//     return accessString;
//   };

//   // CSS styles for the invite form grid
//   const inviteFormStyles = {
//     inviteFormGrid: {
//       display: 'grid',
//       gridTemplateColumns: '1fr 1fr',
//       gap: '16px',
//     },
//     fullWidthField: {
//       gridColumn: '1 / span 2',
//     },
//     searchSection: {
//       backgroundColor: '#f5f7fa',
//       borderRadius: '8px',
//       padding: '16px',
//       marginBottom: '20px'
//     },
//     roleCard: {
//       border: '1px solid #d9d9d9',
//       borderRadius: '8px',
//       padding: '12px',
//       marginBottom: '16px',
//       cursor: 'pointer',
//       transition: 'all 0.3s ease'
//     },
//     roleCardSelected: {
//       border: '2px solid #1890ff',
//       backgroundColor: '#e6f7ff'
//     },
//     userCard: {
//       border: '1px solid #e8e8e8',
//       borderRadius: '8px',
//       padding: '12px',
//       marginBottom: '12px',
//       cursor: 'pointer',
//       transition: 'all 0.2s ease'
//     },
//     userCardHover: {
//       boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
//       borderColor: '#1890ff'
//     }
//   };

//   return (
//     <>
//       <Card 
//         title="Team Management" 
//         extra={
//           <Space>
//             <Button
//               className="th-pointer"
//               onClick={() => setOpenStatusModal(true)}
//               icon={<MailOutlined />}
//             >
//               Invitation Status
//             </Button>
//             <Button
//               type="primary"
//               icon={<UserAddOutlined />}
//               onClick={() => setOpenReferModal(true)}
//             >
//               Invite Member
//             </Button>
//           </Space>
//         }
//         style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
//       >
//         <div className="mb-3">
//           <Segmented
//             value={activeTab}
//             onChange={(value) => {
//               setActiveTab(value);
//               setPage(1);
//               fetchofficeMembers({
//                 page: 1,
//                 pageSize: pageSize,
//                 branch: storedData?.selectedBranch,
//                 roles: roles[value],
//               });
//             }}
//             options={["All", "Doctor", "Staff", "Admin"]}
//             style={{ backgroundColor: '#f5f7fa', padding: '4px' }}
//           />
//         </div>
        
//         <Table
//           showHeader
//           columns={columns}
//           loading={branchLoading}
//           dataSource={officeMembers}
//           pagination={{
//             pageSize: pageSize,
//             total: totalCount,
//             onChange: (newPage, newPageSize) => {
//               setPage(newPage);
//               setPageSize(newPageSize);
//             },
//           }}
//           style={{ borderRadius: '8px', overflow: 'hidden' }}
//         />
//       </Card>

//       {/* Doctor Info Drawer */}
//       {openDocInfoDrawer && (
//         <Drawer
//           open={openDocInfoDrawer}
//           onClose={handleCloseDrawer}
//           width="500"
//           closeIcon={<CloseOutlined />}
//           title="Member Details"
//         >
//           <Row justify={"space-between"} align={"top"}>
//             <Space align="start">
//               {selectedDocDetails?.user?.avatar ? (
//                 <Avatar size={64} src={selectedDocDetails?.user?.avatar} />
//               ) : (
//                 <Avatar size={64} style={{ backgroundColor: '#7265e6', fontSize: '20px' }}>
//                   {[
//                     selectedDocDetails?.registration?.name
//                       ?.split(" ")[0]
//                       ?.substring(0, 1) ?? "",
//                     selectedDocDetails?.registration?.name
//                       ?.split(" ")[1]
//                       ?.substring(0, 1) ?? "",
//                   ]}
//                 </Avatar>
//               )}
//               <div className="">
//                 <Space>
//                   <p className="m-0 th-16 th-fw-600">
//                     {selectedDocDetails?.registration?.name}
//                   </p>
//                   <Tag
//                     color={
//                       selectedDocDetails?.is_active
//                         ? "green"
//                         : "red"
//                     }
//                   >
//                     {selectedDocDetails?.is_active ? "Active" : "Inactive"}
//                   </Tag>
//                 </Space>
//                 <p className="th-12 text-muted">
//                   Role: {getRoles(selectedDocDetails?.roles_name) ?? "N/A"}
//                 </p>
//               </div>
//             </Space>
//             {selectedDocDetails?.user?.id !== currUserData?.id && (
//               <Space>
//                 <Dropdown
//                   placement="bottomRight"
//                   menu={{
//                     items: [
//                       {
//                         key: "1",
//                         label: (
//                           <Popconfirm
//                             title={`Are you sure to mark ${selectedDocDetails?.user?.name
//                               } ${selectedDocDetails?.is_active ? "Inactive" : "Active"
//                               }?`}
//                             okText={"Yes"}
//                             onConfirm={() => {
//                               alterMemberStatus(
//                                 "activity",
//                                 selectedDocDetails?.is_active
//                               );
//                             }}
//                           >
//                             Mark as{" "}
//                             {selectedDocDetails?.is_active ? "Inactive" : "Active"}
//                           </Popconfirm>
//                         ),
//                         className: "th-12",
//                         icon: <CloseCircleOutlined />,
//                       },
//                       {
//                         key: "2",
//                         label: (
//                           <Popconfirm
//                             title={`Are you sure to remove ${selectedDocDetails?.user?.name} ?`}
//                             okText={"Yes"}
//                             onConfirm={() => {
//                               alterMemberStatus("delete");
//                             }}
//                           >
//                             Remove
//                           </Popconfirm>
//                         ),
//                         className: "th-12",
//                         icon: <DeleteOutlined />,
//                         danger: true,
//                       },
//                     ],
//                   }}
//                   trigger={["click"]}
//                 >
//                   <Button icon={<DownOutlined />} type="text">Actions</Button>
//                 </Dropdown>
//               </Space>
//             )}
//           </Row>
          
//           <Divider />
          
//           <Tabs tabBarGutter={16} className="h-100">
//             <TabPane tab="Details" key="1">
//               <div className="detail-list">
//                 <div className="detail-item">
//                   <span className="detail-label">Contact:</span>
//                   <span className="detail-value">{selectedDocDetails?.user?.contact || "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Email:</span>
//                   <span className="detail-value">{selectedDocDetails?.user?.email || "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Experience:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.total_experience ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Speciality:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.practice_specialty ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Qualification:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.qualification ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Registration Authority:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.registration_authority ?? "N/A"}</span>
//                 </div>
//                 <div className="detail-item">
//                   <span className="detail-label">Registration No:</span>
//                   <span className="detail-value">{selectedDocDetails?.registration?.registration_no ?? "N/A"}</span>
//                 </div>
//               </div>
//             </TabPane>
//           </Tabs>
//         </Drawer>
//       )}

//       {/* Invite Modal */}
//       <Modal
//         title={
//           <div className="d-flex align-items-center">
//             <UserAddOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
//             <span>Invite Team Member</span>
//           </div>
//         }
//         open={openReferModal}
//         footer={null}
//         maskClosable={false}
//         onCancel={() => {
//           setOpenReferModal(false);
//           setDoctorList(null);
//           setContact(null);
//           setInviteRole(null);
//           referForm.resetFields();
//         }}
//         width={700}
//         style={{ top: 20 }}
//       >
//         <div style={inviteFormStyles.searchSection}>
//           <div className="d-flex justify-content-center align-items-center">
//             <Input
//               placeholder="Search by contact number or email"
//               className="w-100"
//               value={contact}
//               prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
//               onKeyDown={(e) => {
//                 if (e.key == "Enter") {
//                   numberCheck(e.target.value);
//                 }
//               }}
//               onChange={(e) => setContact(e.target.value)}
//               style={{ padding: '10px 12px', borderRadius: '6px' }}
//             />
//             <Button
//               loading={searchLoading}
//               type="primary"
//               onClick={() => numberCheck(contact)}
//               icon={<SearchOutlined />}
//               style={{ marginLeft: '8px', borderRadius: '6px' }}
//             >
//               Search
//             </Button>
//           </div>
//         </div>
        
//         {doctorList ? (
//           doctorList?.length == 0 ? (
//             <Form
//               form={referForm}
//               name="referForm"
//               initialValues={{ remember: true }}
//               onFinish={(values) => {
//                 referDocAndStaff(values, true);
//               }}
//               autoComplete="off"
//               layout="vertical"
//               size="middle"
//             >
//               <div className="mb-3">
//                 <label className="th-fw-500">Select Role</label>
//                 <div className="d-flex gap-3 mt-2">
//                   {['Doctor', 'Staff', 'Admin'].map(role => (
//                     <div 
//                       key={role}
//                       style={{
//                         ...inviteFormStyles.roleCard,
//                         ...(inviteRole === role ? inviteFormStyles.roleCardSelected : {})
//                       }}
//                       onClick={() => setInviteRole(role)}
//                     >
//                       <div className="text-center">
//                         <div style={{ fontSize: '24px', marginBottom: '8px', color: inviteRole === role ? '#1890ff' : '#595959' }}>
//                           {role === 'Doctor' ? <IdcardOutlined /> : 
//                            role === 'Staff' ? <UserAddOutlined /> : <SettingOutlined />}
//                         </div>
//                         <div className="th-fw-500">{role}</div>
//                         <div className="th-12 text-muted mt-1">
//                           {role === 'Doctor' ? 'Medical professionals' : 
//                            role === 'Staff' ? 'Office and support staff' : 'Administrative access'}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
              
//               {inviteRole && (
//                 <>
//                   <Divider />
                  
//                   <div style={inviteFormStyles.inviteFormGrid}>
//                     <Form.Item
//                       initialValue={contact}
//                       label="Contact Number"
//                       name="contact"
//                       rules={[
//                         { required: true },
//                         {
//                           validator(_, value) {
//                             if (value && value?.length !== 10) {
//                               return Promise.reject(
//                                 "Invalid contact number!"
//                               );
//                             }
//                             if (!value) {
//                               return Promise.reject(
//                                 "Enter contact number!"
//                               );
//                             }
//                             return Promise.resolve();
//                           },
//                         },
//                       ]}
//                     >
//                       <Input 
//                         prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         maxLength={10} 
//                         placeholder="10-digit contact number" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Email Address"
//                       name="email"
//                       rules={[
//                         {
//                           required: inviteRole == "Doctor",
//                           message: "Please input your Email!",
//                         },
//                       ]}
//                     >
//                       <Input 
//                         prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Email address" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="First Name"
//                       name="first_name"
//                       rules={[{ required: true, message: "Required!" }]}
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="First name" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Middle Name"
//                       name="middle_name"
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Middle name" 
//                       />
//                     </Form.Item>
                    
//                     <Form.Item
//                       label="Last Name"
//                       name="last_name"
//                       rules={[{ required: true, message: "Required!" }]}
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Last name" 
//                       />
//                     </Form.Item>
                    
//                     {/* Avatar URL field (optional) */}
//                     <Form.Item
//                       label="Profile Picture URL"
//                       name="avatar"
//                     >
//                       <Input 
//                         style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                         placeholder="Avatar image URL (optional)" 
//                       />
//                     </Form.Item>
                    
//                     {inviteRole == "Doctor" && (
//                       <Form.Item
//                         label="Registration Number"
//                         name="registration_no"
//                         rules={[
//                           {
//                             required: true,
//                             message: "Please input your Registration Number!",
//                           },
//                         ]}
//                       >
//                         <Input 
//                           prefix={<IdcardOutlined style={{ color: '#bfbfbf' }} />}
//                           style={{ padding: "10px 12px", borderRadius: '6px' }} 
//                           placeholder="Medical registration number" 
//                         />
//                       </Form.Item>
//                     )}
                    
//                     <div style={inviteFormStyles.fullWidthField}>
//                       <Form.Item 
//                         label="Access Level" 
//                         name={"role"} 
//                         required
//                       >
//                         {inviteRole == "Doctor" ? (
//                           <Radio.Group defaultValue={4}>
//                             <Radio value={7}>Administrator (Full access)</Radio>
//                             <Radio value={4}>Doctor (Clinical access)</Radio>
//                           </Radio.Group>
//                         ) : (
//                           <Radio.Group defaultValue={6}>
//                             <Radio value={6}>Reception (Limited access)</Radio>
//                           </Radio.Group>
//                         )}
//                       </Form.Item>
//                     </div>
//                   </div>
                  
//                   <Divider />
                  
//                   <div className="d-flex justify-content-end">
//                     <Button
//                       onClick={() => {
//                         setOpenReferModal(false);
//                         setDoctorList(null);
//                         setContact(null);
//                         setInviteRole(null);
//                         referForm.resetFields();
//                       }}
//                       style={{ marginRight: '12px', borderRadius: '6px' }}
//                     >
//                       Cancel
//                     </Button>
//                     <Button
//                       type="primary"
//                       htmlType="submit"
//                       loading={submitLoader}
//                       style={{ borderRadius: '6px' }}
//                     >
//                       Send Invitation
//                     </Button>
//                   </div>
//                 </>
//               )}
//             </Form>
//           ) : (
//             <div className="d-flex flex-column">
//               <div className="mb-3">
//                 <label className="th-fw-500">Select Role for Invitation</label>
//                 <Select
//                   className="w-100 mt-2"
//                   onChange={(e) => {
//                     setInviteRole(e);
//                   }}
//                   value={inviteRole}
//                   placeholder="Choose role"
//                   style={{ borderRadius: '6px' }}
//                 >
//                   <Select.Option value="Doctor">Doctor</Select.Option>
//                   <Select.Option value="Staff">Staff</Select.Option>
//                   <Select.Option value="Admin">Admin</Select.Option>
//                 </Select>
//               </div>
              
//               <div className="mt-3">
//                 <label className="th-fw-500">Select User to Invite</label>
//                 {doctorList?.map((each) => {
//                   // Combine first name and last name for display
//                   const firstName = each?.name?.split(" ")[0] || "";
//                   const lastName = each?.last_name || "";
//                   const fullName = lastName ? `${firstName} ${lastName}` : firstName;
                  
//                   return (
//                     <div
//                       key={each?.id}
//                       style={inviteFormStyles.userCard}
//                       onMouseEnter={(e) => {
//                         e.currentTarget.style.backgroundColor = '#f9f9f9';
//                       }}
//                       onMouseLeave={(e) => {
//                         e.currentTarget.style.backgroundColor = 'white';
//                       }}
//                       onClick={() => {
//                         if (!inviteRole) {
//                           return message.error("Please select a role first!");
//                         }
//                         referDocAndStaff(
//                           {
//                             doctor_user: each?.id,
//                             doctor: each?.doctor,
//                           },
//                           false
//                         );
//                       }}
//                     >
//                       <div className="d-flex justify-content-between align-items-center">
//                         <Space>
//                           {/* Display avatar from API response */}
//                           {each?.avatar ? (
//                             <Avatar size={40} src={each.avatar} />
//                           ) : (
//                             <Avatar size={40} style={{ backgroundColor: '#7265e6' }}>
//                               {firstName?.charAt(0)}{lastName?.charAt(0)}
//                             </Avatar>
//                           )}
//                           <div className="">
//                             <Typography className="th-fw-500">{fullName}</Typography>
//                             <Typography className="th-12 text-muted">
//                               {each?.email} • {each?.contact}
//                             </Typography>
//                           </div>
//                         </Space>
//                         <Button
//                           type="primary"
//                           size="small"
//                           icon={<RightOutlined />}
//                           style={{ borderRadius: '6px' }}
//                         >
//                           Invite
//                         </Button>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           )
//         ) : (
//           <Empty 
//             description="Search for users to invite" 
//             image={Empty.PRESENTED_IMAGE_SIMPLE}
//           />
//         )}
//       </Modal>

//       {/* Invitations Status Modal */}
//       <Modal
//         title="Invitation Status"
//         open={openStatusModal}
//         footer={null}
//         onCancel={() => {
//           setOpenStatusModal(false);
//         }}
//         width={900}
//         style={{ top: 20 }}
//       >
//         <Tabs
//           onChange={(key) => {
//             setInvitationActiveTab(key);
//             invitationStatus({
//               page: 1,
//               page_size: invitaionPageSize,
//               is_accepted: key == 2,
//               is_denied: key == 3,
//             });
//           }}
//           tabBarGutter={16}
//           className="h-100"
//         >
//           <TabPane tab="Pending" key="1">
//             <Table
//               showHeader
//               columns={[
//                 ...columnsOfInvitation,
//                 {
//                   title: "Action",
//                   key: "",
//                   render: (record) =>
//                     record?.status ? (
//                       <Space>
//                         <Button
//                           size="small"
//                           onClick={() => resendInvite(record?.id)}
//                           icon={<MailOutlined />}
//                         >
//                           Resend
//                         </Button>
//                         <Popconfirm
//                           title="Are you sure you want to revoke this invitation?"
//                           okText="Yes"
//                           cancelText="No"
//                           onConfirm={() => revokeOffer(record?.id)}
//                         >
//                           <Button size="small" danger icon={<CloseOutlined />}>
//                             Revoke
//                           </Button>
//                         </Popconfirm>
//                       </Space>
//                     ) : (
//                       <Tag color="error">REVOKED</Tag>
//                     ),
//                 },
//               ]}
//               loading={invitationLoading}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//               scroll={{ x: "max-scroll", y: 300 }}
//             />
//           </TabPane>
//           <TabPane tab="Accepted" key="2">
//             <Table
//               showHeader
//               loading={invitationLoading}
//               columns={columnsOfInvitation}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//             />
//           </TabPane>
//           <TabPane tab="Rejected" key="3">
//             <Table
//               showHeader
//               loading={invitationLoading}
//               columns={columnsOfInvitation}
//               dataSource={invitedDoctorList}
//               pagination={{
//                 showSizeChanger: false,
//                 defaultPageSize: 5,
//                 total: invitationCount,
//                 onChange: (current) => {
//                   setInvitationPage(current);
//                 },
//               }}
//             />
//           </TabPane>
//         </Tabs>
//       </Modal>

//       <style jsx>{`
//         .detail-list {
//           display: flex;
//           flex-direction: column;
//           gap: 12px;
//         }
//         .detail-item {
//           display: flex;
//           justify-content: space-between;
//           padding: 8px 0;
//           border-bottom: 1px solid #f0f0f0;
//         }
//         .detail-label {
//           font-weight: 500;
//           color: #595959;
//         }
//         .detail-value {
//           color: #262626;
//         }
//         @media (max-width: 768px) {
//           .invite-form-grid {
//             grid-template-columns: 1fr;
//           }
//           .full-width-field {
//             grid-column: 1;
//           }
//         }
//       `}</style>
//     </>
//   );
// }

// export default ManageOffice;


import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Segmented,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
  Card,
  Divider,
} from "antd";

import axios from "axios";
import React, { useState, useEffect } from "react";
import { useData } from "../../../context/data-context";
import { useForm } from "antd/es/form/Form";
import {
  CloseCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  PlusOutlined,
  RightOutlined,
  SettingOutlined,
  SearchOutlined,
  UserAddOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import dayjs from "dayjs";
import { useAuth } from "../../../context/auth-context";

const roles = {
  All: null,
  Doctor: 4,
  Staff: 6,
  Admin: 8,
};

const access = {
  4: "Patient Profile, OPD Register",
  6: "Appointment Confirmations, Daily Schedule",
  7: "Ownership + Patient Profile, OPD Register",
  8: "Ownership",
};

function ManageOffice() {
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [referForm] = useForm();
  const [officeMembers, setOfficeMembers] = useState([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [submitLoader, setSubmitLoader] = useState(false);
  const [openDocInfoDrawer, setOpenDocInfoDrawer] = useState(false);
  const [selectedDocDetails, setSelectedDocDetails] = useState(null);
  const [openReferModal, setOpenReferModal] = useState(false);
  const [activeTab, setActiveTab] = useState("All");
  const [contact, setContact] = useState(null);
  const [doctorList, setDoctorList] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [invitedDoctorList, setInvitedDoctorList] = useState(null);
  const [inviteRole, setInviteRole] = useState(null);
  const [revokeLoading, setRevokeLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // New state for pending invitations count and status tracking
  const [pendingInvitationsCount, setPendingInvitationsCount] = useState(0);
  const [statusModalActiveTab, setStatusModalActiveTab] = useState("1"); // Default to Pending tab
  
  // New state for caching invitation data
  const [invitationData, setInvitationData] = useState({
    pending: null,
    accepted: null,
    rejected: null
  });
  const [lastFetchTime, setLastFetchTime] = useState({
    pending: 0,
    accepted: 0,
    rejected: 0
  });
  const [invitationCount, setInvitationCount] = useState({
    pending: 0,
    accepted: 0,
    rejected: 0
  });
  const [invitationLoading, setInvitationLoading] = useState(false);
  const [invitaionPage, setInvitationPage] = useState(1);
  const [invitaionPageSize, setInvitaionPageSize] = useState(5);

  useEffect(() => {
    fetchofficeMembers({
      page: page,
      pageSize: pageSize,
      branch: storedData?.selectedBranch,
      roles: roles[activeTab],
    });
    // Fetch pending invitations when component loads
    fetchPendingInvitations();
  }, [storedData]);

  // Fetch pending invitations (not just the count)
  const fetchPendingInvitations = () => {
    invitationStatus({
      page: 1,
      page_size: 5,
      is_accepted: false,
      is_denied: false,
    }, 'pending');
  };

  const fetchofficeMembers = (params = {}) => {
    setBranchLoading(true);
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setTotalCount(res?.data?.count);
        setOfficeMembers(res.data?.results);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const columns = [
    {
      title: "Name",
      key: "user",
      render: (details) => {
        const name = [4, 7].includes(details?.roles)
          ? details?.registration?.name
          : details?.user?.name;
        
        // Safely handle name display
        const displayName = name || "User";
        const nameParts = displayName?.split(" ") || [];
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        return (
          <div className="d-flex align-items-center">
            <Badge
              dot
              color={details?.is_active ? "green" : "red"}
              offset={[-8, 26]}
            >
              {/* Use avatar if available, otherwise use initials */}
              {details?.user?.avatar ? (
                <Avatar className="mx-1" src={details.user.avatar} />
              ) : (
                <Avatar className="mx-1" style={{ backgroundColor: '#7265e6' }}>
                  {[
                    firstName?.substring(0, 1) ?? "",
                    lastName?.substring(0, 1) ?? "",
                  ]?.join("")}
                </Avatar>
              )}
            </Badge>
            <div className="ml-2">
              <p className="m-0 th-16 th-fw-600">{displayName}</p>
              <p className="m-0 th-12 text-muted">{details?.user?.email}</p>
            </div>
            <Tag
              color={details?.is_active ? "green" : "red"}
              className="ml-2"
              style={{ borderRadius: '12px' }}
            >
              {details?.is_active ? "Active" : "Inactive"}
            </Tag>
          </div>
        );
      },
    },
    {
      title: "Role",
      key: "access_type",
      render: (data) => {
        let accessList = data?.roles_name?.split("_");
        let accessString =
          accessList?.length > 2
            ? [accessList[2], accessList[1]]?.join(" + ")
            : accessList?.pop();

        return <span className="th-12 th-fw-500">{accessString ?? "N/A"}</span>;
      },
    },
    {
      title: "Permissions",
      key: "access",
      render: (data) => {
        let accessList = access[data?.roles];
        return <span className="text-muted">{accessList ?? "N/A"}</span>;
      },
    },
    {
      title: "Action",
      key: "",
      width: 100,
      render: (record) => (
        <Button
          className="d-flex align-items-center"
          onClick={() => {
            setSelectedDocDetails(record);
            setOpenDocInfoDrawer(true);
          }}
          type="text"
          icon={<SettingOutlined />}
        >
          Manage
        </Button>
      ),
    },
  ];
  
  // Modified invitationStatus function with caching
  function invitationStatus(params = {}, status) {
    setInvitationLoading(true);
    axios
      .get(`apiV1/check-user/?branch=${storedData.selectedBranch}`, {
        params: { ...params },
      })
      .then((res) => {
        const statusKey = status || 'pending';
        
        // Update only the specific status data
        setInvitationData(prev => ({
          ...prev,
          [statusKey]: res.data?.results
        }));
        
        setInvitationCount(prev => ({
          ...prev,
          [statusKey]: res?.data?.count || 0
        }));
        
        // Update the last fetch time for this status
        setLastFetchTime(prev => ({
          ...prev,
          [statusKey]: Date.now()
        }));
        
        // Update the displayed list if it matches the current tab
        if (
          (statusKey === 'pending' && statusModalActiveTab === "1") ||
          (statusKey === 'accepted' && statusModalActiveTab === "2") ||
          (statusKey === 'rejected' && statusModalActiveTab === "3")
        ) {
          setInvitedDoctorList(res.data?.results);
        }
        
        // Update pending count if we're fetching pending invitations
        if (statusKey === 'pending') {
          setPendingInvitationsCount(res?.data?.count || 0);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setInvitationLoading(false);
      });
  }

  // Optimized useEffect hook with caching logic
  useEffect(() => {
    if (openStatusModal) {
      const statusKey = statusModalActiveTab === "1" ? "pending" : 
                        statusModalActiveTab === "2" ? "accepted" : "rejected";
      
      // Only fetch if we don't have data yet or if it's been more than 5 minutes since last fetch
      const shouldFetch = !invitationData[statusKey] || 
                         (Date.now() - lastFetchTime[statusKey] > 300000); // 5 minutes cache
      
      if (shouldFetch) {
        invitationStatus({
          page: invitaionPage,
          page_size: invitaionPageSize,
          is_accepted: statusModalActiveTab == "2",
          is_denied: statusModalActiveTab == "3",
        }, statusKey);
      } else {
        // Use cached data
        setInvitedDoctorList(invitationData[statusKey]);
        setInvitationCount(prev => ({
          ...prev,
          [statusKey]: invitationData[statusKey]?.length || 0
        }));
      }
    } else {
      setInvitationPage(1);
      setInvitaionPageSize(5);
    }
  }, [openStatusModal, invitaionPage, invitaionPageSize, statusModalActiveTab]);

  const numberCheck = (contact_no) => {
    setContact(contact_no);
    setSearchLoading(true);
    axios
      .get(`apiV1/check-user/?contact=${contact_no}`)
      .then((res) => {
        if (res?.data?.length === 0) {
          // No users found - show registration form
          message.info("No contacts found! Add a new contact");
          setDoctorList([]);
        } else if (Array.isArray(res?.data)) {
          // Process the response - check if users have complete registration data
          const validRegisteredUsers = res.data.filter(user => 
            user.id && 
            user.name && 
            user.name !== "Unknown User" && 
            user.name !== "Unregistered User"
          );
          
          if (validRegisteredUsers.length > 0) {
            // Show list of registered users
            const users = validRegisteredUsers.map(user => ({
              id: user.id,
              name: user.name,
              email: user.email,
              contact: user.contact,
              avatar: user.avatar,
              last_name: user.last_name,
              roles: user.roles,
              doctor: user.doctor
            }));
            setDoctorList(users);
          } else {
            // No properly registered users found - show registration form
            message.info("User not fully registered. Please complete the registration form.");
            setDoctorList([]);
          }
        } else {
          // Unexpected response - show registration form
          setDoctorList([]);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
        setDoctorList([]);
      })
      .finally(() => {
        setSearchLoading(false);
      });
  };

  const referDocAndStaff = (values, newUser) => {
    setSubmitLoader(true);
    let formData = {};
    if (newUser) {
      formData = { branch: [storedData?.selectedBranch], ...values };
    } else {
      formData = {
        branch: storedData?.selectedBranch,
        ...values,
        role: inviteRole == "Doctor" ? 4 : inviteRole == "Admin" ? 8 : 6,
        is_invitation: true,
      };
    }
    axios
      .post(`apiV1/send-invitation/`, formData)
      .then((res) => {
        message.success(
          `${formData.role == 4
            ? "Doctor"
            : formData.role == 8
              ? "Admin"
              : "Staff"
          } invited successfully!`
        );
        setOpenReferModal(false);
        setDoctorList(null);
        setContact(null);
        setInviteRole(null);
        referForm.resetFields();
        
        // Refresh pending invitations after successful invitation
        fetchPendingInvitations();
        
        // Clear pending cache to force refresh
        setInvitationData(prev => ({ ...prev, pending: null }));
        setLastFetchTime(prev => ({ ...prev, pending: 0 }));
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setSubmitLoader(false);
      });
  };

  const handleCloseDrawer = () => {
    setOpenDocInfoDrawer(false);
    setSelectedDocDetails(null);
  };

  // Updated resendInvite function with targeted cache update
  function resendInvite(id) {
    setRevokeLoading(true);
    axios
      .post(`/apiV1/resend-invite/`, { invitation_id: id })
      .then((res) => {
        message.success("Invitation Resent!");
        
        // Update only the pending data
        invitationStatus({
          page: invitaionPage,
          page_size: invitaionPageSize,
          is_accepted: false,
          is_denied: false,
        }, 'pending');
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setRevokeLoading(false);
      });
  }

  // Updated revokeOffer function with targeted cache update
  function revokeOffer(id) {
    setRevokeLoading(true);
    axios
      .post(`/apiV1/revoke-invite/`, { invitation_id: id })
      .then((res) => {
        message.success("Invitation Revoked!");
        
        // Update only the pending data
        invitationStatus({
          page: invitaionPage,
          page_size: invitaionPageSize,
          is_accepted: false,
          is_denied: false,
        }, 'pending');
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setRevokeLoading(false);
      });
  }

  function alterMemberStatus(method, active) {
    const formData = {};
    if (method == "activity") {
      formData.is_active = !active;
    } else {
      formData.is_deleted = true;
    }
    axios
      .put(`/apiV1/team/${selectedDocDetails?.id}/`, formData)
      .then((res) => {
        message.success("Action executed successfully!");
        handleCloseDrawer();
        setPage(1);
        fetchofficeMembers({
          page: 1,
          pageSize: pageSize,
          branch: storedData?.selectedBranch,
          roles: roles[activeTab],
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => { });
  }

  const columnsOfInvitation = [
    {
      title: "User",
      key: "user",
      render: (record) => (
        <div>
          <p className="m-0 th-16 th-fw-500">{record?.contact}</p>
          <p className="m-0 th-14 th-grey ">
            {record?.name} - Invited by{" "}
            <span className="th-primary">{record?.invited_by}</span>
          </p>
          <p className="m-0 th-14 text-capitalize">
            {record?.roles_name?.split("_").pop()?.toLowerCase()}
          </p>
        </div>
      ),
    },
    {
      title: "Invited Date",
      key: "created_date",
      dataIndex: "created_at",
      render: (data) => <span>{dayjs(data).format("Do MMM, YYYY")}</span>,
    },
  ];

  const getRoles = (roleNames) => {
    let accessList = roleNames?.split("_");
    let accessString =
      accessList?.length > 2
        ? [accessList[2], accessList[1]]?.join(" + ")
        : accessList?.pop();
    return accessString;
  };

  // Updated handleStatusTabChange function with immediate UI updates
  const handleStatusTabChange = (key) => {
    setStatusModalActiveTab(key);
    
    // If moving away from pending tab and there are pending invitations, update count
    if (key !== "1" && pendingInvitationsCount > 0) {
      // The count will be updated when the API call completes
      setPendingInvitationsCount(0);
    }
    
    // Set the appropriate data for the current tab
    const statusKey = key === "1" ? "pending" : 
                      key === "2" ? "accepted" : "rejected";
    
    // If we have cached data, use it immediately
    if (invitationData[statusKey]) {
      setInvitedDoctorList(invitationData[statusKey]);
    }
  };

  // Custom tab component with badge for pending invitations - improved styling
  const PendingTabWithBadge = ({ count }) => (
    <div style={{ position: 'relative', padding: '0 4px' }}>
      <span>Pending</span>
      {count > 0 && (
        <span
          style={{
            position: 'absolute',
            top: -8,
            right: -8,
            backgroundColor: '#ff4d4f',
            color: 'white',
            borderRadius: '10px',
            padding: '2px 6px',
            fontSize: '12px',
            fontWeight: '600',
            lineHeight: '1',
            minWidth: '18px',
            textAlign: 'center',
            boxShadow: '0 0 0 1px #fff',
            animation: 'pulse 2s infinite',
          }}
        >
          {count}
        </span>
      )}
    </div>
  );

  // CSS styles for the invite form grid
  const inviteFormStyles = {
    inviteFormGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px',
    },
    fullWidthField: {
      gridColumn: '1 / span 2',
    },
    searchSection: {
      backgroundColor: '#f5f7fa',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '20px'
    },
    roleCard: {
      border: '1px solid #d9d9d9',
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '16px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    roleCardSelected: {
      border: '2px solid #1890ff',
      backgroundColor: '#e6f7ff'
    },
    userCard: {
      border: '1px solid #e8e8e8',
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    userCardHover: {
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      borderColor: '#1890ff'
    }
  };

  return (
    <>
      <Card 
        title="Team Management" 
        extra={
          <Space>
            <Button
              className="th-pointer"
              onClick={() => {
                setOpenStatusModal(true);
                setStatusModalActiveTab("1"); // Always open Pending tab by default
              }}
              icon={<MailOutlined />}
            >
              Invitation Status
            </Button>
            <Button
              type="primary"
              icon={<UserAddOutlined />}
              onClick={() => setOpenReferModal(true)}
            >
              Invite Member
            </Button>
          </Space>
        }
        style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
      >
        <div className="mb-3">
          <Segmented
            value={activeTab}
            onChange={(value) => {
              setActiveTab(value);
              setPage(1);
              fetchofficeMembers({
                page: 1,
                pageSize: pageSize,
                branch: storedData?.selectedBranch,
                roles: roles[value],
              });
            }}
            options={["All", "Doctor", "Staff", "Admin"]}
            style={{ backgroundColor: '#f5f7fa', padding: '4px' }}
          />
        </div>
        
        <Table
          showHeader
          columns={columns}
          loading={branchLoading}
          dataSource={officeMembers}
          pagination={{
            pageSize: pageSize,
            total: totalCount,
            onChange: (newPage, newPageSize) => {
              setPage(newPage);
              setPageSize(newPageSize);
            },
          }}
          style={{ borderRadius: '8px', overflow: 'hidden' }}
        />
      </Card>

      {/* Doctor Info Drawer */}
      {openDocInfoDrawer && (
        <Drawer
          open={openDocInfoDrawer}
          onClose={handleCloseDrawer}
          width="500"
          closeIcon={<CloseOutlined />}
          title="Member Details"
        >
          <Row justify={"space-between"} align={"top"}>
            <Space align="start">
              {selectedDocDetails?.user?.avatar ? (
                <Avatar size={64} src={selectedDocDetails?.user?.avatar} />
              ) : (
                <Avatar size={64} style={{ backgroundColor: '#7265e6', fontSize: '20px' }}>
                  {[
                    selectedDocDetails?.registration?.name
                      ?.split(" ")[0]
                      ?.substring(0, 1) ?? "",
                    selectedDocDetails?.registration?.name
                      ?.split(" ")[1]
                      ?.substring(0, 1) ?? "",
                  ]}
                </Avatar>
              )}
              <div className="">
                <Space>
                  <p className="m-0 th-16 th-fw-600">
                    {selectedDocDetails?.registration?.name || "User"}
                  </p>
                  <Tag
                    color={
                      selectedDocDetails?.is_active
                        ? "green"
                        : "red"
                    }
                  >
                    {selectedDocDetails?.is_active ? "Active" : "Inactive"}
                  </Tag>
                </Space>
                <p className="th-12 text-muted">
                  Role: {getRoles(selectedDocDetails?.roles_name) ?? "N/A"}
                </p>
              </div>
            </Space>
            {selectedDocDetails?.user?.id !== currUserData?.id && (
              <Space>
                <Dropdown
                  placement="bottomRight"
                  menu={{
                    items: [
                      {
                        key: "1",
                        label: (
                          <Popconfirm
                            title={`Are you sure to mark ${selectedDocDetails?.user?.name || "User"
                              } ${selectedDocDetails?.is_active ? "Inactive" : "Active"
                              }?`}
                            okText={"Yes"}
                            onConfirm={() => {
                              alterMemberStatus(
                                "activity",
                                selectedDocDetails?.is_active
                              );
                            }}
                          >
                            Mark as{" "}
                            {selectedDocDetails?.is_active ? "Inactive" : "Active"}
                          </Popconfirm>
                        ),
                        className: "th-12",
                        icon: <CloseCircleOutlined />,
                      },
                      {
                        key: "2",
                        label: (
                          <Popconfirm
                            title={`Are you sure to remove ${selectedDocDetails?.user?.name || "User"} ?`}
                            okText={"Yes"}
                            onConfirm={() => {
                              alterMemberStatus("delete");
                            }}
                          >
                            Remove
                          </Popconfirm>
                        ),
                        className: "th-12",
                        icon: <DeleteOutlined />,
                        danger: true,
                      },
                    ],
                  }}
                  trigger={["click"]}
                >
                  <Button icon={<DownOutlined />} type="text">Actions</Button>
                </Dropdown>
              </Space>
            )}
          </Row>
          
          <Divider />
          
          <Tabs tabBarGutter={16} className="h-100">
            <TabPane tab="Details" key="1">
              <div className="detail-list">
                <div className="detail-item">
                  <span className="detail-label">Contact:</span>
                  <span className="detail-value">{selectedDocDetails?.user?.contact || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{selectedDocDetails?.user?.email || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Experience:</span>
                  <span className="detail-value">{selectedDocDetails?.registration?.total_experience ?? "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Speciality:</span>
                  <span className="detail-value">{selectedDocDetails?.registration?.practice_specialty ?? "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Qualification:</span>
                  <span className="detail-value">{selectedDocDetails?.registration?.qualification ?? "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Registration Authority:</span>
                  <span className="detail-value">{selectedDocDetails?.registration?.registration_authority ?? "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Registration No:</span>
                  <span className="detail-value">{selectedDocDetails?.registration?.registration_no ?? "N/A"}</span>
                </div>
              </div>
            </TabPane>
          </Tabs>
        </Drawer>
      )}

      {/* Invite Modal */}
      <Modal
        title={
          <div className="d-flex align-items-center">
            <UserAddOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
            <span>Invite Team Member</span>
          </div>
        }
        open={openReferModal}
        footer={null}
        maskClosable={false}
        onCancel={() => {
          setOpenReferModal(false);
          setDoctorList(null);
          setContact(null);
          setInviteRole(null);
          referForm.resetFields();
        }}
        width={700}
        style={{ top: 20 }}
      >
        <div style={inviteFormStyles.searchSection}>
          <div className="d-flex justify-content-center align-items-center">
            <Input
              placeholder="Search by contact number or email"
              className="w-100"
              value={contact}
              prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
              onKeyDown={(e) => {
                if (e.key == "Enter") {
                  numberCheck(e.target.value);
                }
              }}
              onChange={(e) => setContact(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '6px' }}
            />
            <Button
              loading={searchLoading}
              type="primary"
              onClick={() => numberCheck(contact)}
              icon={<SearchOutlined />}
              style={{ marginLeft: '8px', borderRadius: '6px' }}
            >
              Search
            </Button>
          </div>
        </div>
        
        {doctorList ? (
          doctorList?.length == 0 ? (
            <Form
              form={referForm}
              name="referForm"
              initialValues={{ remember: true }}
              onFinish={(values) => {
                referDocAndStaff(values, true);
              }}
              autoComplete="off"
              layout="vertical"
              size="middle"
            >
              <div className="mb-3">
                <label className="th-fw-500">Select Role</label>
                <div className="d-flex gap-3 mt-2">
                  {['Doctor', 'Staff', 'Admin'].map(role => (
                    <div 
                      key={role}
                      style={{
                        ...inviteFormStyles.roleCard,
                        ...(inviteRole === role ? inviteFormStyles.roleCardSelected : {})
                      }}
                      onClick={() => setInviteRole(role)}
                    >
                      <div className="text-center">
                        <div style={{ fontSize: '24px', marginBottom: '8px', color: inviteRole === role ? '#1890ff' : '#595959' }}>
                          {role === 'Doctor' ? <IdcardOutlined /> : 
                           role === 'Staff' ? <UserAddOutlined /> : <SettingOutlined />}
                        </div>
                        <div className="th-fw-500">{role}</div>
                        <div className="th-12 text-muted mt-1">
                          {role === 'Doctor' ? 'Medical professionals' : 
                           role === 'Staff' ? 'Office and support staff' : 'Administrative access'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {inviteRole && (
                <>
                  <Divider />
                  
                  <div style={inviteFormStyles.inviteFormGrid}>
                    <Form.Item
                      initialValue={contact}
                      label="Contact Number"
                      name="contact"
                      rules={[
                        { required: true },
                        {
                          validator(_, value) {
                            if (value && value?.length !== 10) {
                              return Promise.reject(
                                "Invalid contact number!"
                              );
                            }
                            if (!value) {
                              return Promise.reject(
                                "Enter contact number!"
                              );
                            }
                            return Promise.resolve();
                          },
                        },
                      ]}
                    >
                      <Input 
                        prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        maxLength={10} 
                        placeholder="10-digit contact number" 
                      />
                    </Form.Item>
                    
                    <Form.Item
                      label="Email Address"
                      name="email"
                      rules={[
                        {
                          required: inviteRole == "Doctor",
                          message: "Please input your Email!",
                        },
                      ]}
                    >
                      <Input 
                        prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        placeholder="Email address" 
                      />
                    </Form.Item>
                    
                    <Form.Item
                      label="First Name"
                      name="first_name"
                      rules={[{ required: true, message: "Required!" }]}
                    >
                      <Input 
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        placeholder="First name" 
                      />
                    </Form.Item>
                    
                    <Form.Item
                      label="Middle Name"
                      name="middle_name"
                    >
                      <Input 
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        placeholder="Middle name" 
                      />
                    </Form.Item>
                    
                    <Form.Item
                      label="Last Name"
                      name="last_name"
                      rules={[{ required: true, message: "Required!" }]}
                    >
                      <Input 
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        placeholder="Last name" 
                      />
                    </Form.Item>
                    
                    {/* Avatar URL field (optional) */}
                    <Form.Item
                      label="Profile Picture URL"
                      name="avatar"
                    >
                      <Input 
                        style={{ padding: "10px 12px", borderRadius: '6px' }} 
                        placeholder="Avatar image URL (optional)" 
                      />
                    </Form.Item>
                    
                    {inviteRole == "Doctor" && (
                      <Form.Item
                        label="Registration Number"
                        name="registration_no"
                        rules={[
                          {
                            required: true,
                            message: "Please input your Registration Number!",
                          },
                        ]}
                      >
                        <Input 
                          prefix={<IdcardOutlined style={{ color: '#bfbfbf' }} />}
                          style={{ padding: "10px 12px", borderRadius: '6px' }} 
                          placeholder="Medical registration number" 
                        />
                      </Form.Item>
                    )}
                    
                    <div style={inviteFormStyles.fullWidthField}>
                      <Form.Item 
                        label="Access Level" 
                        name={"role"} 
                        required
                      >
                        {inviteRole == "Doctor" ? (
                          <Radio.Group defaultValue={4}>
                            <Radio value={7}>Administrator (Full access)</Radio>
                            <Radio value={4}>Doctor (Clinical access)</Radio>
                          </Radio.Group>
                        ) : (
                          <Radio.Group defaultValue={6}>
                            <Radio value={6}>Reception (Limited access)</Radio>
                          </Radio.Group>
                        )}
                      </Form.Item>
                    </div>
                  </div>
                  
                  <Divider />
                  
                  <div className="d-flex justify-content-end">
                    <Button
                      onClick={() => {
                        setOpenReferModal(false);
                        setDoctorList(null);
                        setContact(null);
                        setInviteRole(null);
                        referForm.resetFields();
                      }}
                      style={{ marginRight: '12px', borderRadius: '6px' }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={submitLoader}
                      style={{ borderRadius: '6px' }}
                    >
                      Send Invitation
                    </Button>
                  </div>
                </>
              )}
            </Form>
          ) : (
            <div className="d-flex flex-column">
              <div className="mb-3">
                <label className="th-fw-500">Select Role for Invitation</label>
                <Select
                  className="w-100 mt-2"
                  onChange={(e) => {
                    setInviteRole(e);
                  }}
                  value={inviteRole}
                  placeholder="Choose role"
                  style={{ borderRadius: '6px' }}
                >
                  <Select.Option value="Doctor">Doctor</Select.Option>
                  <Select.Option value="Staff">Staff</Select.Option>
                  <Select.Option value="Admin">Admin</Select.Option>
                </Select>
              </div>
              
              <div className="mt-3">
                <label className="th-fw-500">Select User to Invite</label>
                {doctorList?.map((each) => {
                  // Combine first name and last name properly
                  const firstName = each?.name || "";
                  const lastName = each?.last_name || "";
                  const fullName = lastName ? `${firstName} ${lastName}` : firstName;
                  
                  // Get initials for avatar
                  const firstInitial = firstName?.charAt(0) || "";
                  const lastInitial = lastName?.charAt(0) || "";
                  
                  return (
                    <div
                      key={each?.id}
                      style={inviteFormStyles.userCard}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9f9f9';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                      }}
                      onClick={() => {
                        if (!inviteRole) {
                          return message.error("Please select a role first!");
                        }
                        referDocAndStaff(
                          {
                            doctor_user: each?.id,
                            doctor: each?.doctor,
                          },
                          false
                        );
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <Space>
                          {/* Display avatar from API response */}
                          {each?.avatar ? (
                            <Avatar size={40} src={each.avatar} />
                          ) : (
                            <Avatar size={40} style={{ backgroundColor: '#7265e6' }}>
                              {firstInitial}{lastInitial}
                            </Avatar>
                          )}
                          <div className="">
                            <Typography className="th-fw-500">{fullName}</Typography>
                            <Typography className="th-12 text-muted">
                              {each?.email} • {each?.contact}
                            </Typography>
                          </div>
                        </Space>
                        <Button
                          type="primary"
                          size="small"
                          icon={<RightOutlined />}
                          style={{ borderRadius: '6px' }}
                        >
                          Invite
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : (
          <Empty 
            description="Search for users to invite" 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Modal>

      {/* Invitations Status Modal */}
      <Modal
        title="Invitation Status"
        open={openStatusModal}
        footer={null}
        onCancel={() => {
          setOpenStatusModal(false);
          // Refresh pending invitations when modal closes
          fetchPendingInvitations();
        }}
        width={900}
        style={{ top: 20 }}
      >
        <Tabs
          activeKey={statusModalActiveTab}
          onChange={handleStatusTabChange}
          tabBarGutter={16}
          className="h-100"
        >
          <TabPane 
            tab={<PendingTabWithBadge count={pendingInvitationsCount} />} 
            key="1"
          >
            <Table
              showHeader
              columns={[
                ...columnsOfInvitation,
                {
                  title: "Action",
                  key: "",
                  render: (record) =>
                    record?.status ? (
                      <Space>
                        <Button
                          size="small"
                          onClick={() => resendInvite(record?.id)}
                          icon={<MailOutlined />}
                        >
                          Resend
                        </Button>
                        <Popconfirm
                          title="Are you sure you want to revoke this invitation?"
                          okText="Yes"
                          cancelText="No"
                          onConfirm={() => revokeOffer(record?.id)}
                        >
                          <Button size="small" danger icon={<CloseOutlined />}>
                            Revoke
                          </Button>
                        </Popconfirm>
                      </Space>
                    ) : (
                      <Tag color="error">REVOKED</Tag>
                    ),
                },
              ]}
              loading={invitationLoading}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount.pending,
                onChange: (current) => {
                  setInvitationPage(current);
                },
              }}
              scroll={{ x: "max-scroll", y: 300 }}
            />
          </TabPane>
          <TabPane tab="Accepted" key="2">
            <Table
              showHeader
              loading={invitationLoading}
              columns={columnsOfInvitation}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount.accepted,
                onChange: (current) => {
                  setInvitationPage(current);
                },
              }}
            />
          </TabPane>
          <TabPane tab="Rejected" key="3">
            <Table
              showHeader
              loading={invitationLoading}
              columns={columnsOfInvitation}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount.rejected,
                onChange: (current) => {
                  setInvitationPage(current);
                },
              }}
            />
          </TabPane>
        </Tabs>
      </Modal>

      <style jsx>{`
        .detail-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .detail-label {
          font-weight: 500;
          color: #595959;
        }
        .detail-value {
          color: #262626;
        }
        @keyframes pulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(255, 77, 79, 0.7);
          }
          70% {
            transform: scale(1.05);
            box-shadow: 0 0 0 10px rgba(255, 77, 79, 0);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(255, 77, 79, 0);
          }
        }
        @media (max-width: 768px) {
          .invite-form-grid {
            grid-template-columns: 1fr;
          }
          .full-width-field {
            grid-column: 1;
          }
        }
      `}</style>
    </>
  );
}

export default ManageOffice;
