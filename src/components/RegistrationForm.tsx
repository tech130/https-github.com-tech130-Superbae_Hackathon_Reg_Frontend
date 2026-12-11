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

/** Shown as a fixed prefix on the phone field and prepended again on submit. */
const PHONE_COUNTRY_CODE = '+91';

const DEFAULT_ALLOWED_EXTS = ['.zip', '.pdf', '.doc', '.docx'];

/**
 * Work is no longer attached to the registration form. Once the payment clears, the confirmation
 * email carries a link to the shared Drive folder and the participant uploads there. Set this to
 * true to bring the in-form uploader back (the backend's REQUIRE_SUBMISSION_FILE must match).
 */
const COLLECT_FILE_IN_FORM = false;

interface RegistrationFormProps {
  selectedCategory: HackathonCategory | null;
  /** Wrapper class, so the modal can set its own padding without copying the form. */
  className?: string;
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

/**
 * The registration form itself, without any page chrome.
 *
 * It lives apart from RegistrationSection because the same form is shown in two places - in
 * the page and inside the pop-up modal - and a second copy would drift: a field added here
 * would quietly be missing there.
 */
export function RegistrationForm({
  selectedCategory,
  className = 'sb-reg-form',
}: RegistrationFormProps) {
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
  // Matches the backend default. Only used before /config/ answers; a smaller number here
  // would reject a file the server would have accepted.
  const maxUploadMb = config?.max_upload_size_mb || 50;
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
        message.error(
          `Unsupported file type "${ext || 'unknown'}". Allowed: ${allowedExtensions.join(', ')}`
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
    if (COLLECT_FILE_IN_FORM && fileList.length === 0) {
      message.error('Please upload your creative submission file.');
      return;
    }

    const rawFiles = fileList
      .map((item) => item.originFileObj || (item as unknown as File))
      .filter((f): f is File => Boolean(f));

    if (COLLECT_FILE_IN_FORM && rawFiles.length === 0) {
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
      // The field holds ten digits; the country code is shown beside it rather than typed,
      // so it is put back here - the backend stores and dials the full number.
      formData.append('phone', `${PHONE_COUNTRY_CODE}${values.phone.trim()}`);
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
    <div className={className}>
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
                // Indian mobile numbers are ten digits and never start below 6, so this catches a
                // landline or a half-typed number before the form is submitted.
                pattern: /^[6-9]\d{9}$/,
                message: 'Enter the 10-digit mobile number, without +91',
              },
            ]}
            normalize={(value?: string) => {
              // Anything that is not a digit is dropped as it is typed, so a pasted
              // "+91 98765 43210", "(98765) 43210" or "09876543210" still lands as ten clean
              // digits. The country code and trunk zero are only stripped once there are more
              // than ten digits - before that, a number genuinely starting "91" is still being
              // typed and must not be mangled.
              let digits = (value || '').replace(/\D/g, '');
              if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
              if (digits.length > 10 && digits.startsWith('0')) digits = digits.slice(1);
              return digits.slice(0, 10);
            }}
          >
            <Input
              prefix={<PhoneOutlined />}
              addonBefore={PHONE_COUNTRY_CODE}
              placeholder="9876543210"
              inputMode="numeric"
              autoComplete="tel-national"
              // Deliberately no maxLength: the browser would block the 11th character, and the
              // normaliser above would then never see a pasted "+91 98765 43210" in full, leaving
              // the country code stuck at the front. It caps the value at ten digits instead.
            />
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

      {!COLLECT_FILE_IN_FORM && (
        <div
          style={{
            background: '#eef2ff',
            border: '1px solid #c7d2fe',
            borderRadius: 14,
            padding: '16px 18px',
            marginBottom: 8,
          }}
        >
          <div style={{ fontWeight: 700, color: '#312e81', fontSize: 14.5, marginBottom: 6 }}>
            No file needed right now
          </div>
          <div style={{ color: '#4338ca', fontSize: 13.5, lineHeight: 1.65 }}>
            Complete your ₹99 registration first. As soon as the payment is verified we email
            you your own secure upload link — submit your work there, named with your
            Registration ID. Only our team can see what you submit.
          </div>
        </div>
      )}

      {COLLECT_FILE_IN_FORM && (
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
            Click or drag your file(s) here to stage for upload
          </p>
          <p className="ant-upload-hint" style={{ fontSize: 12.5 }}>
            <strong>{allowedExtensions.map((e) => e.replace('.', '').toUpperCase()).join(', ')}</strong>{' '}
            files (up to 5 files, max {maxUploadMb} MB each).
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
      )}

      <Divider style={{ margin: '20px 0' }} />

      <div className="sb-submit-row">
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          loading={submitting || redirecting}
          icon={<CreditCardOutlined />}
          className="sb-submit-button"
          style={{
            height: 52,
            borderRadius: 999,
            fontWeight: 700,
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
  );
}
