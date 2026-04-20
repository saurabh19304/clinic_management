import {
  CloseCircleFilled,
  InfoCircleOutlined,
  LeftOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import {
  Checkbox,
  Form,
  InputNumber,
  Modal,
  Select,
  message,
  Button,
  Tooltip,
  Spin,
  Empty,
  Badge,
  Result,
  Statistic,
  Row,
  Col,
  Input,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import TextArea from 'antd/es/input/TextArea';
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import './index.css';
import _ from 'lodash';

function CancelAppointmentModal({ data, open, onClose, fetchData }) {
  const [form] = useForm();
  const [loading, setLoading] = useState(false);
  const [paidServices, setPaidServices] = useState([]);
  const [firstFee, setFirstFee] = useState(null);
  const [appointmentCancelOpted, setAppointmentCancelOpted] = useState(false);
  const [servicesSelected, setServicesSelected] = useState([]);
  const [tempServices, setTempServices] = useState([]);
  const [tempFirstFee, setTempFirstFee] = useState();
  const [step, setStep] = useState(1);
  const [refundDetails, setRefuncDetails] = useState({
    total: 0,
    cash: 0,
    online: 0,
  });
  useEffect(() => {
    if (data?.id && open) {
      fetchPaymentData({
        appointment: data?.id,
      });
    }
  }, [data, open]);

  const fetchPaymentData = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/service-history/`, { params: { ...params } })
      .then((res) => {
        let allServices = res?.data;
        let firstFee = allServices?.filter((each) =>
          ['First Consult', 'Follow Up', 'Custom Visit'].includes(
            each?.service,
          ),
        );
        let services = allServices
          ?.filter(
            (each) =>
              !['First Consult', 'Follow Up', 'Custom Visit'].includes(
                each?.service,
              ),
          )
          ?.map((each) => ({
            ...each,
            id: each?.id ?? -1,
            prevCharge: each?.charge,
          }));
        if (firstFee?.length > 0) {
          let fee = {
            ...firstFee[0],
            prevCharge: firstFee[0]?.charge,
          };
          setFirstFee(fee);
          setTempFirstFee(fee);
        }
        setPaidServices([...services]);
        setTempServices([...services]);
      })
      .catch(() =>
        message.error({
          content: 'Failed to load payment history!',
          key: 'loading-failed',
        }),
      )
      .finally(() => {
        setLoading(false);
      });
  };

  const handleModalClose = () => {
    setAppointmentCancelOpted(false);
    setServicesSelected([]);
    setPaidServices([]);
    setFirstFee();
    setStep(1);
    onClose();
  };

  const hanldeAddService = (item) => {
    if (!servicesSelected?.map((e) => e?.id)?.includes(item?.id)) {
      // setTotalServiceCharges((prev) => prev + item?.charge);
      setServicesSelected([...servicesSelected, item]);
    } else {
      // setTotalServiceCharges((prev) => prev - item?.charge);
      let newPaidServices = [...paidServices];
      newPaidServices?.forEach((each) => {
        if (each?.id === item?.id) {
          each.charge = each?.prevCharge;
        }
      });
      setPaidServices([...newPaidServices]);
      setServicesSelected([
        ...servicesSelected?.filter((e) => e?.id !== item?.id),
      ]);
    }
  };
  const handleChangeCharges = (newCharge, item) => {
    let prevItems = JSON.parse(JSON.stringify(paidServices));
    let prevSelectedItems = JSON.parse(JSON.stringify(servicesSelected));
    prevItems?.forEach((each) => {
      if (each?.id === item?.id && !each?.is_cancelled) {
        each.charge = newCharge;
      }
    });
    prevSelectedItems?.forEach((each) => {
      if (each?.id === item?.id && !each?.is_cancelled) {
        each.charge = newCharge;
      }
    });
    setPaidServices([...prevItems]);
    setServicesSelected([...prevSelectedItems]);
  };
  const handleCancelAppointment = (values) => {
    let serviceArray = [];
    if (appointmentCancelOpted) {
      serviceArray.push({
        ...firstFee,
        revised_amount: firstFee?.charge,
        charge: firstFee?.prevCharge,
      });
    }
    serviceArray = [
      ...serviceArray,
      ...servicesSelected?.map((each) => ({
        ...each,
        revised_amount: each?.charge,
        charge: each?.prevCharge,
      })),
    ];
    serviceArray?.forEach((each) => {
      delete each.prevCharge;
    });
    let groupedServices = _.groupBy(
      serviceArray,
      (service) => service?.payment_history,
    );
    let paymentHistory = [];
    Object.keys(groupedServices)?.map((group) => {
      const obj = {
        payment_history: group,
        services: groupedServices[group],
      };
      paymentHistory.push(obj);
    });
    const formData = {
      ...values,
      appointment: data?.id,
      payments: JSON.stringify(serviceArray),
      cancelled_payments: JSON.stringify(paymentHistory),
    };
    if (appointmentCancelOpted) {
      formData.is_appointment_cancelled = true;
    }
    let paymentMethods = serviceArray?.map((e) => e?.payment_type);
    if (
      paymentMethods?.includes('cash') &&
      paymentMethods?.includes('online')
    ) {
      formData.refund_method = 'both';
    } else if (
      paymentMethods?.includes('cash') &&
      !paymentMethods?.includes('online')
    ) {
      formData.refund_method = 'cash';
    } else {
      formData.refund_method = 'online';
    }
    setLoading(true);
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, formData)
      .then(() => {
        message.success(
          'Appointment cancelled and refund initiated successfully!',
        );
        // handleModalClose();
        let cashAmount = _.sumBy(
          serviceArray?.filter((e) => e?.payment_type === 'cash'),
          (each) => each?.revised_amount,
        );
        let onlineAmount = _.sumBy(
          serviceArray?.filter((e) => e?.payment_type === 'online'),
          (each) => each?.revised_amount,
        );
        setRefuncDetails({
          total: cashAmount + onlineAmount,
          cash: cashAmount,
          online: onlineAmount,
        });
        setStep(3);
        fetchData();
      })
      .catch((err) =>
        message.error({
          content: err?.response?.data?.message || 'Something went wrong!',
          key: 'refund-error',
        }),
      )
      .finally(() => setLoading(false));
  };

  return (
    <Modal
      title={
        <div>
          {step === 2 && (
            <LeftOutlined
              onClick={() => {
                if (loading) return;
                setStep(1);
              }}
              className='pr-2'
            />
          )}
          Cancel Services or Appointment
        </div>
      }
      open={open}
      onCancel={handleModalClose}
      footer={
        <div className='w-100'>
          {step === 1 ? (
            (firstFee || paidServices?.length > 0) && (
              <Button
                className='w-100'
                type='primary'
                disabled={
                  !appointmentCancelOpted && servicesSelected?.length === 0
                }
                onClick={() => {
                  let amount =
                    (appointmentCancelOpted ? firstFee?.charge : 0) +
                    _.sumBy(servicesSelected, (each) => each?.charge);
                  if (amount <= 0) {
                    return message.error({
                      content: 'Refund amount should be more than 0',
                      key: 'ref-amount-err',
                    });
                  }
                  form.setFieldsValue({
                    amount: amount,
                  });
                  setStep((prev) => prev + 1);
                }}
              >
                Proceed to refund ₹
                {(appointmentCancelOpted ? firstFee?.charge : 0) +
                  _.sumBy(servicesSelected, (each) => each?.charge)}
              </Button>
            )
          ) : step == 2 ? (
            <Button
              className='w-100'
              type='primary'
              onClick={() => {
                form.submit();
              }}
            >
              Initiate Refund
            </Button>
          ) : (
            <Button className='w-100' type='primary' onClick={handleModalClose}>
              Close
            </Button>
          )}
        </div>
      }
    >
      <Spin
        spinning={loading}
        indicator={<LoadingOutlined className='th-primary' />}
      >
        {!firstFee && paidServices?.length == 0 ? (
          <Empty description='No payment made' />
        ) : step == 1 ? (
          <div>
            <div>
              <p className='m-0 mb-1'>Do you want to cancel the appointment?</p>
              <div
                className={
                  ' d-flex rounded mb-2 p-2 w-100 justify-content-between ' +
                  (appointmentCancelOpted
                    ? 'th-cancel-select-tag-selected '
                    : 'th-cancel-select-tag ')
                  // +
                  // (alreadyPaid ? " disabled-cancel-tag" : "")
                }
                onClick={() => {
                  if (!appointmentCancelOpted) {
                    setServicesSelected([
                      ...tempServices?.filter((e) => !e?.is_cancelled),
                    ]);
                    setPaidServices([...tempServices]);
                    setAppointmentCancelOpted(true);
                  }
                }}
              >
                <p className='m-0 th-14 th-fw-500'>
                  {appointmentCancelOpted && (
                    <CloseCircleFilled
                      onClick={() => {
                        setFirstFee((prev) => ({
                          ...prev,
                          charge: prev?.prevCharge,
                        }));
                        setServicesSelected([]);
                        setPaidServices([...tempServices]);
                        setAppointmentCancelOpted(false);
                      }}
                      className='pr-2 th-primary'
                    />
                  )}
                  {firstFee?.service}
                </p>
                {appointmentCancelOpted ? (
                  <Input
                    size='small'
                    controls={false}
                    value={firstFee?.charge}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    onChange={(e) => {
                      if (isNaN(Number(e.target.value))) {
                        return;
                      }
                      if (Number(e.target.value) <= firstFee?.prevCharge) {
                        setFirstFee((prev) => ({
                          ...prev,
                          charge: Number(e.target.value),
                        }));
                      } else {
                        return message.error({
                          content:
                            'The refund amount should be less than actual charge!',
                          key: 'ref-amount-err',
                        });
                      }
                    }}
                    style={{ maxWidth: '80px' }}
                    prefix={'₹'}
                  />
                ) : (
                  <p className='m-0 th-14'>₹{firstFee?.prevCharge}</p>
                )}
              </div>
            </div>
            {!appointmentCancelOpted && paidServices?.length > 0 && (
              <div className='d-flex justify-content-around align-items-center'>
                <hr style={{ minWidth: '150px' }} />
                <div className=' th-18 th-fw-500'>or</div>
                <hr style={{ minWidth: '150px' }} />
              </div>
            )}
            <div className='mb-4'>
              {!appointmentCancelOpted && paidServices?.length > 0 && (
                <p className='m-0 mb-1'>
                  Do you want to cancel specific services?
                  <Tooltip title='Select services to cancel'>
                    <InfoCircleOutlined className='mx-2' /> :
                  </Tooltip>
                </p>
              )}
              <div className=''>
                {servicesSelected?.length > 0 && !appointmentCancelOpted && (
                  <div className='d-flex mb-1'>
                    <Checkbox
                      onChange={(e) => {
                        if (e.target.checked) {
                          setServicesSelected([
                            ...paidServices?.filter((e) => !e?.is_cancelled),
                          ]);
                        } else {
                          setServicesSelected([]);
                          setPaidServices([...tempServices]);
                        }
                      }}
                      checked={
                        servicesSelected?.length ==
                        paidServices?.filter((e) => !e?.is_cancelled)?.length
                      }
                      className='pr-2'
                    >
                      {' '}
                      {servicesSelected?.length == paidServices?.length
                        ? 'Deselect All'
                        : 'Select All'}
                    </Checkbox>
                  </div>
                )}
                {paidServices?.map((each) => {
                  let selected = servicesSelected
                    ?.map((e) => e?.id)
                    ?.includes(each?.id);
                  let cancelled = each?.is_cancelled;
                  // let alreadyPaid = paidServicesId?.includes(each?.id);
                  return (
                    <div
                      key={`${each?.id}-${cancelled}`}
                      className={
                        ' d-flex rounded mb-2 p-2 w-100 justify-content-between ' +
                        (selected && !cancelled
                          ? 'th-cancel-select-tag-selected '
                          : 'th-cancel-select-tag ') +
                        (cancelled ? ' disabled-cancel-tag' : '')
                      }
                      onClick={() => {
                        if (cancelled) {
                          return;
                        }
                        if (!appointmentCancelOpted) {
                          hanldeAddService(each);
                          setAppointmentCancelOpted(false);
                          setFirstFee(tempFirstFee);
                        }
                      }}
                      style={{
                        cursor: cancelled ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <p className='m-0 th-14 th-fw-500'>
                        {each?.service}{' '}
                        {cancelled && (
                          <Badge count='Cancelled' size='small' color='red' />
                        )}
                      </p>
                      {selected && !cancelled ? (
                        <Input
                          size='small'
                          controls={false}
                          value={each?.charge}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          onChange={(e) => {
                            if (isNaN(Number(e.target.value))) {
                              return;
                            }
                            if (Number(e.target.value) <= each?.prevCharge) {
                              handleChangeCharges(
                                Number(e?.target?.value),
                                each,
                              );
                            } else {
                              return message.error({
                                content:
                                  'The refund amount should be less than actual charge!',
                                key: 'ref-amount-err',
                              });
                            }
                          }}
                          style={{ maxWidth: '80px' }}
                          prefix={'₹'}
                        />
                      ) : (
                        <p className='m-0 th-14'>
                          <span className={cancelled && 'text-danger'}>
                            {cancelled
                              ? `- ₹${each?.revised_amount}`
                              : `₹${each?.prevCharge}`}
                          </span>
                          {cancelled &&
                            each?.revised_amount !== each?.charge && (
                              <span className=''> / ₹{each?.charge}</span>
                            )}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : step == 2 ? (
          <Form
            layout='vertical'
            form={form}
            onFinish={handleCancelAppointment}
          >
            <Form.Item
              label='Cancellation Reason'
              name='cancellation_reason'
              rules={[{ required: true, message: 'This field is required!' }]}
            >
              <Select>
                <Select.Option value='by_doctor'>
                  Cancelled by doctor
                </Select.Option>
                <Select.Option value='by_patient'>
                  Cancelled by patient
                </Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label='Refund Amount'
              name='amount'
              rules={[{ required: true, message: 'This field is required!' }]}
            >
              <InputNumber className='w-100' readOnly />
            </Form.Item>

            <Form.Item
              label='Reason for refund'
              name='refund_reason'
              rules={[{ required: true, message: 'This field is required!' }]}
            >
              <TextArea
                rows={3}
                className='w-100'
                placeholder='Reason for refund'
              />
            </Form.Item>
          </Form>
        ) : (
          <Result
            className='mt-5'
            style={{ padding: 0 }}
            status='success'
            title='Success!'
            subTitle={`Refund of ₹ ${refundDetails?.total} initiated!`}
            extra={[
              <Row gutter={[12, 12]} className=''>
                <Col xs={12}>
                  <Statistic
                    title='Refund by cash'
                    value={refundDetails?.cash}
                    valueStyle={{ fontSize: '16px', color: '#3f8600' }}
                    prefix='₹'
                    className='th-cancel-select-tag py-1 px-3'
                  />
                </Col>
                <Col xs={12}>
                  <Statistic
                    title='Refund by online'
                    value={refundDetails?.online}
                    valueStyle={{ fontSize: '16px', color: '#3f8600' }}
                    prefix='₹'
                    className='th-cancel-select-tag py-1 px-3'
                  />
                </Col>
              </Row>,
              ,
            ]}
          />
        )}
      </Spin>
    </Modal>
  );
}

export default CancelAppointmentModal;
