import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  KeyOutlined,
  LockOutlined,
  MailOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { adminSignup, fetchAdminSignupEnabled } from '../../services/api';

const { Title, Text } = Typography;

interface SignupForm {
  username: string;
  email?: string;
  password: string;
  confirm_password: string;
  signup_code: string;
}

/**
 * Creates a new administrator with full access to the dashboard.
 *
 * The page has to be reachable without signing in - the first administrator has nobody to sign in
 * as - so the signup code is what keeps it from handing every participant's name, email, phone and
 * payment details to whoever finds the URL. The backend holds that code; it is never shipped here.
 */
export function AdminSignupPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<SignupForm>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminSignupEnabled()
      .then((value) => !cancelled && setEnabled(value))
      // A backend that cannot be reached is not the same as signup being closed, so let the person
      // try: the submit will give them the real error.
      .catch(() => !cancelled && setEnabled(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignup = async (values: SignupForm) => {
    setLoading(true);
    setError('');
    try {
      const user = await adminSignup({
        username: values.username.trim(),
        email: values.email?.trim() || undefined,
        password: values.password,
        confirm_password: values.confirm_password,
        signup_code: values.signup_code.trim(),
      });
      message.success(`Administrator "${user.username}" created.`);
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      const data = (err as { response?: { data?: Record<string, string[] | string> } })?.response
        ?.data;
      if (data && typeof data === 'object') {
        // Show each complaint against the field it belongs to, so the form highlights it rather
        // than dropping everything into one banner.
        const fieldErrors = Object.entries(data)
          .filter(([name]) => name !== 'detail')
          .map(([name, messages]) => ({
            name,
            errors: Array.isArray(messages) ? messages.map(String) : [String(messages)],
          }));
        const formFields: (keyof SignupForm)[] = [
          'username',
          'email',
          'password',
          'confirm_password',
          'signup_code',
        ];
        const known = fieldErrors.filter((f): f is { name: keyof SignupForm; errors: string[] } =>
          (formFields as string[]).includes(f.name)
        );
        if (known.length) {
          form.setFields(known);
        }
        const leftover = fieldErrors.filter(({ name }) => !known.some((k) => k.name === name));
        setError(
          leftover.flatMap((f) => f.errors).join(' ') ||
            (typeof data.detail === 'string' ? data.detail : '') ||
            (known.length ? '' : 'Could not create the administrator.')
        );
      } else {
        setError('Could not create the administrator. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.22), transparent 45%), #090913',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ width: '100%', maxWidth: 420 }}>
        <Link to="/admin/login" style={{ display: 'inline-block', marginBottom: 16 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} style={{ color: '#e2e8f0' }}>
            Back to Sign In
          </Button>
        </Link>

        <Card
          style={{
            borderRadius: 20,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              className="sb-brand-mark"
              style={{ margin: '0 auto 12px', width: 48, height: 48, fontSize: 20 }}
            >
              SB
            </div>
            <Title level={3} style={{ margin: '0 0 4px' }}>
              Create an Admin Account
            </Title>
            <Text type="secondary">Full access to the SuperBae Admin Dashboard</Text>
          </div>

          {enabled === false && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 18 }}
              message="Admin signup is switched off"
              description="Set ADMIN_SIGNUP_CODE in the backend environment to allow new administrators to be created."
            />
          )}

          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 18 }} />}

          <Form form={form} layout="vertical" onFinish={handleSignup} size="large">
            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: 'Choose a username' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="admin" autoComplete="username" />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email (optional)"
              rules={[{ type: 'email', message: 'Enter a valid email address' }]}
            >
              <Input prefix={<MailOutlined />} placeholder="you@superbae.co" autoComplete="email" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[
                { required: true, message: 'Choose a password' },
                { min: 8, message: 'Use at least 8 characters' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              name="confirm_password"
              label="Confirm Password"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Repeat your password' },
                // Caught here as well as on the server, so a typo is pointed out before the
                // request is ever sent.
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords do not match'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Repeat password"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              name="signup_code"
              label="Signup Code"
              extra="Ask whoever runs the backend for this."
              rules={[{ required: true, message: 'Enter the signup code' }]}
            >
              <Input prefix={<KeyOutlined />} placeholder="Signup code" autoComplete="off" />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{
                height: 46,
                borderRadius: 10,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                border: 'none',
                marginTop: 8,
              }}
            >
              Create Admin Account
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Text type="secondary">
              Already have an account? <Link to="/admin/login">Sign in</Link>
            </Text>
          </div>
        </Card>
      </div>
    </div>
  );
}
