import {
  HeatMapOutlined,
  LoadingOutlined,
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  Empty,
  Input,
  Row,
  Skeleton,
  Space,
  Tag,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
import axios from "axios";
import { useForm } from "antd/es/form/Form";
import CreateDoctorCard from "./CreateDoctorCard";

const DoctorReferral = ({
  doctorName,
  patientName,
  selectedCard,
  setSelectedCard,
}) => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState();
  const [doctorList, setDoctorList] = useState([]);
  const [createModal, setCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = useForm();
  useEffect(() => {
    if (searchText) {
      fetchDoctors({
        search: searchText,
      });
    } else {
      setDoctorList([]);
    }
  }, [searchText]);
  const fetchDoctors = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/doctor-referral/`, { params: { ...params } })
      .then((res) => {
        setDoctorList(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const addDoctor = (values) => {
    setCreateLoading(true);
    axios
      .post(`/apiV1/doctor-referral/`, values)
      .then((res) => {
        message.success("Referral card created!");
        setDoctorList([{ ...res?.data, name: res?.data?.lead_name }]);
        form.resetFields();
        setSelectedCard(res?.data);
        setCreateModal(false);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setCreateLoading(false);
      });
  };
  return (
    <div 
      className="card p-2 th-br-8 shadow-sm h-100"
    >
      <div
        style={{
          width: "100%",
          padding: "0 10px 0 10px",
        }}
        className="d-flex justify-content-between align-items-center flex-wrap mt-2"
      >
        <h5>Doctor Referral Card</h5>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            setCreateModal(true);
          }}
        >
          Create
        </Button>
      </div>
      <div className="mt-3">
        <Input
          size="large"
          placeholder="Search and add Doctor"
          className="w-100"
          onChange={(e) => {
            setSearchText(e?.target.value);
          }}
          suffix={<SearchOutlined />}
        />
      </div>
      <div
        className=""
        style={{
          maxHeight: "calc(100vh - 323px)",
          overflowY: "scroll",
          overflowX: "hidden",
        }}
      >
        {loading ? (
          <Row className="mt-3" gutter={[10, 10]}>
            {[1, 2]?.map((each) => (
              <Col md={12} key={each}>
                <div className="th-pointer w-100 details_card th-br-8 doctor_card">
                  <div className="p-2">
                    <div className="th-16 th-fw-500">
                      <Skeleton.Input size="small" />
                    </div>
                    <div className="mt-2 ">
                      <Skeleton.Input className="w-100" />
                    </div>
                  </div>
                  <>
                    <hr className="m-0" />
                    <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                      <Skeleton.Input size="small" />
                    </div>
                  </>
                </div>
              </Col>
            ))}
            <Col md={24}>
              <div className="th-pointer details_card w-100  th-br-8">
                <div className="p-2">
                  <Space>
                    <Skeleton.Avatar size={60} />
                    <div>
                      <div className="th-18 th-fw-500">
                        <Skeleton.Input />
                      </div>
                    </div>
                  </Space>
                  <Space direction="vertical" className="mt-2 w-100">
                    <Skeleton.Input size="small" className="w-100" />
                    <Skeleton.Input size="small" className="w-100" />
                  </Space>
                </div>
              </div>
            </Col>
          </Row>
        ) : doctorList?.length > 0 ? (
          <div className="" style={{ maxHeight: "77vh", overflowY: "scroll" }}>
            <Row className="mt-3" gutter={[10, 10]}>
              {doctorList?.map((each) => {
                let isWelldone = each?.is_welldone;
                let selected = selectedCard && selectedCard?.id == each?.id;
                return isWelldone ? (
                  <Col md={24} key={each?.id}>
                    <div
                      onClick={() => {
                        setSelectedCard(each);
                      }}
                      className="th-pointer details_card w-100  th-br-8"
                      style={{
                        border: `2px solid ${selected ? "#0858D9" : "#F5F5F5"}`,
                      }}
                    >
                      <div className="p-2">
                        <Space>
                          {each?.profile_image ? (
                            <Avatar src={each?.profile_image} size={60} />
                          ) : (
                            <Avatar icon={<UserOutlined />} size={60} />
                          )}

                          <div>
                            <div className="th-18 th-fw-500">{each?.name}</div>
                            <Space wrap>
                              {each?.qualification?.split(",")?.map((each) => (
                                <Tag color={getRandomColor(1)}>
                                  <i className="fas fa-graduation-cap"></i>{" "}
                                  {each}
                                </Tag>
                              ))}
                              {each?.specialty?.split(",")?.map((each, ind) => (
                                <Tag
                                  color={getRandomColor(
                                    Math.ceil(Math.random() * ind)
                                  )}
                                >
                                  <i className="fas fa-graduation-cap"></i>{" "}
                                  {each}
                                </Tag>
                              ))}

                              {each?.total_experience && (
                                <Tag color={getRandomColor(10)}>
                                  <i className="fas fa-briefcase "></i>{" "}
                                  {each?.total_experience} Years Overall
                                  Experience
                                </Tag>
                              )}
                            </Space>
                          </div>
                        </Space>
                        {each?.clinic_name && (
                          <div className="pt-1 th-12">
                            <i className="fas fa-hospital th-secondary pr-1"></i>
                            {each?.clinic_name}
                          </div>
                        )}
                        {each?.clinic_address && (
                          <div className="pt-1 th-12">
                            <i className="fas fa-map-marker text-danger pr-1"></i>{" "}
                            {each?.clinic_address}
                          </div>
                        )}
                      </div>
                      <hr className="m-0" />
                      <div className="d-flex justify-content-between p-2">
                        <div className="">
                          <PhoneOutlined rotate={90} className="pr-1" />{" "}
                          {each?.contact}
                        </div>
                      </div>
                    </div>
                  </Col>
                ) : (
                  <Col md={12}>
                    <div
                      onClick={() => {
                        setSelectedCard(each);
                      }}
                      className="th-pointer w-100 details_card th-br-8 doctor_card"
                      style={{
                        border: `2px solid ${selected ? "#0858D9" : "#F5F5F5"}`,
                      }}
                    >
                      <div className="p-2">
                        <div className="th-16 th-fw-500">{each?.name}</div>
                        <div className="">
                          {each?.clinic_address ?? ""}
                          {each?.clinic_address && each?.contact && ", "}
                          {each?.contact ?? ""}
                        </div>
                      </div>
                      {each?.clinic_name && (
                        <>
                          <hr className="m-0" />
                          <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                            {each?.clinic_name}
                          </div>
                        </>
                      )}
                    </div>
                  </Col>
                );
              })}
            </Row>
          </div>
        ) : (
          <div className=" d-flex align-items-center justify-content-center">
            <Empty description="Search / Add a doctor." />
          </div>
        )}
      </div>
      {createModal && (
        <CreateDoctorCard
          loading={createLoading}
          doctorRecommending={doctorName}
          patientName={patientName}
          open={createModal}
          onClose={() => {
            form.resetFields();
            setCreateModal(false);
          }}
          onSubmit={addDoctor}
          form={form}
        />
      )}
    </div>
  );
};

export default DoctorReferral;


// import {
//   PhoneOutlined,
//   PlusOutlined,
//   SearchOutlined,
//   UserOutlined,
//   EnvironmentOutlined,
//   ShopOutlined,
// } from "@ant-design/icons";
// import {
//   Avatar,
//   Button,
//   Col,
//   Empty,
//   Input,
//   Row,
//   Skeleton,
//   Space,
//   Tag,
//   message,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import getRandomColor from "../../../component/UtilComponents/getRandomColor";
// import axios from "axios";
// import { useForm } from "antd/es/form/Form";
// import CreateDoctorCard from "./CreateDoctorCard";

// const DoctorReferral = ({
//   doctorName,
//   patientName,
//   selectedCard,
//   setSelectedCard,
// }) => {
//   const [loading, setLoading] = useState(false);
//   const [searchText, setSearchText] = useState("");
//   const [doctorList, setDoctorList] = useState([]);
//   const [createModal, setCreateModal] = useState(false);
//   const [createLoading, setCreateLoading] = useState(false);
//   const [form] = useForm();
  
//   useEffect(() => {
//     if (searchText) {
//       fetchDoctors({
//         search: searchText,
//       });
//     } else {
//       setDoctorList([]);
//     }
//   }, [searchText]);
  
//   const fetchDoctors = (params = {}) => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/doctor-referral/`, { params: { ...params } })
//       .then((res) => {
//         setDoctorList(res?.data || []);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };
  
//   const addDoctor = (values) => {
//     setCreateLoading(true);
//     axios
//       .post(`/apiV1/doctor-referral/`, values)
//       .then((res) => {
//         message.success("Referral card created!");
//         setDoctorList([{ ...res?.data, name: res?.data?.lead_name }]);
//         form.resetFields();
//         setSelectedCard(res?.data);
//         setCreateModal(false);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setCreateLoading(false);
//       });
//   };

//   return (
//     <div style={{ 
//       background: '#f8f9fa', 
//       borderRadius: '12px', 
//       padding: '20px',
//       height: '100%',
//       minHeight: '500px'
//     }}>
//       {/* Header Section */}
//       <div style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         marginBottom: '20px'
//       }}>
//         <h3 style={{ 
//           margin: 0, 
//           color: '#1890ff', 
//           fontWeight: 600,
//           fontSize: '20px'
//         }}>
//           Doctor Referral
//         </h3>
//         <Button
//           type="primary"
//           icon={<PlusOutlined />}
//           onClick={() => setCreateModal(true)}
//           style={{
//             borderRadius: '8px',
//             fontWeight: 500,
//             padding: '8px 16px',
//             height: '40px',
//             fontSize: '14px'
//           }}
//         >
//           Create Card
//         </Button>
//       </div>

//       {/* Search Section */}
//       <div style={{ marginBottom: '20px' }}>
//         <Input
//           size="large"
//           placeholder="Search doctors by name, specialty, or location..."
//           value={searchText}
//           onChange={(e) => setSearchText(e.target.value)}
//           suffix={<SearchOutlined style={{ color: '#1890ff' }} />}
//           style={{
//             borderRadius: '8px',
//             border: '1px solid #d9d9d9',
//             padding: '8px 12px',
//             fontSize: '14px'
//           }}
//         />
//       </div>

//       {/* Doctors List */}
//       <div style={{
//         maxHeight: 'calc(100vh - 300px)',
//         overflowY: 'auto',
//         overflowX: 'hidden',
//         padding: '4px'
//       }}>
//         {loading ? (
//           <Row gutter={[16, 16]}>
//             {[1, 2, 3].map((each) => (
//               <Col xs={24} sm={12} lg={8} key={each}>
//                 <div style={{
//                   background: 'white',
//                   borderRadius: '12px',
//                   padding: '16px',
//                   boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
//                 }}>
//                   <Skeleton active paragraph={{ rows: 3 }} />
//                 </div>
//               </Col>
//             ))}
//           </Row>
//         ) : doctorList?.length > 0 ? (
//           <Row gutter={[16, 16]}>
//             {doctorList.map((each) => {
//               const isWelldone = each?.is_welldone;
//               const selected = selectedCard && selectedCard?.id === each?.id;

//               return (
//                 <Col xs={24} sm={12} lg={8} key={each?.id}>
//                   {/* Doctor Card */}
//                   <div
//                     onClick={() => setSelectedCard(each)}
//                     style={{
//                       background: 'white',
//                       borderRadius: '12px',
//                       padding: '16px',
//                       cursor: 'pointer',
//                       transition: 'all 0.3s ease',
//                       boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
//                       border: `2px solid ${selected ? '#1890ff' : '#f0f0f0'}`,
//                       backgroundColor: selected ? '#f0f8ff' : 'white',
//                       height: '100%',
//                       display: 'flex',
//                       flexDirection: 'column'
//                     }}
//                     onMouseEnter={(e) => {
//                       e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)';
//                       e.currentTarget.style.borderColor = '#1890ff';
//                       e.currentTarget.style.transform = 'translateY(-2px)';
//                     }}
//                     onMouseLeave={(e) => {
//                       e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
//                       e.currentTarget.style.borderColor = selected ? '#1890ff' : '#f0f0f0';
//                       e.currentTarget.style.transform = 'translateY(0)';
//                     }}
//                   >
//                     {/* Doctor Name */}
//                     <div style={{
//                       fontSize: '16px',
//                       fontWeight: 700,
//                       color: '#262626',
//                       marginBottom: '8px',
//                       lineHeight: '1.3',
//                       whiteSpace: 'nowrap',
//                       overflow: 'hidden',
//                       textOverflow: 'ellipsis'
//                     }}>
//                       {each?.name || 'Unknown Doctor'}
//                     </div>
                    
//                     {/* Doctor Details */}
//                     <div style={{ flex: 1, marginBottom: '8px' }}>
//                       {/* Location */}
//                       {each?.clinic_address && (
//                         <div style={{
//                           display: 'flex',
//                           alignItems: 'flex-start',
//                           fontSize: '13px',
//                           color: '#666',
//                           lineHeight: '1.4',
//                           marginBottom: '4px'
//                         }}>
//                           <EnvironmentOutlined style={{ 
//                             marginRight: '6px', 
//                             fontSize: '12px', 
//                             color: '#8c8c8c',
//                             marginTop: '2px'
//                           }} />
//                           <span style={{ 
//                             wordBreak: 'break-word',
//                             flex: 1
//                           }}>
//                             {each.clinic_address}
//                           </span>
//                         </div>
//                       )}
                      
//                       {/* Contact */}
//                       {each?.contact && (
//                         <div style={{
//                           display: 'flex',
//                           alignItems: 'center',
//                           fontSize: '13px',
//                           color: '#666',
//                           lineHeight: '1.4',
//                           marginBottom: '4px'
//                         }}>
//                           <PhoneOutlined style={{ 
//                             marginRight: '6px', 
//                             fontSize: '12px', 
//                             color: '#8c8c8c' 
//                           }} />
//                           <span style={{ 
//                             wordBreak: 'break-word',
//                             flex: 1
//                           }}>
//                             {each.contact}
//                           </span>
//                         </div>
//                       )}
//                     </div>

//                     {/* Clinic/Hospital Name */}
//                     {each?.clinic_name && (
//                       <div style={{
//                         fontSize: '13px',
//                         color: '#8c8c8c',
//                         fontStyle: 'italic',
//                         paddingTop: '8px',
//                         borderTop: '1px solid #f0f0f0',
//                         marginTop: 'auto',
//                         display: 'flex',
//                         alignItems: 'center'
//                       }}>
//                         <ShopOutlined style={{ 
//                           marginRight: '6px', 
//                           fontSize: '12px' 
//                         }} />
//                         {each.clinic_name}
//                       </div>
//                     )}
//                   </div>
//                 </Col>
//               );
//             })}
//           </Row>
//         ) : (
//           <div style={{ 
//             display: 'flex', 
//             alignItems: 'center', 
//             justifyContent: 'center', 
//             height: '200px',
//             flexDirection: 'column'
//           }}>
//             <Empty 
//               description={
//                 <span style={{ color: '#8c8c8c' }}>
//                   No doctors found. Try searching or create a new referral card.
//                 </span>
//               } 
//               image={Empty.PRESENTED_IMAGE_SIMPLE}
//             />
//           </div>
//         )}
//       </div>

//       {/* Create Modal */}
//       {createModal && (
//         <CreateDoctorCard
//           loading={createLoading}
//           doctorRecommending={doctorName}
//           patientName={patientName}
//           open={createModal}
//           onClose={() => {
//             form.resetFields();
//             setCreateModal(false);
//           }}
//           onSubmit={addDoctor}
//           form={form}
//         />
//       )}
//     </div>
//   );
// };

// export default DoctorReferral;