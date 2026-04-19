import React, { useEffect, useState } from 'react';
import {
  Button,
  Avatar,
  message,
  Space,
  Dropdown,
  Tabs,
  Empty,
  notification,
  Tag,
  Badge,
  Tooltip,
  Modal,
} from 'antd';
import Logo from '../../assest/images/welldone.png';
import axios from 'axios';
import { useAuth } from '../../../context/auth-context';
import BranchLoading from './BranchLoading';
import { useData } from '../../../context/data-context';
import { useNavigate } from 'react-router-dom';
import BranchPlaceHolder from '../../assest/images/branch_placeholder.png';
import {
  PlusOutlined,
  EllipsisOutlined,
  UserOutlined,
  LogoutOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import TabPane from 'antd/es/tabs/TabPane';
import MiniOnboardingModal from '../../component/Dashboard/MiniOnboardingModal';
import QRCode from 'qrcode.react';

function SelectOffice() {
  const authValue = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedBranch } = storedData;
  const [branchList, setBranchList] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('1'); // Default to "Your Clinics" tab
  const [miniOnboarding, setMiniOnboarding] = useState(false);
  const [createBranchModal, setCreateBranchModal] = useState(false);
  const [branchDataFetched, setBranchDataFetched] = useState(false);
  const [pendingDataFetched, setPendingDataFetched] = useState(false);
  const [qrBranch, setQrBranch] = useState(null);
  const navigate = useNavigate();
  const currUserData = authValue?.currUser;

  // Check if user has active subscription
  const hasActiveSubscription = currUserData?.hasActiveSubscription ?? false;

  useEffect(() => {
    // Fetch data only when tab changes and if that tab's data hasn't been fetched yet
    if (selectedTab === '1' && !branchDataFetched) {
      fetchBranchList();
    } else if (selectedTab === '2' && !pendingDataFetched) {
      fetchBranchRequests();
    }
  }, [selectedTab, branchDataFetched, pendingDataFetched]);

  const fetchBranchRequests = () => {
    setPendingLoading(true);
    axios
      .get('apiV1/pending-invites/')
      .then((res) => {
        setPendingRequests(res.data);
        setPendingDataFetched(true);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
        setPendingRequests([]);
      })
      .finally(() => {
        setPendingLoading(false);
      });
  };

  const fetchBranchList = () => {
    setBranchLoading(true);
    axios
      .get('apiV1/user-branch/')
      .then((res) => {
        setBranchList((prev) => res.data);
        setBranchDataFetched(true);
        if (res?.data?.length == 0) {
          setMiniOnboarding(true);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
        setBranchList([]);
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  function handleSelectBranch(branch) {
    const currUserData = authValue.currUser;
    dataValue.dispatch({
      type: 'SET_STATE',
      payload: {
        key: 'globalLoading',
        value: true,
      },
    });

    axios
      .post(`/apiV1/change-branch/`, {
        current_branch: branch?.id,
      })
      .then((res) => {
        let updatedCurrUserData = {
          ...currUserData,
          roles: branch?.roles,
        };
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'selectedBranch',
            value: branch?.id,
          },
        });
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'selectedBranchDetails',
            value: branch,
          },
        });
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'globalLoading',
            value: false,
          },
        });
        authValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'user',
            value: updatedCurrUserData,
          },
        });
        if (updatedCurrUserData?.roles?.id == 6) {
          window.location.replace('/pause-equeue');
        } else {
          window.location.replace('/');
        }
      })
      .catch((err) => {
        notification.error({
          message: err?.response?.data?.message ?? 'Something went wrong!',
        });
      })
      .finally(() => {
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'globalLoading',
            value: false,
          },
        });
      });
  }

  function handleInvitation(id, response) {
    let payload = { invitation_id: id };
    if (response == true) {
      payload.is_accepted = true;
    } else {
      payload.is_rejected = true;
    }
    dataValue.dispatch({
      type: 'SET_STATE',
      payload: {
        key: 'globalLoading',
        value: true,
      },
    });
    axios
      .put(`apiV1/pending-invites/`, payload)
      .then((res) => {
        message.success(
          response ? 'Invitation accepted!' : 'Invitation rejected',
        );
        fetchBranchRequests();
        fetchBranchList(); // Refresh the branch list as well

        // If no more pending requests, switch to the first tab
        if (pendingRequests.length <= 1) {
          setSelectedTab('1');
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
      })
      .finally(() => {
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'globalLoading',
            value: false,
          },
        });
      });
  }

  function handleMakeDefault(branch) {
    const obj = { default_branch: branch, current_branch: branch };
    dataValue.dispatch({
      type: 'SET_STATE',
      payload: {
        key: 'globalLoading',
        value: true,
      },
    });
    axios
      .put(`/apiV1/user/${authValue?.currUser?.id}/`, obj)
      .then(() => {
        const selectedBranchData = branchList.find(
          (item) => item?.id === branch,
        );
        if (selectedBranchData) {
          dataValue.dispatch({
            type: 'SET_STATE',
            payload: {
              key: 'selectedBranch',
              value: selectedBranchData?.id,
            },
          });
          dataValue.dispatch({
            type: 'SET_STATE',
            payload: {
              key: 'selectedBranchDetails',
              value: selectedBranchData,
            },
          });
          authValue.dispatch({
            type: 'SET_STATE',
            payload: {
              key: 'user',
              value: {
                ...authValue?.currUser,
                current_branch: selectedBranchData,
                default_branch: selectedBranchData,
                roles: selectedBranchData?.roles,
              },
            },
          });
        }
        message.success('Default branch saved!');
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
      })
      .finally(() => {
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'globalLoading',
            value: false,
          },
        });
      });
  }

  // MiniOnboardingModal handles branch registration; callback only refreshes UI.
  const handleBranchCreation = async () => {
    setCreateBranchModal(false);
    setBranchDataFetched(false);
    fetchBranchList();
  };

  const handleCreateClinicClick = () => {
    if (!hasActiveSubscription) {
      message.warning(
        'You need an active subscription to add a new clinic/hospital.',
      );
      return;
    }
    setCreateBranchModal(true);
  };

  // Custom tab component with badge for pending requests
  const PendingRequestsTab = ({ count }) => (
    <Badge count={count} size='small' offset={[10, -5]}>
      <span>Pending Requests</span>
    </Badge>
  );

  const clinicSlugOverrides = {
    'abc|abc': 'abc-abc-5',
    'palanpur|the thekdi hospital': 'palanpur',
    'sadashiv peth|sai hospital': 'sadashiv-peth',
    'sakri|krishana clinic': 'sakri',
    'sakri|clinic': 'clinic-sakri',
    'clinic|clinic-abc123': 'clinic-abc123-clinic-3',
    'nagpur|ridhima clinic': 'ridhima-clinic-nagpur',
    'atpadi|tulshi clinic': 'atpadi',
    'kolkata|developer house': 'developer-house',
    'mumbai|ankit': 'ankit-mumbai',
    'mumbai|sunrise health clinic': 'sunrise-health-clinic-mumbai',
    'nagpur|carewell hospital': 'carewell-hospital-nagpur',
    'noida|asarfi clinic': 'asarfi-clinic-noida',
  };

  const slugifyValue = (value) =>
    String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const buildFallbackBranchSlug = (branch) => {
    const branchSlug = slugifyValue(branch?.branch);
    const establishmentSlug = slugifyValue(branch?.establishment_name);
    const establishmentName = String(
      branch?.establishment_name || '',
    ).toLowerCase();

    const establishmentFirstKeywords = [
      'clinic',
      'hospital',
      'house',
      'care',
      'health',
      'medical',
      'nursing',
      'diagnostic',
      'labs',
      'laboratory',
      'centre',
      'center',
    ];

    if (
      establishmentSlug &&
      establishmentFirstKeywords.some((keyword) =>
        establishmentName.includes(keyword),
      )
    ) {
      return establishmentSlug;
    }

    if (branchSlug) {
      return branchSlug;
    }

    return establishmentSlug;
  };

  const buildClinicSearchUrl = (branch) => {
    const overrideKey = `${String(branch?.branch || '')
      .trim()
      .toLowerCase()}|${String(branch?.establishment_name || '')
      .trim()
      .toLowerCase()}`;

    const branchSlug =
      clinicSlugOverrides[overrideKey] ||
      branch?.hospital_details_slug ||
      branch?.hospitalDetailSlug ||
      branch?.profile_slug ||
      branch?.page_slug ||
      branch?.public_slug ||
      branch?.detail_slug ||
      branch?.slug ||
      branch?.branch_slug ||
      branch?.hospital_slug ||
      branch?.current_branch?.slug ||
      branch?.owner_details_address?.slug ||
      buildFallbackBranchSlug(branch);

    const targetUrl = new URL('https://welldonehealth.in');
    targetUrl.pathname = branchSlug
      ? `/hospital-details/${branchSlug}`
      : '/search-listing';
    targetUrl.search = '';

    // if (
    //   targetUrl.hostname === 'localhost' ||
    //   targetUrl.hostname === '127.0.0.1'
    // ) {
    //   targetUrl.port = '3000';
    // } else if (targetUrl.port === '3001') {
    //   targetUrl.port = '3000';
    // }

    if (!branchSlug) {
      targetUrl.searchParams.set('is_hospital', 'false');
      if (branch?.id) {
        targetUrl.searchParams.set('branch_id', branch.id);
        targetUrl.searchParams.set('clinic_id', branch.id);
      }
      if (branch?.establishment_name) {
        targetUrl.searchParams.set('clinic', branch.establishment_name);
      }
    }

    return targetUrl.toString();
  };

  const qrTargetUrl = qrBranch ? buildClinicSearchUrl(qrBranch) : '';

  return (
    <React.Fragment>
      <div className='bg-white' style={{ height: '100vh' }}>
        <div className='py-2 px-5  d-flex justify-content-between align-items-center '>
          <img
            src={Logo}
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/')}
            alt='welldone'
            height={55}
          />
          <div>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 1,
                    label: (
                      <div>
                        <div className='th-fw-500'>
                          {authValue?.currUser?.name}
                        </div>
                        <div className='th-12'>
                          {authValue?.currUser?.email}
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 2,
                    label: (
                      <div className='d-flex justify-content-between th-12'>
                        <Button
                          onClick={authValue?.logoutHandler}
                          danger
                          className='w-100'
                        >
                          <LogoutOutlined /> Sign Out
                        </Button>
                      </div>
                    ),
                  },
                ],
              }}
              arrow={{ pointAtCenter: true }}
              trigger={['click']}
              className='th-pointer'
            >
              <Avatar icon={<UserOutlined size={40} />} size={35} />
            </Dropdown>
          </div>
        </div>
        <div className='mt-3 px-2'>
          <div className='h-100 w-100 d-flex align-items-center justify-content-center'>
            <div className='col-md-8'>
              <div className='d-flex justify-content-between align-items-center'>
                <div className=''>
                  <div className='th-18 th-fw-500 '>
                    Hii, {authValue?.currUser?.name}
                  </div>
                  <div className='row'>
                    <p className='m-0 th-14 col-md-10'>
                      You are a part of the following Clinic/Hospitals. Go to
                      the Clinic/Hospital which you wish to access now.
                    </p>
                  </div>
                </div>
                <Tooltip
                  title={
                    !hasActiveSubscription
                      ? 'You need an active subscription to add a new clinic/hospital'
                      : ''
                  }
                >
                  <Button
                    icon={<PlusOutlined />}
                    onClick={handleCreateClinicClick}
                    type='primary'
                  >
                    New Clinic/ Hospital
                  </Button>
                </Tooltip>
              </div>
              <Tabs activeKey={selectedTab} onChange={(e) => setSelectedTab(e)}>
                <TabPane tab='Your Clinics' key={'1'} />
                <TabPane
                  tab={
                    <PendingRequestsTab
                      count={pendingDataFetched ? pendingRequests.length : 0}
                    />
                  }
                  key={'2'}
                />
              </Tabs>
              <div
                className='th-hidden-scrollbar'
                style={{
                  maxHeight: 'calc(100vh - 250px)',
                  overflowY: 'scroll',
                }}
              >
                {(selectedTab === '1' ? branchLoading : pendingLoading) ? (
                  [0, 1, 2]?.map((each) => (
                    <React.Fragment key={each}>
                      <BranchLoading />
                      {each !== 2 && <hr className='m-0' />}
                    </React.Fragment>
                  ))
                ) : (selectedTab === '1' ? branchList : pendingRequests)
                    ?.length === 0 ? (
                  <Empty
                    className='mt-3'
                    description={
                      selectedTab === '2' ? 'No Pending Requests' : 'No Offices'
                    }
                  />
                ) : (
                  (selectedTab === '1' ? branchList : pendingRequests)?.map(
                    (branch, index) => {
                      // Handle different data structure for pending requests
                      let accessList, accessString;

                      if (selectedTab === '2') {
                        // For pending requests
                        accessList = ['Pending', 'Review'];
                        accessString = 'Pending Review';
                      } else {
                        // For regular branches
                        accessList = branch?.roles?.name?.split('_');
                        accessString =
                          accessList?.length > 2
                            ? [accessList[2], accessList[1]]?.join(' + ')
                            : accessList?.pop();
                      }

                      return (
                        <div
                          key={index}
                          className='py-3 px-3 bg-transparent th-br-8 mb-3 shadow-sm'
                        >
                          <div className='d-flex justify-content-between align-items-start'>
                            <div className='d-flex align-items-start'>
                              <Avatar
                                src={
                                  branch?.page_logo ??
                                  branch?.logo ??
                                  BranchPlaceHolder
                                }
                                size={90}
                                shape='square'
                                className='shadow-sm'
                              />
                              <div className='mx-3 '>
                                <div className='th-14 '>
                                  Branch -{' '}
                                  <span className='th-fw-500'>
                                    {selectedTab === '2'
                                      ? branch?.branch_data
                                      : branch?.branch}
                                  </span>
                                </div>
                                <div className='th-14 th-fw-500'>
                                  {branch?.establishment_name}
                                </div>
                                <div className='th-14 '>
                                  {selectedTab === '2'
                                    ? branch?.address
                                    : branch?.owner_details_address?.address}
                                </div>
                                <p className='m-0 th-14'>
                                  You are a{' '}
                                  <span className='th-fw-600'>
                                    {accessString?.toLowerCase()}
                                  </span>{' '}
                                  here.
                                </p>
                                {selectedTab === '2' && (
                                  <Tag color='orange' className='mt-2'>
                                    Pending Approval
                                  </Tag>
                                )}
                              </div>
                            </div>
                            <Space>
                              {selectedTab === '2' ? (
                                <>
                                  <Button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleInvitation(branch?.id, true);
                                    }}
                                    type='primary'
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleInvitation(branch?.id, false);
                                    }}
                                    danger
                                  >
                                    Reject
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Tooltip title='Show clinic QR code'>
                                    <Button
                                      size='middle'
                                      icon={<QrcodeOutlined />}
                                      aria-label={`Show QR code for ${branch?.establishment_name}`}
                                      onClick={() => setQrBranch(branch)}
                                    >
                                      QR Code
                                    </Button>
                                  </Tooltip>
                                  <Button
                                    type='primary'
                                    onClick={() => {
                                      handleSelectBranch(branch);
                                    }}
                                  >
                                    Go to office
                                  </Button>
                                  <Dropdown
                                    menu={{
                                      items: [
                                        {
                                          key: 1,
                                          label:
                                            selectedBranch === branch?.id
                                              ? 'Already default'
                                              : 'Mark as default',
                                          icon: (
                                            <i className='far fa-bookmark' />
                                          ),
                                          disabled:
                                            selectedBranch === branch?.id,
                                          onClick: () => {
                                            if (selectedBranch !== branch?.id) {
                                              handleMakeDefault(branch?.id);
                                            }
                                          },
                                        },
                                      ],
                                    }}
                                    placement='bottomRight'
                                    trigger={['click']}
                                  >
                                    <Button
                                      className=''
                                      icon={<EllipsisOutlined rotate={90} />}
                                    />
                                  </Dropdown>
                                </>
                              )}
                            </Space>
                          </div>
                        </div>
                      );
                    },
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FIX: Conditionally render the modals to prevent unnecessary API calls */}
      {createBranchModal && (
        <MiniOnboardingModal
          ONBOARDING_NOT_COMPLETE={createBranchModal}
          closable={true}
          onClose={() => setCreateBranchModal(false)}
          onlyClinic={true}
          callBackFunction={handleBranchCreation}
          branchList={branchList} // Pass branch list for validation
        />
      )}

      {miniOnboarding && (
        <MiniOnboardingModal
          ONBOARDING_NOT_COMPLETE={miniOnboarding}
          onClose={() => setMiniOnboarding(false)}
        />
      )}

      <Modal
        open={Boolean(qrBranch)}
        title={
          qrBranch?.establishment_name
            ? `${qrBranch.establishment_name} QR Code`
            : 'Clinic QR Code'
        }
        footer={[
          <Button key='close' onClick={() => setQrBranch(null)}>
            Close
          </Button>,
          <Button
            key='open'
            type='primary'
            href={qrTargetUrl}
            target='_blank'
            rel='noreferrer'
          >
            Open page
          </Button>,
        ]}
        onCancel={() => setQrBranch(null)}
        centered
      >
        {qrBranch && (
          <div
            className='d-flex flex-column align-items-center text-center'
            data-testid='clinic-qr-modal'
          >
            <QRCode value={qrTargetUrl} size={220} includeMargin />
            <div className='th-14 th-fw-500 mt-3'>
              {qrBranch?.establishment_name}
            </div>
            <div className='th-12 text-muted mt-1'>
              Scan to open the clinic listing page for this office.
            </div>
          </div>
        )}
      </Modal>
    </React.Fragment>
  );
}

export default SelectOffice;
