import { DatePicker, Modal } from "antd";
import React from "react";
import CalendarImage from "../../assest/images/calendar_image.png";

function DateRangeModal({
  visible,
  setVisible,
  dateRange,
  setDateRange,
  setSelectedFilter,
}) {
  return (
    <Modal
      className="date-range-modal"
      open={visible}
      title={"Select Date Range"}
      onCancel={() => {
        setVisible(false);
        if (dateRange?.length < 1) {
          setSelectedFilter("today");
        }
      }}
      closable
      closeIcon={null}
      footer={null}
    >
      <DatePicker.RangePicker
        onChange={(value) => {
          setDateRange(value);
          setVisible(false);
        }}
        value={dateRange}
        placement="bottomLeft"
        className="w-100"
      />
      <div className="text-center">
        <img src={CalendarImage} height={300} />
      </div>
    </Modal>
  );
}

export default DateRangeModal;
