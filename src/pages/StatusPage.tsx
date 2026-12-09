import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Divider,
  Input,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CreditCardOutlined,
  FileOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  fetchRegistrationStatus,
  initiatePaymentForRegistration,
} from '../services/api';
import type { RegistrationPublic, RegistrationStatus } from '../types';

const { Title, Text } = Typography;
const LAST_REG_STORAGE_KEY = 'superbae_last_registration_id';

const STATUS_MESSAGES: Record<
  RegistrationStatus,
  { type: 'info' | 'warning' | 'error' | 'success'; text: string }
> = {
  PENDING_PAYMENT: {
    type: 'info',
    text: 'Your payment is pending. Please complete your registration payment.',
  },
  PAYMENT_FAILED: {
    type: 'error',
    text: 'Your payment was not successful. You can retry.',
  },
  PAYMENT_VERIFIED_UPLOAD_PENDING: {
    type: 'warning',
    text: 'Your payment is verified. We are processing your submission.',
  },
  CONFIRMED: {
    type: 'success',
    text: 'Congratulations! Your SuperBae Creative Hackathon registration is confirmed.',
  },
};

export function StatusPage() {
  const { registrationId } = useParams<{ registrationId?: string }>();
  const [searchParams] = useSearchParams();

  const initialId =
    registrationId ||
    searchParams.get('razorpay_payment_link_reference_id') ||
    localStorage.getItem(LAST_REG_STORAGE_KEY) ||
    '';

  const [queryId, setQueryId] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [retryingPayment, setRetryingPayment] = useState(false);
  const [error, setError] = useState('');
  const [registration, setRegistration] = useState<RegistrationPublic | null>(null);

  const returnedFromRazorpay = Boolean(
    searchParams.get('razorpay_payment_id') || searchParams.get('razorpay_payment_link_id')
  );

  const handleLookup = useCallback(async (targetId: string) => {
    const cleaned = targetId.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchRegistrationStatus(cleaned);
      setRegistration(data);
      const bestRef = data.registration_id || data.checkout_reference;
      localStorage.setItem(LAST_REG_STORAGE_KEY, bestRef);
      if (data.registration_id) {
        setQueryId(data.registration_id);
      }
    } catch (err: any) {
      setRegistration(null);
      setError(err?.response?.data?.detail || 'Registration ID not found.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      handleLookup(initialId);
    }
  }, [initialId, handleLookup]);

  const handleRetryPayment = async () => {
    if (!registration) return;
    setRetryingPayment(true);
    const lookupRef = registration.registration_id || registration.checkout_reference;
    try {
      const resp = await initiatePaymentForRegistration(lookupRef);
      setRegistration(resp.registration);
      if (resp.already_paid) {
        message.success('Payment is already verified on the server.');
      } else if (resp.payment?.payment_url) {
        window.location.assign(resp.payment.payment_url);
      } else {
        message.error('Payment URL could not be retrieved from server.');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.detail || 'Unable to initiate payment.');
    } finally {
      setRetryingPayment(false);
    }
  };

  const renderStatusTag = (status: RegistrationStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0, fontWeight: 600 }}>
            CONFIRMED
          </Tag>
        );
      case 'PAYMENT_FAILED':
        return (
          <Tag icon={<CloseCircleOutlined />} color="error" style={{ margin: 0, fontWeight: 600 }}>
            PAYMENT FAILED
          </Tag>
        );
      case 'PAYMENT_VERIFIED_UPLOAD_PENDING':
        return (
          <Tag icon={<ClockCircleOutlined />} color="warning" style={{ margin: 0, fontWeight: 600 }}>
            PAYMENT VERIFIED — PROCESSING
          </Tag>
        );
      default:
        return (
          <Tag icon={<ClockCircleOutlined />} color="processing" style={{ margin: 0, fontWeight: 600 }}>
            PENDING PAYMENT
          </Tag>
        );
    }
  };

  const formatPaymentStatus = (status?: string) => {
    if (status === 'CAPTURED') return 'SUCCESS';
    if (status === 'FAILED') return 'FAILED';
    return 'PENDING';
  };

  const statusMeta = registration
    ? STATUS_MESSAGES[registration.registration_status]
    : null;

  const activeLookupRef = registration
    ? registration.registration_id || registration.checkout_reference
    : '';

  const detailRows = registration
    ? [
        {
          label: 'Registration ID',
          value: registration.registration_id ? (
            <Text strong style={{ fontFamily: 'monospace', fontSize: 15, color: '#4f46e5' }}>
              {registration.registration_id}
            </Text>
          ) : (
            <Text type="secondary">Assigned after successful payment</Text>
          ),
        },
        {
          label: 'Participant Name',
          value: <Text strong>{registration.full_name}</Text>,
        },
        {
          label: 'Email Address',
          value: <Text>{registration.email}</Text>,
        },
        {
          label: 'Selected Category',
          value: <Tag color="geekblue" style={{ margin: 0 }}>{registration.category}</Tag>,
        },
        {
          label: 'Role',
          value: <Text>{registration.role}</Text>,
        },
        {
          label: 'Payment Amount',
          value: <Text strong>₹{registration.latest_payment?.amount || '99.00'}</Text>,
        },
        {
          label: 'Payment Status',
          value: (
            <Tag
              style={{ margin: 0, fontWeight: 600 }}
              color={
                registration.latest_payment?.payment_status === 'CAPTURED'
                  ? 'success'
                  : registration.latest_payment?.payment_status === 'FAILED'
                  ? 'error'
                  : 'processing'
              }
            >
              {formatPaymentStatus(registration.latest_payment?.payment_status)}
            </Tag>
          ),
        },
        {
          label: 'Registration Status',
          value: renderStatusTag(registration.registration_status),
        },
        {
          label: 'Payment Reference ID',
          value: (
            <Text code>
              {registration.latest_payment?.payment_reference_id || registration.checkout_reference}
            </Text>
          ),
        },
        ...(registration.latest_payment?.razorpay_payment_id
          ? [
              {
                label: 'Razorpay Payment ID',
                value: <Text code>{registration.latest_payment.razorpay_payment_id}</Text>,
              },
            ]
          : []),
        {
          label: 'Confirmation Email',
          value: registration.confirmation_email_sent ? (
            <Tag color="success" style={{ margin: 0 }}>Sent</Tag>
          ) : (
            <Text type="secondary">Not sent yet</Text>
          ),
        },
      ]
    : [];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '40px 16px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <Link to="/">
          <Button icon={<ArrowLeftOutlined />} style={{ marginBottom: 18 }}>
            Back to Registration
          </Button>
        </Link>

        <Card
          style={{
            borderRadius: 20,
            boxShadow: '0 16px 40px rgba(15,23,42,0.06)',
            border: '1px solid #e2e8f0',
          }}
          styles={{ body: { padding: '28px 28px 32px' } }}
        >
          <Title level={3} style={{ marginTop: 0, marginBottom: 6 }}>
            Registration &amp; Payment Verification Status
          </Title>
          <Text type="secondary">
            Enter your SuperBae Registration ID (for example, <code>SBH20260001</code>) to check
            backend-verified payment and confirmation status.
          </Text>

          <Space.Compact style={{ width: '100%', marginTop: 18, marginBottom: 22 }}>
            <Input
              size="large"
              placeholder="Enter Registration ID (e.g. SBH20260001)"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              onPressEnter={() => handleLookup(queryId)}
            />
            <Button
              type="primary"
              size="large"
              icon={<SearchOutlined />}
              loading={loading}
              onClick={() => handleLookup(queryId)}
            >
              Check Status
            </Button>
          </Space.Compact>

          {returnedFromRazorpay && registration?.registration_status !== 'CONFIRMED' && (
            <Alert
              type="info"
              showIcon
              message="Returned from Razorpay"
              description="Final registration confirmation is granted only after backend verification of your payment and submission upload. Click Refresh below if your status is still updating."
              style={{ marginBottom: 16 }}
            />
          )}

          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 20 }} />}

          {registration && statusMeta && (
            <div>
              <Alert
                type={statusMeta.type}
                showIcon
                message={statusMeta.text}
                style={{ marginBottom: 20, borderRadius: 12 }}
              />

              {/* Header Row */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <Space size={10} wrap>
                  <Text strong style={{ fontSize: 18, fontFamily: 'monospace' }}>
                    {registration.registration_id || 'Pending Payment'}
                  </Text>
                  {renderStatusTag(registration.registration_status)}
                </Space>

                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => handleLookup(activeLookupRef)}
                  loading={loading}
                >
                  Refresh
                </Button>
              </div>

              {/* Clean List Rows */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  overflow: 'hidden',
                  background: '#ffffff',
                }}
              >
                {detailRows.map((row, idx) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                      padding: '13px 18px',
                      background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                      borderBottom:
                        idx < detailRows.length - 1 ? '1px solid #f1f5f9' : 'none',
                    }}
                  >
                    <Text type="secondary" style={{ fontSize: 13.5, fontWeight: 500 }}>
                      {row.label}
                    </Text>
                    <div style={{ textAlign: 'right', wordBreak: 'break-word' }}>
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submitted Files List */}
              {registration.submissions.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <Text
                    type="secondary"
                    style={{
                      display: 'block',
                      fontSize: 12.5,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      marginBottom: 8,
                    }}
                  >
                    Submitted Creative Work
                  </Text>
                  <div
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      overflow: 'hidden',
                    }}
                  >
                    {registration.submissions.map((sub, idx) => (
                      <div
                        key={sub.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 10,
                          padding: '12px 16px',
                          background: '#ffffff',
                          borderBottom:
                            idx < registration.submissions.length - 1
                              ? '1px solid #f1f5f9'
                              : 'none',
                        }}
                      >
                        <Space>
                          <FileOutlined style={{ color: '#6366f1' }} />
                          <Text strong style={{ fontSize: 13.5 }}>
                            {sub.original_file_name}
                          </Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            ({(sub.file_size / 1024).toFixed(1)} KB)
                          </Text>
                        </Space>
                        <Tag
                          style={{ margin: 0 }}
                          color={
                            sub.upload_status === 'UPLOADED'
                              ? 'success'
                              : sub.upload_status === 'FAILED'
                              ? 'error'
                              : 'blue'
                          }
                        >
                          {sub.upload_status}
                        </Tag>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(registration.registration_status === 'PENDING_PAYMENT' ||
                registration.registration_status === 'PAYMENT_FAILED') && (
                <>
                  <Divider style={{ margin: '22px 0 18px' }} />
                  <Button
                    type="primary"
                    size="large"
                    icon={<CreditCardOutlined />}
                    loading={retryingPayment}
                    onClick={handleRetryPayment}
                    style={{
                      background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                      border: 'none',
                      fontWeight: 600,
                      borderRadius: 10,
                    }}
                  >
                    Pay ₹99 &amp; Complete Registration
                  </Button>
                </>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
