import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Divider,
  Input,
  Space,
  Spin,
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
  LoadingOutlined,
  ReloadOutlined,
  SearchOutlined,
  WhatsAppOutlined,
} from '@ant-design/icons';
import {
  fetchRegistrationStatus,
  initiatePaymentForRegistration,
} from '../services/api';
import type { RegistrationPublic, RegistrationStatus } from '../types';
import { trackPurchaseOnce } from '../lib/pixel';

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
  const inFlightLookupRef = useRef<string | null>(null);
  const pollAttemptsRef = useRef(0);
  const emailPollAttemptsRef = useRef(0);

  const returnedFromRazorpay = Boolean(
    searchParams.get('razorpay_payment_id') || searchParams.get('razorpay_payment_link_id')
  );

  const handleLookup = useCallback(async (targetId: string, silent = false) => {
    const cleaned = targetId.trim().toUpperCase();
    if (!cleaned) return;
    if (inFlightLookupRef.current === cleaned) return;
    inFlightLookupRef.current = cleaned;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const data = await fetchRegistrationStatus(cleaned, true);
      if (data.registration_status === 'CONFIRMED' && !data.confirmation_email_sent) {
        if (silent) {
          emailPollAttemptsRef.current += 1;
        }
      } else {
        emailPollAttemptsRef.current = 0;
      }
      setRegistration(data);
      const bestRef = data.registration_id || data.checkout_reference;
      localStorage.setItem(LAST_REG_STORAGE_KEY, bestRef);
      if (data.registration_id) {
        setQueryId(data.registration_id);
      }
    } catch (err: any) {
      if (!silent) {
        setRegistration(null);
        setError(err?.response?.data?.detail || 'Registration ID not found.');
      }
    } finally {
      inFlightLookupRef.current = null;
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      pollAttemptsRef.current = 0;
      emailPollAttemptsRef.current = 0;
      handleLookup(initialId);
    }
  }, [initialId, handleLookup]);

  const hasFailedUpload = Boolean(
    registration?.submissions?.some((s) => s.upload_status === 'FAILED')
  );

  const isWaitingForEmail = Boolean(
    registration?.registration_status === 'CONFIRMED' &&
      !registration.confirmation_email_sent &&
      emailPollAttemptsRef.current < 6
  );

  const showProcessingLoader = Boolean(
    (loading && !registration) ||
      (registration?.registration_status === 'PAYMENT_VERIFIED_UPLOAD_PENDING' && !hasFailedUpload) ||
      (returnedFromRazorpay &&
        registration?.registration_status === 'PENDING_PAYMENT' &&
        pollAttemptsRef.current < 8) ||
      (registration?.registration_status === 'CONFIRMED' &&
        !registration.confirmation_email_sent &&
        emailPollAttemptsRef.current < 4)
  );

  useEffect(() => {
    if (!registration) return;
    const isProcessingUpload =
      registration.registration_status === 'PAYMENT_VERIFIED_UPLOAD_PENDING' && !hasFailedUpload;
    const isWaitingWebhook =
      returnedFromRazorpay &&
      registration.registration_status === 'PENDING_PAYMENT' &&
      pollAttemptsRef.current < 8;

    if (!isProcessingUpload && !isWaitingWebhook && !isWaitingForEmail) return;
    if (pollAttemptsRef.current >= 30) return;

    const ref = registration.registration_id || registration.checkout_reference;
    const delayMs = isWaitingForEmail ? 1500 : 2000;
    const timer = window.setTimeout(() => {
      pollAttemptsRef.current += 1;
      handleLookup(ref, true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [registration, hasFailedUpload, returnedFromRazorpay, isWaitingForEmail, handleLookup]);

  /**
   * Report the conversion to Meta once the backend has verified the payment.
   *
   * Coming back from Razorpay is not proof of payment: the participant can land here with the query
   * parameters set while the webhook is still in flight, and the status is still PENDING_PAYMENT.
   * The backend only moves a registration past PENDING_PAYMENT once it has verified the money, so
   * that transition - or a captured payment record - is the signal. trackPurchaseOnce keeps it to a
   * single event per registration however many times this page polls or is reopened.
   */
  useEffect(() => {
    if (!registration) return;
    const verified =
      registration.registration_status === 'PAYMENT_VERIFIED_UPLOAD_PENDING' ||
      registration.registration_status === 'CONFIRMED' ||
      registration.latest_payment?.payment_status === 'CAPTURED';
    if (!verified) return;

    const key = registration.registration_id || registration.checkout_reference;
    const paid = Number(registration.latest_payment?.amount);
    trackPurchaseOnce(key, Number.isFinite(paid) && paid > 0 ? paid : 99);
  }, [registration]);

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
          ) : isWaitingForEmail ? (
            <Tag color="processing" style={{ margin: 0 }}>Sending...</Tag>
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

          {returnedFromRazorpay &&
            !showProcessingLoader &&
            registration?.registration_status !== 'CONFIRMED' && (
              <Alert
                type="info"
                showIcon
                message="Returned from Razorpay"
                description="Final registration confirmation is granted only after backend verification of your payment and submission. Click Refresh below if your status is still updating."
                style={{ marginBottom: 16 }}
              />
            )}

          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 20 }} />}

          {showProcessingLoader ? (
            <div
              style={{
                padding: '36px 24px',
                borderRadius: 14,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                textAlign: 'center',
              }}
            >
              <Spin indicator={<LoadingOutlined style={{ fontSize: 32, color: '#4f46e5' }} spin />} />
              <div style={{ marginTop: 16, fontWeight: 700, fontSize: 16, color: '#0f172a' }}>
                Confirming your registration...
              </div>
              <Text type="secondary" style={{ fontSize: 13.5, display: 'block', marginTop: 6 }}>
                Please wait a few seconds while we verify your payment and complete your registration.
              </Text>
            </div>
          ) : (
            registration &&
            statusMeta && (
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

              {registration.registration_status === 'CONFIRMED' &&
                registration.whatsapp_group_url && (
                  <div
                    style={{
                      marginTop: 20,
                      padding: '20px 22px',
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)',
                      border: '1px solid #a7f3d0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 16,
                    }}
                  >
                    <div style={{ flex: '1 1 260px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontWeight: 700,
                          fontSize: 15.5,
                          color: '#065f46',
                          marginBottom: 4,
                        }}
                      >
                        <WhatsAppOutlined style={{ fontSize: 18, color: '#16a34a' }} />
                        <span>Join the Official Creative Hackathon WhatsApp Group</span>
                      </div>
                      <Text style={{ fontSize: 13.5, color: '#047857' }}>
                        Connect with the organisers and participants for official updates, timelines, and winner announcements.
                      </Text>
                    </div>

                    <a
                      href={registration.whatsapp_group_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        type="primary"
                        size="large"
                        shape="round"
                        icon={<WhatsAppOutlined />}
                        style={{
                          background: '#16a34a',
                          borderColor: '#16a34a',
                          fontWeight: 700,
                          boxShadow: '0 8px 18px rgba(22, 163, 74, 0.25)',
                        }}
                      >
                        Join WhatsApp Group
                      </Button>
                    </a>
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
          )
          )}
        </Card>
      </div>
    </div>
  );
}
