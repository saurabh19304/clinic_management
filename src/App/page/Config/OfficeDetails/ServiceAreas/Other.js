import React, { useEffect, useRef, useState } from "react";
import { Input, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const Other = ({ sharedData, setSharedData }) => {
  const [tags, setTags] = useState([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);
  useEffect(() => {
    if (inputVisible) {
      inputRef.current?.focus();
    }
  }, [inputVisible]);
  useEffect(() => {
    handlePrefill(sharedData);
  }, []);
  useEffect(() => {
    setSharedData((prevData) => ({
      ...prevData,
      others: tags.join(","),
    }));
  }, [tags]);
  const handleClose = (removedTag) => {
    const newTags = tags.filter((tag) => tag !== removedTag);
    console.log(newTags);
    setTags(newTags);
  };
  const showInput = () => {
    setInputVisible(true);
  };
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };
  const handleInputConfirm = () => {
    if (inputValue && tags.indexOf(inputValue) === -1) {
      setTags([...tags, inputValue]);
    }
    setInputVisible(false);
    setInputValue("");
  };

  const handlePrefill = (data) => {
    setTags(data?.others?.split(","));
  };

  return (
    <>
      {tags?.map((tag) => (
        <span
          key={tag}
          style={{
            display: "inline-block",
          }}
        >
          <Tag
            closable
            onClose={(e) => {
              e.preventDefault();
              handleClose(tag);
            }}
            style={{ fontSize: "14px" }}
          >
            {tag}
          </Tag>
        </span>
      ))}
      {inputVisible ? (
        <Input
          ref={inputRef}
          type="text"
          style={{
            maxWidth: 100,
          }}
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
        />
      ) : (
        <Tag onClick={showInput} style={tagPlusStyle}>
          <PlusOutlined /> New Service
        </Tag>
      )}
    </>
  );
};

const tagPlusStyle = {
  borderStyle: "dashed",
  fontSize: "14px",
};

export default Other;
