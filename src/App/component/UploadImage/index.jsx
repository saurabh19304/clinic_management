import React, { useRef } from "react";
import "./index.css";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { Button } from "antd";
const UploadImage = ({
  value,
  onChange,
  handleDeleteImage,
  style,
  showDescription = true,
}) => {
  const inputRef = useRef();
  console.log({ value });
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
              backgroundImage: `url(${
                typeof value == "object" ? URL.createObjectURL(value) : value
              })`,
            }}
          ></div>
        </>
      ) : (
        <div className="text-center">
          <UploadOutlined className="th-28 th-primary" />
          <p className="m-0">Click on this area to upload</p>
          {showDescription && (
            <p className="th-grey m-0">
              Upload image with dimensions 15.75 x 2.65
            </p>
          )}
        </div>
      )}
      <input
        key={value}
        ref={inputRef}
        onChange={onChange}
        type="file"
        className="d-none"
      />
    </div>
  );
};

export default UploadImage;
