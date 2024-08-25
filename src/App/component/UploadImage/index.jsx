import React, { useRef, useState } from "react";
import "./index.css";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, message } from "antd";
const UploadImage = ({
  value,
  onChange,
  handleDeleteImage,
  style,
  showDescription = true,
  maxSizeInMB = 0,
}) => {
  const inputRef = useRef();
  const [imageAspectRatio, setImageAspectRatio] = useState(1);
  console.log({ inputRef });
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        setImageAspectRatio(aspectRatio);

        if (maxSizeInMB > 0 && file.size > maxSizeInMB * 1024 * 1024) {
          message.error(`Image size should not exceed ${maxSizeInMB} MB`);
          inputRef.current.value = null;
          return;
        }

        onChange(e);
      };
    }
  };

  return (
    <div
      className="w-100 upload-image grid-center th-pointer position-relative"
      onClick={() => {
        inputRef.current.click();
      }}
      style={{ ...style }}
    >
      {value ? (
        <>
          <Button
            size="medium"
            shape="circle"
            icon={<DeleteOutlined />}
            onClick={(e) => {
              handleDeleteImage();
              e.stopPropagation();
            }}
            style={{ top: 8, right: 10 }}
            danger
            className="position-absolute"
          />
          <div
            className="w-100 h-100 th-bg-img"
            style={{
              backgroundImage: `url(${typeof value == "object" ? URL.createObjectURL(value) : value
                })`,
              backgroundSize: imageAspectRatio === 1 ? "cover" : "contain",
              backgroundPosition: "center",
            }}
          ></div>
        </>
      ) : (
        <div className="text-center">
          <UploadOutlined className="th-28 th-primary" />
          <p className="m-0">Click on this area to upload</p>
          {showDescription ? (
            <>
              <p className="th-grey m-0">
                Upload image with dimensions 15.75 x 2.65{" "}
                {maxSizeInMB > 0 ? `with max ${maxSizeInMB}MB` : ``}
              </p>
            </>
          ) : (
            maxSizeInMB > 0 && (
              <p className="th-grey m-0">
                {maxSizeInMB > 0 ? `Max size ${maxSizeInMB}MB` : ``}
              </p>
            )
          )}
        </div>
      )}
      <input
        key={value}
        ref={inputRef}
        // onChange={(e) => {
        //   if (maxSizeInMB > 0) {
        //     const file = e.target.files[0];
        //     if (file.size > maxSizeInMB * 1024 * 1024) {
        //       message.error(`Image size should not exceed ${maxSizeInMB} MB`);
        //       inputRef.current.value = null;
        //       return;
        //     }
        //   }
        //   onChange(e);
        // }}
        onChange={handleImageUpload}
        type="file"
        className="d-none"
      />
    </div>
  );
};

export default UploadImage;
