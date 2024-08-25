// import React, { useEffect, useState } from "react";
// import {
//   ArrowLeftOutlined,
//   LinkOutlined,
//   ToTopOutlined,
// } from "@ant-design/icons";
// import { Tag, Form, Button, Card, Col, Row, Typography, Input } from "antd";
// import { useForm } from "antd/es/form/Form";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import UploadImage from "../../../component/UploadImage";

// const Branding = () => {
//   const [form] = useForm();
//   const navigate = useNavigate();
//   const [pageSetUpData, setPageSetUpData] = useState("");
//   const [isPrefill, setIsPrefill] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [logoFile, setLogoFile] = useState(null);
//   const [bannerImageFile, setBannerImageFile] = useState(null);
//   const [id, setId] = useState();

//   useEffect(() => {
//     getPageSetUpData();
//   }, []);

//   const getPageSetUpData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/page-setup/`)
//       .then((res) => {
//         if (res.status === 200 && res?.data?.length > 0) {
//           setPageSetUpData(res?.data[0]);
//           prefillFormData(res?.data[0]);
//           setId(res?.data[0]?.id);
//           setIsPrefill(true);
//         } else {
//           setIsPrefill(false);
//         }
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const prefillFormData = (data) => {
//     setBannerImageFile(data?.banner_image);
//     setLogoFile(data?.page_logo);
//     form.setFieldsValue({ tagline: data?.tagline });

//   };

//   const handleSubmit = () => {
//     const { tagline } = form.getFieldsValue();
//     let formData = new FormData();

//     if (logoFile instanceof File) {
//       formData.append("page_logo", logoFile, logoFile.name);
//     } else if (logoFile === null) {
//       formData.append("page_logo", "");
//     }

//     if (bannerImageFile instanceof File) {
//       formData.append("banner_image", bannerImageFile, bannerImageFile.name);
//     } else if (bannerImageFile === null) {
//       formData.append("banner_image", "");
//     }

//     if (tagline) {
//       formData.append("tagline", tagline);
//     } else {
//       formData.append("tagline", '');
//     }

//     setSubmitLoading(true);

//     const request = isPrefill
//       ? axios.put(`/apiV1/page-setup/${id}/`, formData)
//       : axios.post(`/apiV1/page-setup/`, formData);

//     request
//       .then((res) => {
//         getPageSetUpData();
//       })
//       .catch((error) => {
//         console.error("Error submitting form:", error);
//       })
//       .finally(() => {
//         setSubmitLoading(false);
//       });
//   };

//   return (
//     <>
//       <Row className="m-4">
//         <Col xs={22} sm={22} md={18}>
//           <Typography.Title level={4}>Branding</Typography.Title>
//         </Col>
//         <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
//           <Button
//             className="ml-4 my-2"
//             type={"primary"}
//             onClick={() => {
//               navigate(-1, { state: "3" });
//             }}
//           >
//             <ArrowLeftOutlined />
//           </Button>
//         </Col>
//       </Row>
//       <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
//         <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
//           <Row gutter={18}>
//             <Col xs={24} sm={24} md={24} lg={12} xl={12}>
//               <Card
//                 className="p-2 bg-light-subtle"
//                 title="Page Logo"
//                 style={{ height: "300px", textAlign: "center" }}
//               >
//                 <Form.Item
//                   name="page_logo"
//                   valuePropName="fileList"
//                   extra="Your profile picture will appear when your practice is presented on Welldone Health, as well as next to your prescription, invoice, picture, videos, blogs, and comments."
//                 >
//                   <UploadImage
//                     showDescription={false}
//                     style={{
//                       maxWidth: "250px",
//                       margin: "auto",
//                       padding: "auto",
//                     }}
//                     value={logoFile}
//                     handleDeleteImage={() => {
//                       setLogoFile(null);
//                     }}
//                     suffix={<ToTopOutlined />}
//                     onChange={(e) => {
//                       setLogoFile(e.target.files[0]);
//                     }}
//                   />
//                 </Form.Item>
//               </Card>
//             </Col>

//             <Col xs={24} sm={24} md={24} lg={12} xl={12}>
//               <Card
//                 className="p-2 bg-light-subtle"
//                 title="Banner Image"
//                 style={{ height: "300px", textAlign: "center" }}
//               >
//                 <Form.Item
//                   name="banner_image"
//                   valuePropName="fileList"
//                   extra="This image will appear across the top of your Practice Profile."
//                 >
//                   <UploadImage
//                     showDescription={false}
//                     style={{
//                       maxWidth: "250px",
//                       margin: "auto",
//                       padding: "auto",
//                     }}
//                     value={bannerImageFile}
//                     handleDeleteImage={() => {
//                       setBannerImageFile(null);
//                     }}
//                     suffix={<ToTopOutlined />}
//                     onChange={(e) => setBannerImageFile(e.target.files[0])}
//                   />
//                 </Form.Item>
//               </Card>
//             </Col>
//             <Col xs={24} sm={24} md={12} lg={12} xl={12} className="m-2">
//               <Form.Item name={"tagline"} label="Tag Line">
//                 <Input placeholder="Tag Line" />
//               </Form.Item>
//             </Col>
//           </Row>
//           <div className="d-flex justify-content-end mt-4">
//             <Form.Item>
//               <Button
//                 type="primary"
//                 htmlType="submit"
//                 form={"form"}
//                 loading={submitLoading}
//               >
//                 Submit
//               </Button>
//             </Form.Item>
//           </div>
//         </Form>
//       </Card>
//     </>
//   );
// };

// export default Branding;

import React, { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  ToTopOutlined,
} from "@ant-design/icons";
import { Form, Button, Card, Col, Row, Typography, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import UploadImage from "../../../component/UploadImage";

const Branding = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const [pageSetUpData, setPageSetUpData] = useState("");
  const [isPrefill, setIsPrefill] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerImageFile, setBannerImageFile] = useState(null);
  const [id, setId] = useState();

  useEffect(() => {
    getPageSetUpData();
  }, []);

  const getPageSetUpData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/page-setup/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setPageSetUpData(res?.data[0]);
          prefillFormData(res?.data[0]);
          setId(res?.data[0]?.id);
          setIsPrefill(true);
        } else {
          setIsPrefill(false);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (data) => {
    setBannerImageFile(data?.banner_image);
    setLogoFile(data?.page_logo);
    form.setFieldsValue({ tagline: data?.tagline });
  };

  const handleSubmit = () => {
    const { tagline } = form.getFieldsValue();
    let formData = new FormData();

    if (logoFile instanceof File) {
      formData.append("page_logo", logoFile, logoFile.name);
    } else if (logoFile === null) {
      formData.append("page_logo", "");
    }

    if (bannerImageFile instanceof File) {
      formData.append("banner_image", bannerImageFile, bannerImageFile.name);
    } else if (bannerImageFile === null) {
      formData.append("banner_image", "");
    }

    if (tagline) {
      formData.append("tagline", tagline);
    } else {
      formData.append("tagline", '');
    }

    setSubmitLoading(true);

    const request = isPrefill
      ? axios.put(`/apiV1/page-setup/${id}/`, formData)
      : axios.post(`/apiV1/page-setup/`, formData);

    request
      .then((res) => {
        getPageSetUpData();
      })
      .catch((error) => {
        console.error("Error submitting form:", error);
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  return (
    <>
      <Row className="m-4">
        <Col xs={22} sm={22} md={18}>
          <Typography.Title level={4}>Branding</Typography.Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate(-1, { state: "3" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={18}>
            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card
                className="p-2 bg-light-subtle"
                title="Page Logo"
                style={{ height: "300px", textAlign: "center" }}
              >
                <Form.Item
                  name="page_logo"
                  valuePropName="fileList"
                  extra="Your profile picture will appear when your practice is presented on Welldone Health."
                >
                  <UploadImage
                    showDescription={false}
                    style={{
                      maxWidth: "250px",
                      margin: "auto",
                      padding: "auto",
                    }}
                    value={logoFile}
                    handleDeleteImage={() => {
                      setLogoFile(null);
                    }}
                    onChange={(e) => {
                      setLogoFile(e.target.files[0]);
                    }}
                    // Square aspect ratio for logo
                    maxSizeInMB={5}
                  />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card
                className="p-2 bg-light-subtle"
                title="Banner Image"
                style={{ height: "300px", textAlign: "center" }}
              >
                <Form.Item
                  name="banner_image"
                  valuePropName="fileList"
                  extra="This image will appear across the top of your Practice Profile."
                >
                  <UploadImage
                    showDescription={false}
                    style={{
                      maxWidth: "250px",
                      margin: "auto",
                      padding: "auto",
                    }}
                    value={bannerImageFile}
                    handleDeleteImage={() => {
                      setBannerImageFile(null);
                    }}
                    onChange={(e) => setBannerImageFile(e.target.files[0])}
                    // Rectangular aspect ratio for banner
                    maxSizeInMB={5}
                  />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} sm={24} md={12} lg={12} xl={12} className="m-2">
              <Form.Item name={"tagline"} label="Tag Line">
                <Input placeholder="Tag Line" />
              </Form.Item>
            </Col>
          </Row>
          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                form={"form"}
                loading={submitLoading}
              >
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card>
    </>
  );
};

export default Branding;
