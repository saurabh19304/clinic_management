// import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
// import { Button, Empty, Image, Upload, message } from "antd";
// import Modal from "antd/es/modal/Modal";
// import axios from "axios";
// import React, { useState } from "react";
// const getBase64 = (file) =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => resolve(reader.result);
//     reader.onerror = (error) => reject(error);
//   });
// const FileUploadModal = ({ open, onClose, handleSubmit }) => {
//   const [files, setFiles] = useState([]);
//   const [fileLoading, setFileLoading] = useState(false);
//   const [previewOpen, setPreviewOpen] = useState(false);
//   const [previewImage, setPreviewImage] = useState("");
//   const props = {
//     name: "file",
//     customRequest: (props) => {
//       const { file, onSuccess, onError, data } = props;
//       const key = data?.key;
//       if (file.size > 2 * 1024 * 1024) {
//         message.error("Enter file with size less than 2MB");
//         setFileLoading(false);
//         return;
//       }
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("folder", "prescription");
//       setFileLoading(true);
//       axios
//         .post("apiV1/upload-to-aws/", formData)
//         .then((response) => {
//           if (key == "files") {
//             setFiles([...files, response?.data]);
//           }
//           message.success(`${file.name} file uploaded successfully`);
//           onSuccess();
//         })
//         .catch((error) => {
//           message.error(`${file.name} file upload failed.`);
//           onError(error);
//         })
//         .finally(() => setFileLoading(false));
//     },
//   };
//   const handlePreview = async (file) => {
//     if (!file.url && !file.preview) {
//       file.preview = await getBase64(file.originFileObj);
//     }
//     setPreviewImage(file.url || file.preview);
//     setPreviewOpen(true);
//   };
//   return (
//     <Modal
//       width={window.innerWidth > 900 ? 900 : window.innerWidth - 10}
//       title="File Upload"
//       open={open}
//       onCancel={onClose}
//       footer={[
//         // <Button>Cancel</Button>,
//         <Button
//           onClick={() => {
//             handleSubmit(files);
//           }}
//           disabled={files?.length == 0}
//           type="primary"
//         >
//           Submit
//         </Button>,
//       ]}
//     >
//       <div
//         style={{ height: "315px", overflowY: "scroll", overflowX: "hidden" }}
//         className={files?.length > 0 ? "mt-4 " : "custom-upload"}
//       >
//         <Upload
//           {...props}
//           data={{ key: "files" }}
//           listType="picture-card"
//           className="w-100 "
//           onPreview={handlePreview}
//         >
//           {files?.length > 0 ? (
//             <Button
//               style={{
//                 border: 0,
//                 background: "none",
//               }}
//               type="button"
//               icon={<UploadOutlined />}
//             >
//               Upload
//             </Button>
//           ) : (
//             <div className="">
//               <button
//                 style={{
//                   border: 0,
//                   background: "none",
//                 }}
//                 type="button"
//               >
//                 <Empty description={"Start Uploading files"} />
//               </button>
//               <div className="mt-2">
//                 <Button type="primary" icon={<PlusOutlined />}>
//                   Add Files
//                 </Button>
//               </div>
//             </div>
//           )}
//         </Upload>
//       </div>
//       {previewImage && (
//         <Image
//           wrapperStyle={{
//             display: "none",
//           }}
//           preview={{
//             visible: previewOpen,
//             onVisibleChange: (visible) => setPreviewOpen(visible),
//             afterOpenChange: (visible) => !visible && setPreviewImage(""),
//           }}
//           src={previewImage}
//         />
//       )}
//     </Modal>
//   );
// };

// export default FileUploadModal;


import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Empty, Image, Upload, message } from "antd";
import Modal from "antd/es/modal/Modal";
import axios from "axios";
import React, { useState } from "react";
const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
const FileUploadModal = ({ open, onClose, handleSubmit }) => {
  const [files, setFiles] = useState([]);
  const [fileLoading, setFileLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const props = {
    name: "file",
    customRequest: (props) => {
      const { file, onSuccess, onError, data } = props;
      const key = data?.key;
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        setFileLoading(false);
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "prescription");
      setFileLoading(true);
      axios
        .post("apiV1/upload-to-aws/", formData)
        .then((response) => {
          if (key == "files") {
            setFiles([...files, response?.data]);
          }
          message.success(`${file.name} file uploaded successfully`);
          onSuccess();
        })
        .catch((error) => {
          message.error(`${file.name} file upload failed.`);
          onError(error);
        })
        .finally(() => setFileLoading(false));
    },
  };
  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
  };
  return (
    <Modal
      width={window.innerWidth > 900 ? 900 : window.innerWidth - 10}
      title="File Upload"
      open={open}
      onCancel={onClose}
      footer={[
        // <Button>Cancel</Button>,
        <Button
          onClick={() => {
            handleSubmit(files);
          }}
          disabled={files?.length == 0}
          type="primary"
        >
          Submit
        </Button>,
      ]}
    >
      <div
        style={{ height: "315px", overflowY: "scroll", overflowX: "hidden" }}
        className={files?.length > 0 ? "mt-4 " : "custom-upload"}
      >
        <Upload
          {...props}
          data={{ key: "files" }}
          listType="picture-card"
          className="w-100 "
          onPreview={handlePreview}
        >
          {files?.length > 0 ? (
            <Button
              style={{
                border: 0,
                background: "none",
              }}
              type="button"
              icon={<UploadOutlined />}
            >
              Upload
            </Button>
          ) : (
            <div className="">
              <button
                style={{
                  border: 0,
                  background: "none",
                }}
                type="button"
              >
                <Empty description={"Start Uploading files"} />
              </button>
              <div className="mt-2">
                <Button type="primary" icon={<PlusOutlined />}>
                  Add Files
                </Button>
              </div>
            </div>
          )}
        </Upload>
      </div>
      {previewImage && (
        <Image
          wrapperStyle={{
            display: "none",
          }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(""),
          }}
          src={previewImage}
        />
      )}
    </Modal>
  );
};

export default FileUploadModal;