import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Col,
  Divider,
  Form,
  Input,
  Row,
  Select,
  Tag,
  Upload,
  message,
} from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import {
  CreditCardOutlined,
  InboxOutlined,
  LinkOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type {
  HackathonCategory,
  ParticipantRole,
  PublicConfig,
} from '../types';
import { fetchPublicConfig, submitRegistration } from '../services/api';

const LAST_REG_STORAGE_KEY = 'superbae_last_registration_id';

const DEFAULT_CATEGORIES: HackathonCategory[] = [
  'Content Creation',
  'UI/UX Design',
  'Creative Product Ads',
  'Product Video Shooting',
  'Graphic Design',
];

const DEFAULT_ROLES: ParticipantRole[] = [
  'Student',
  'Freelancer',
  'Working Professional',
  'Content Creator',
  'Designer',
  'Other',
];

const DEFAULT_ALLOWED_EXTS = ['.zip'];

interface RegistrationSectionProps {
  selectedCategory: HackathonCategory | null;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function RegistrationSection({ selectedCategory }: RegistrationSectionProps) {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [idempotencyKey] = useState<string>(() => generateIdempotencyKey());
  const [errorBanner, setErrorBanner] = useState<string>('');

  useEffect(() => {
    fetchPublicConfig()
      .then(setConfig)
      .catch(() => {
        // Fallback defaults keep the form usable even if config request fails momentarily
      });
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      form.setFieldsValue({ category: selectedCategory });
    }
  }, [selectedCategory, form]);

  const categories = config?.categories || DEFAULT_CATEGORIES;
  const roles = config?.roles || DEFAULT_ROLES;
  const maxUploadMb = config?.max_upload_size_mb || 25;
  const allowedExtensions = useMemo(
    () => config?.allowed_extensions || DEFAULT_ALLOWED_EXTS,
    [config]
  );

  const uploadProps: UploadProps = {
    multiple: true,
    maxCount: 5,
    accept: allowedExtensions.join(','),
    fileList,
    beforeUpload: (file) => {
      const lower = file.name.toLowerCase();
      const dotIdx = lower.lastIndexOf('.');
      const ext = dotIdx >= 0 ? lower.slice(dotIdx) : '';

      if (!ext || !allowedExtensions.includes(ext)) {
        const onlyZip =
          allowedExtensions.length === 1 && allowedExtensions[0] === '.zip';
        message.error(
          onlyZip
            ? `Unsupported file type "${ext || 'unknown'}". Only .zip files are allowed — please compress your work into a ZIP archive.`
            : `Unsupported file type "${ext || 'unknown'}". Allowed: ${allowedExtensions.join(', ')}`
        );
        return Upload.LIST_IGNORE;
      }

      if (file.size <= 0) {
        message.error('Uploaded file cannot be empty.');
        return Upload.LIST_IGNORE;
      }

      if (file.size > maxUploadMb * 1024 * 1024) {
        message.error(`File exceeds maximum size of ${maxUploadMb} MB.`);
        return Upload.LIST_IGNORE;
      }

      setFileList((prev) => {
        if (prev.length >= 5) {
          message.warning('You can upload up to 5 files per registration.');
          return prev;
        }
        const exists = prev.some((f) => f.name === file.name && f.size === file.size);
        return exists ? prev : [...prev, file];
      });
      return false;
    },
    onRemove: (file) => {
      setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
    },
  };

  const handleFormSubmit = async (values: {
    full_name: string;
    category: HackathonCategory;
    role: ParticipantRole;
    email: string;
    phone: string;
    portfolio_url?: string;
  }) => {
    if (submitting || redirecting) return;
    if (fileList.length === 0) {
      message.error('Please upload your creative submission file.');
      return;
    }

    const rawFiles = fileList
      .map((item) => item.originFileObj || (item as unknown as File))
      .filter((f): f is File => Boolean(f));

    if (rawFiles.length === 0) {
      message.error('Invalid file selected. Please select your file(s) again.');
      return;
    }

    setSubmitting(true);
    setErrorBanner('');

    try {
      const formData = new FormData();
      formData.append('full_name', values.full_name.trim());
      formData.append('category', values.category);
      formData.append('role', values.role);
      formData.append('email', values.email.trim());
      formData.append('phone', values.phone.trim());
      formData.append('portfolio_url', (values.portfolio_url || '').trim());
      formData.append('idempotency_key', idempotencyKey);
      rawFiles.forEach((rawFile) => {
        formData.append('files', rawFile);
      });

      const response = await submitRegistration(formData);
      const lookupRef =
        response.registration.registration_id || response.registration.checkout_reference;
      localStorage.setItem(LAST_REG_STORAGE_KEY, lookupRef);

      if (response.registration.registration_status === 'CONFIRMED') {
        navigate(`/status/${lookupRef}`);
        return;
      }

      const paymentUrl = response.payment?.payment_url;
      if (!paymentUrl) {
        setErrorBanner('Payment URL was not returned by the server. Please try again.');
        setSubmitting(false);
        return;
      }

      setRedirecting(true);
      window.location.assign(paymentUrl);
    } catch (err: any) {
      const respData = err?.response?.data;
      let errMsg = !err?.response
        ? import.meta.env.DEV
          ? 'Cannot connect to the backend server. Please make sure Django (manage.py runserver) is running on port 8000.'
          : 'Unable to reach the registration server right now. Please wait a few seconds and try again.'
        : 'Unable to submit registration. Please verify your details.';
      if (typeof respData?.detail === 'string') {
        errMsg = respData.detail;
      } else if (respData && typeof respData === 'object') {
        const firstKey = Object.keys(respData)[0];
        const firstVal = respData[firstKey];
        if (Array.isArray(firstVal)) {
          errMsg = `${firstKey}: ${firstVal[0]}`;
        } else if (typeof firstVal === 'string') {
          errMsg = firstVal;
        }
      }
      setErrorBanner(errMsg);
      message.error(errMsg);
      setSubmitting(false);
    }
  };

  return (
    <section id="register" className="sb-section" style={{ background: '#f8fafc' }}>
      <div className="sb-container">
        <div className="sb-section-heading">
          <span className="sb-section-eyebrow">Participant Registration</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px' }}>
            Submit Your Work &amp; Complete Registration
          </h2>
          <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            Complete the form below and upload your creative submission. You&apos;ll continue to
            SuperBae&apos;s official Razorpay payment page to finish registration.
          </p>
        </div>

        <div className="sb-reg-wrapper">
          <Row align="stretch">
            <Col xs={24} lg={10} className="sb-reg-poster-column">
              <div className="sb-reg-poster">
                <img
                  src="/images/A4%20size%20poster.png"
                  alt="SuperBae Creative Hackathon participation poster"
                />
              </div>
            </Col>
            <Col xs={24} lg={14}>
              <div className="sb-reg-form">
            {errorBanner && (
              <Alert
                type="error"
                showIcon
                message={errorBanner}
                closable
                onClose={() => setErrorBanner('')}
                style={{ marginBottom: 20 }}
              />
            )}

            <Form
              form={form}
              layout="vertical"
              onFinish={handleFormSubmit}
              requiredMark={false}
              size="large"
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="full_name"
                    label={
                      <span>
                        Full Name <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                    }
                    rules={[
                      { required: true, message: 'Please enter your full name' },
                      { min: 2, message: 'Name must be at least 2 characters' },
                    ]}
                  >
                    <Input prefix={<UserOutlined />} placeholder="e.g. Priya Sharma" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="email"
                    label={
                      <span>
                        Email Address <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                    }
                    rules={[
                      { required: true, message: 'Please enter your email address' },
                      { type: 'email', message: 'Enter a valid email address' },
                    ]}
                  >
                    <Input prefix={<MailOutlined />} placeholder="you@example.com" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="category"
                    label={
                      <span>
                        Hackathon Category <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                    }
                    rules={[{ required: true, message: 'Please select a hackathon category' }]}
                  >
                    <Select
                      placeholder="Select your category"
                      options={categories.map((c) => ({ label: c, value: c }))}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="role"
                    label={
                      <span>
                        Your Role <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                    }
                    rules={[{ required: true, message: 'Please select your role' }]}
                  >
                    <Select
                      placeholder="Select your role"
                      options={roles.map((r) => ({ label: r, value: r }))}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="phone"
                    label={
                      <span>
                        Phone Number <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                    }
                    rules={[
                      { required: true, message: 'Please enter your phone number' },
                      {
                        pattern: /^(\+?\d[\d\s\-()]{7,18})$/,
                        message: 'Enter a valid phone number (e.g. +91 9876543210)',
                      },
                    ]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="+91 9876543210" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="portfolio_url"
                    label={
                      <span>
                        Portfolio Link <Tag style={{ marginLeft: 6 }}>Optional</Tag>
                      </span>
                    }
                    rules={[
                      {
                        validator: async (_, val) => {
                          if (!val || !val.trim()) return;
                          const normalized = /^https?:\/\//i.test(val.trim())
                            ? val.trim()
                            : `https://${val.trim()}`;
                          try {
                            const url = new URL(normalized);
                            if (!url.hostname.includes('.')) {
                              throw new Error('Invalid domain');
                            }
                          } catch {
                            throw new Error(
                              'Enter a valid LinkedIn, GitHub, or portfolio URL'
                            );
                          }
                        },
                      },
                    ]}
                  >
                    <Input
                      prefix={<LinkOutlined />}
                      placeholder="LinkedIn, GitHub, Behance, or personal site"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label={
                  <span>
                    Creative Work Submission <span style={{ color: '#ef4444' }}>*</span>
                  </span>
                }
                required
              >
                <Upload.Dragger {...uploadProps} style={{ borderRadius: 14, background: '#f8fafc' }}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined style={{ color: '#6366f1' }} />
                  </p>
                  <p className="ant-upload-text" style={{ fontWeight: 600 }}>
                    Click or drag your ZIP file(s) here to stage for upload
                  </p>
                  <p className="ant-upload-hint" style={{ fontSize: 12.5 }}>
                    Only <strong>.ZIP</strong> files are allowed (up to 5 files, max {maxUploadMb} MB each).
                  </p>
                </Upload.Dragger>

                {fileList.length > 0 && (
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {fileList.map((f) => (
                      <div
                        key={f.uid}
                        style={{
                          padding: '8px 14px',
                          background: '#eef2ff',
                          border: '1px solid #c7d2fe',
                          borderRadius: 10,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: 13.5, color: '#312e81' }}>
                          Selected: {f.name} ({formatBytes(f.size || 0)})
                        </span>
                        <Tag color="geekblue" style={{ margin: 0 }}>
                          Ready to Upload
                        </Tag>
                      </div>
                    ))}
                  </div>
                )}
              </Form.Item>

              <Divider style={{ margin: '20px 0' }} />

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={submitting || redirecting}
                  icon={<CreditCardOutlined />}
                  style={{
                    height: 52,
                    padding: '0 32px',
                    borderRadius: 999,
                    fontWeight: 700,
                    fontSize: 15.5,
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    border: 'none',
                    boxShadow: '0 10px 24px rgba(99, 102, 241, 0.3)',
                  }}
                >
                  {redirecting
                    ? 'Redirecting to Razorpay...'
                    : submitting
                    ? 'Processing registration...'
                    : 'Pay ₹99 & Complete Registration'}
                </Button>
              </div>
            </Form>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </section>
  );
}
