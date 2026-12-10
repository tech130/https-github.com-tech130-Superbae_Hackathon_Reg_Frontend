import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import { ArrowLeftOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { adminLogin } from '../../services/api';

const { Title, Text } = Typography;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    setError('');
    try {
      await adminLogin(values.username, values.password);
      message.success('Signed in to SuperBae Admin Dashboard.');
      navigate('/admin', { replace: true });
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail || 'Login failed. Verify your administrator credentials.';
      setError(detail);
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
        <Link to="/" style={{ display: 'inline-block', marginBottom: 16 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} style={{ color: '#e2e8f0' }}>
            Back to Public Site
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
              SuperBae Admin Portal
            </Title>
            <Text type="secondary">
              Authorized administrators only
            </Text>
          </div>

          {error && (
            <Alert type="error" showIcon message={error} style={{ marginBottom: 18 }} />
          )}

          <Form layout="vertical" onFinish={handleLogin} size="large">
            <Form.Item
              name="username"
              label="Admin Username or Email"
              rules={[{ required: true, message: 'Enter your admin username or email' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="admin" autoComplete="username" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Enter your password' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                autoComplete="current-password"
              />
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
              Sign In to Dashboard
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Text type="secondary">
              Need an admin account? <Link to="/admin/signup">Create one</Link>
            </Text>
          </div>
        </Card>
      </div>
    </div>
  );
}
