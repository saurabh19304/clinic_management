import React, { useRef, useState } from 'react';
import './index.css';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, message, Image } from 'antd';

const UploadImage = ({
  value,
  onChange,
  handleDeleteImage,
  style,
  showDescription = true,
  maxSizeInMB = 0,
  viewOnly = false, // New prop to determine if the image is in view-only mode
}) => {
  const inputRef = useRef();
  const [visible, setVisible] = useState(false); // State to control the visibility of the Image component

  const handleImageClick = () => {
    if (viewOnly && value) {
      setVisible(true); // Open the image in an Ant Design Image component
    } else {
      inputRef.current.click(); // Otherwise, trigger the file input
    }
  };

  return (
    <div
      className='w-100 upload-image grid-center th-pointer position-relative'
      onClick={handleImageClick}
      style={{ ...style }}
    >
      {value ? (
        <>
          {!viewOnly && (
            <Button
              size='medium'
              shape='circle'
              icon={<DeleteOutlined />}
              onClick={(e) => {
                handleDeleteImage();
                e.stopPropagation();
              }}
              style={{ top: 8, right: 10 }}
              danger
              className='position-absolute'
            />
          )}
          <div
            className='w-100 h-100 th-bg-img'
            style={{
              backgroundImage: `url(${
                typeof value == 'object' ? URL.createObjectURL(value) : value
              })`,
            }}
          ></div>
        </>
      ) : (
        <div className='text-center'>
          <UploadOutlined className='th-28 th-primary' />
          <p className='m-0'>Click on this area to upload</p>
          {showDescription ? (
            <>
              <p className='th-grey m-0'>
                Upload image with dimensions 15.75 x 2.65{' '}
                {maxSizeInMB > 0 ? `with max ${maxSizeInMB}MB` : ``}
              </p>
            </>
          ) : (
            maxSizeInMB > 0 && (
              <p className='th-grey m-0'>
                {maxSizeInMB > 0 ? `Max size ${maxSizeInMB}MB` : ``}
              </p>
            )
          )}
        </div>
      )}
      <input
        key={value}
        ref={inputRef}
        onChange={(e) => {
          if (maxSizeInMB > 0) {
            const file = e.target.files[0];
            if (file.size > maxSizeInMB * 1024 * 1024) {
              message.error({
                content: `Image size should not exceed ${maxSizeInMB} MB`,
                key: 'size-err',
              });
              inputRef.current.value = null;
              return;
            }
          }
          onChange(e);
        }}
        type='file'
        className='d-none'
      />
      {viewOnly && value && (
        <Image
          width={200}
          style={{ display: 'none' }}
          src={typeof value === 'object' ? URL.createObjectURL(value) : value}
          preview={{
            visible,
            onVisibleChange: (vis) => setVisible(vis),
          }}
        />
      )}
    </div>
  );
};

export default UploadImage;
