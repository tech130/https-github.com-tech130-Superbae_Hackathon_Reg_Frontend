import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Drawer,
  Input,
  Layout,
  Menu,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CloudSyncOutlined,
  DashboardOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileExcelOutlined,
  FolderOpenOutlined,
  LogoutOutlined,
  MailOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel';
import {
  adminLogout,
  clearAdminToken,
  exportAdminRegistrations,
  fetchAdminDashboardStats,
  fetchAdminMe,
  fetchAdminRegistrationDetail,
  fetchAdminRegistrations,
  getAdminToken,
  resendAdminConfirmationEmail,
  retryAdminDriveUpload,
} from '../../services/api';
import type {
  AdminDashboardStats,
  AdminRegistration,
  AdminUser,
  HackathonCategory,
} from '../../types';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const CATEGORIES: HackathonCategory[] = [
  'Content Creation',
  'UI/UX Design',
  'Creative Product Ads',
  'Product Video Shooting',
  'Graphic Design',
];

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeNav, setActiveNav] = useState<'overview' | 'registrations' | 'analytics'>('overview');

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingTable, setLoadingTable] = useState(false);

  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<string>('');
  const [regStatusFilter, setRegStatusFilter] = useState<string>('');

  const [selectedReg, setSelectedReg] = useState<AdminRegistration | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }

    fetchAdminMe()
      .then((user) => {
        setAdminUser(user);
        setAuthChecking(false);
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const loadDashboardData = useCallback(async () => {
    if (authChecking) return;
    setLoadingTable(true);
    try {
      const [statsResp, listResp] = await Promise.all([
        fetchAdminDashboardStats(),
        fetchAdminRegistrations({
          page,
          search: searchText || undefined,
          category: categoryFilter || undefined,
          payment_status: paymentFilter || undefined,
          registration_status: regStatusFilter || undefined,
        }),
      ]);
      setStats(statsResp);
      setRegistrations(listResp.results);
      setTotalCount(listResp.count);
    } catch (err: any) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        clearAdminToken();
        navigate('/admin/login', { replace: true });
        return;
      }
      message.error('Failed to load dashboard data.');
    } finally {
      setLoadingTable(false);
    }
  }, [authChecking, page, searchText, categoryFilter, paymentFilter, regStatusFilter, navigate]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const handleOpenDetails = async (record: AdminRegistration) => {
    setSelectedReg(record);
    setDrawerOpen(true);
    try {
      const fresh = await fetchAdminRegistrationDetail(
        record.registration_id || record.checkout_reference
      );
      setSelectedReg(fresh);
    } catch {
      // Keep existing record if refresh fails
    }
  };

  const handleRetryDrive = async (registrationId: string) => {
    setActionLoading(true);
    try {
      const resp = await retryAdminDriveUpload(registrationId);
      setSelectedReg(resp.registration);
      if (resp.workflow.confirmed) {
        message.success('Drive upload succeeded and registration is now CONFIRMED!');
      } else {
        message.warning(resp.workflow.error || 'Drive upload still pending.');
      }
      loadDashboardData();
    } catch (err: any) {
      const detail =
        err?.response?.data?.workflow?.error ||
        err?.response?.data?.detail ||
        'Drive upload retry failed.';
      message.error(detail);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResendEmail = async (registrationId: string) => {
    setActionLoading(true);
    try {
      const resp = await resendAdminConfirmationEmail(registrationId, true);
      setSelectedReg(resp.registration);
      if (resp.email_sent) {
        message.success('Confirmation email sent successfully.');
      } else {
        message.error(resp.error || 'Email sending failed.');
      }
      loadDashboardData();
    } catch (err: any) {
      message.error(err?.response?.data?.detail || 'Could not send email.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async (fileType: 'csv' | 'xlsx') => {
    setExporting(true);
    try {
      const blob = await exportAdminRegistrations(fileType, {
        search: searchText || undefined,
        category: categoryFilter || undefined,
        payment_status: paymentFilter || undefined,
        registration_status: regStatusFilter || undefined,
      });
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `superbae_registrations_${dateStr}.${fileType}`);
      message.success(`Exported ${fileType.toUpperCase()} file.`);
    } catch {
      message.error('Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const renderRegStatusTag = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <Tag color="success" icon={<CheckCircleOutlined />}>CONFIRMED</Tag>;
      case 'PAYMENT_FAILED':
        return <Tag color="error" icon={<CloseCircleOutlined />}>PAYMENT FAILED</Tag>;
      case 'PAYMENT_VERIFIED_UPLOAD_PENDING':
        return <Tag color="warning" icon={<CloudSyncOutlined />}>DRIVE PENDING</Tag>;
      default:
        return <Tag color="processing" icon={<ClockCircleOutlined />}>PENDING PAYMENT</Tag>;
    }
  };

  const renderPaymentTag = (status: string) => {
    if (status === 'CAPTURED') return <Tag color="green">SUCCESSFUL</Tag>;
    if (status === 'FAILED') return <Tag color="red">FAILED</Tag>;
    return <Tag color="blue">PENDING</Tag>;
  };

  const columns: ColumnsType<AdminRegistration> = [
    {
      title: 'Registration ID',
      dataIndex: 'registration_id',
      key: 'registration_id',
      render: (id: string | null, r) =>
        id ? (
          <Text strong style={{ color: '#4f46e5', fontFamily: 'monospace' }}>{id}</Text>
        ) : (
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>Pending Payment</Text>
            <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>
              {r.checkout_reference}
            </div>
          </div>
        ),
    },
    {
      title: 'Participant',
      key: 'participant',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.full_name}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.email}</div>
        </div>
      ),
    },
    {
      title: 'Category & Role',
      key: 'category',
      render: (_, r) => (
        <div>
          <Tag color="geekblue" style={{ marginBottom: 4 }}>{r.category}</Tag>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.role}</div>
        </div>
      ),
    },
    {
      title: 'Payment',
      key: 'payment',
      render: (_, r) => (
        <div>
          {renderPaymentTag(r.latest_payment_status)}
          {r.payment_reference_id && (
            <div style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace', marginTop: 4 }}>
              Ref: {r.payment_reference_id}
            </div>
          )}
          {r.razorpay_payment_id && (
            <div style={{ fontSize: 11, color: '#64748b', fontFamily: 'monospace', marginTop: 2 }}>
              Pay ID: {r.razorpay_payment_id}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Registration Status',
      dataIndex: 'registration_status',
      key: 'registration_status',
      render: renderRegStatusTag,
    },
    {
      title: 'Google Drive',
      key: 'drive',
      render: (_, r) =>
        r.google_drive_folder_url ? (
          <Button
            size="small"
            icon={<FolderOpenOutlined />}
            href={r.google_drive_folder_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Folder
          </Button>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>Not uploaded</Text>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, r) => (
        <Button
          type="primary"
          ghost
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleOpenDetails(r)}
        >
          Details
        </Button>
      ),
    },
  ];

  if (authChecking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text>Verifying administrator session...</Text>
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        width={240}
        style={{ background: '#090913' }}
      >
        <div style={{ padding: '20px 20px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="sb-brand-mark" style={{ width: 36, height: 36, fontSize: 15 }}>SB</div>
          <div>
            <div style={{ color: '#ffffff', fontWeight: 800, fontSize: 15 }}>SuperBae Admin</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>Hackathon Console</div>
          </div>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeNav]}
          style={{ background: '#090913', borderRight: 0 }}
          onClick={(e) => {
            const key = e.key as 'overview' | 'registrations' | 'analytics';
            setActiveNav(key);
            if (key === 'registrations') {
              setRegStatusFilter('');
            }
          }}
          items={[
            { key: 'overview', icon: <DashboardOutlined />, label: 'Overview' },
            { key: 'registrations', icon: <TeamOutlined />, label: 'All Registrations' },
            { key: 'analytics', icon: <BarChartOutlined />, label: 'Activity Logs & Analytics' },
          ]}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            SuperBae Creative Hackathon — Admin Dashboard
          </Title>

          <Space>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Signed in as <strong>{adminUser?.username}</strong>
            </Text>
            <Button icon={<LogoutOutlined />} onClick={handleLogout}>
              Logout
            </Button>
          </Space>
        </Header>

        <Content style={{ padding: 24, background: '#f8fafc' }}>
          {activeNav === 'analytics' ? (
            <AdminAnalyticsPanel
              onUnauthorized={() => {
                clearAdminToken();
                navigate('/admin/login', { replace: true });
              }}
            />
          ) : (
            <>
              {/* Stats Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={6} xl={4}>
              <Card bordered={false} style={{ borderRadius: 14 }}>
                <Statistic
                  title="Total Registrations"
                  value={stats?.total_registrations ?? 0}
                  prefix={<TeamOutlined style={{ color: '#6366f1' }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6} xl={5}>
              <Card bordered={false} style={{ borderRadius: 14 }}>
                <Statistic
                  title="Confirmed Registrations"
                  value={stats?.confirmed_registrations ?? 0}
                  valueStyle={{ color: '#059669' }}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6} xl={5}>
              <Card bordered={false} style={{ borderRadius: 14 }}>
                <Statistic
                  title="Pending Payments"
                  value={stats?.pending_payments ?? 0}
                  valueStyle={{ color: '#2563eb' }}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6} xl={5}>
              <Card bordered={false} style={{ borderRadius: 14 }}>
                <Statistic
                  title="Failed Payments"
                  value={stats?.failed_payments ?? 0}
                  valueStyle={{ color: '#dc2626' }}
                  prefix={<CloseCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={24} lg={12} xl={5}>
              <Card bordered={false} style={{ borderRadius: 14 }}>
                <Statistic
                  title="Total Successful Collections"
                  value={stats?.total_successful_collections ?? 0}
                  prefix="₹"
                  precision={2}
                  valueStyle={{ color: '#4f46e5', fontWeight: 700 }}
                />
              </Card>
            </Col>
          </Row>

          {stats && stats.upload_pending_registrations > 0 && (
            <Alert
              type="warning"
              showIcon
              message={`${stats.upload_pending_registrations} registration(s) have verified payments awaiting Google Drive upload completion.`}
              action={
                <Button
                  size="small"
                  onClick={() => {
                    setActiveNav('registrations');
                    setRegStatusFilter('PAYMENT_VERIFIED_UPLOAD_PENDING');
                  }}
                >
                  View Queue
                </Button>
              }
              style={{ marginBottom: 20 }}
            />
          )}

          {activeNav === 'overview' && stats && stats.category_breakdown.length > 0 && (
            <Card
              title="Registrations by Category"
              bordered={false}
              style={{ borderRadius: 16, marginBottom: 24 }}
            >
              <Row gutter={[16, 12]}>
                {stats.category_breakdown.map((item) => {
                  const pct = stats.total_registrations
                    ? Math.round((item.count / stats.total_registrations) * 100)
                    : 0;
                  return (
                    <Col xs={24} md={12} lg={8} key={item.category}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text strong>{item.category}</Text>
                        <Text type="secondary">{item.count} ({pct}%)</Text>
                      </div>
                      <Progress percent={pct} showInfo={false} strokeColor="#6366f1" />
                    </Col>
                  );
                })}
              </Row>
            </Card>
          )}

          {/* Filters & Export Toolbar */}
          <Card
            bordered={false}
            style={{ borderRadius: 16 }}
            title={
              <Space size={10}>
                <span>Participant Registrations</span>
                <Tag color="green" style={{ margin: 0, fontWeight: 600 }}>
                  Successful Payments Only
                </Tag>
              </Space>
            }
            extra={
              <Space wrap>
                <Button icon={<ReloadOutlined />} onClick={loadDashboardData}>
                  Refresh
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  loading={exporting}
                  onClick={() => handleExport('csv')}
                >
                  Export CSV
                </Button>
                <Button
                  type="primary"
                  icon={<FileExcelOutlined />}
                  loading={exporting}
                  onClick={() => handleExport('xlsx')}
                >
                  Export Excel
                </Button>
              </Space>
            }
          >
            <Row gutter={[12, 12]} style={{ marginBottom: 18 }}>
              <Col xs={24} md={8}>
                <Input
                  allowClear
                  prefix={<SearchOutlined />}
                  placeholder="Search name, email, or registration ID..."
                  value={searchText}
                  onChange={(e) => {
                    setPage(1);
                    setSearchText(e.target.value);
                  }}
                />
              </Col>
              <Col xs={24} sm={8} md={5}>
                <Select
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="Filter Category"
                  value={categoryFilter || undefined}
                  onChange={(val) => {
                    setPage(1);
                    setCategoryFilter(val || '');
                  }}
                  options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                />
              </Col>
              <Col xs={24} sm={8} md={5}>
                <Select
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="Payment Status"
                  value={paymentFilter || undefined}
                  onChange={(val) => {
                    setPage(1);
                    setPaymentFilter(val || '');
                  }}
                  options={[
                    { label: 'Successful (Captured)', value: 'CAPTURED' },
                    { label: 'Pending', value: 'PENDING' },
                    { label: 'Failed', value: 'FAILED' },
                  ]}
                />
              </Col>
              <Col xs={24} sm={8} md={6}>
                <Select
                  allowClear
                  style={{ width: '100%' }}
                  placeholder="Registration Status"
                  value={regStatusFilter || undefined}
                  onChange={(val) => {
                    setPage(1);
                    setRegStatusFilter(val || '');
                  }}
                  options={[
                    { label: 'Confirmed', value: 'CONFIRMED' },
                    { label: 'Pending Payment', value: 'PENDING_PAYMENT' },
                    { label: 'Payment Failed', value: 'PAYMENT_FAILED' },
                    { label: 'Drive Upload Pending', value: 'PAYMENT_VERIFIED_UPLOAD_PENDING' },
                  ]}
                />
              </Col>
            </Row>

            <Table
              rowKey={(r) => r.registration_id || r.checkout_reference}
              columns={columns}
              dataSource={registrations}
              loading={loadingTable}
              scroll={{ x: 900 }}
              pagination={{
                current: page,
                pageSize: 15,
                total: totalCount,
                onChange: (nextPage) => setPage(nextPage),
                showTotal: (total) => `${total} registration(s)`,
              }}
            />
          </Card>
            </>
          )}
        </Content>
      </Layout>

      {/* Participant Detail Drawer */}
      <Drawer
        title={
          selectedReg
            ? `${selectedReg.registration_id || selectedReg.checkout_reference} — ${selectedReg.full_name}`
            : 'Details'
        }
        width={640}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {selectedReg && (
          <div>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Registration ID">
                {selectedReg.registration_id ? (
                  <Text strong style={{ color: '#4f46e5' }}>{selectedReg.registration_id}</Text>
                ) : (
                  <Text type="secondary">Assigned after payment ({selectedReg.checkout_reference})</Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Registration Status">
                {renderRegStatusTag(selectedReg.registration_status)}
              </Descriptions.Item>
              <Descriptions.Item label="Full Name">{selectedReg.full_name}</Descriptions.Item>
              <Descriptions.Item label="Category">{selectedReg.category}</Descriptions.Item>
              <Descriptions.Item label="Role">{selectedReg.role}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedReg.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{selectedReg.phone}</Descriptions.Item>
              <Descriptions.Item label="Portfolio URL">
                {selectedReg.portfolio_url ? (
                  <a href={selectedReg.portfolio_url} target="_blank" rel="noopener noreferrer">
                    {selectedReg.portfolio_url}
                  </a>
                ) : (
                  <Text type="secondary">Not provided</Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Google Drive Folder">
                {selectedReg.google_drive_folder_url ? (
                  <a href={selectedReg.google_drive_folder_url} target="_blank" rel="noopener noreferrer">
                    Open Participant Drive Folder ({selectedReg.google_drive_folder_id})
                  </a>
                ) : (
                  <Text type="secondary">Pending payment / upload</Text>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Confirmation Email">
                {selectedReg.confirmation_email_sent ? (
                  <Tag color="success">Sent</Tag>
                ) : (
                  <Space>
                    <Tag color="default">Not Sent</Tag>
                    {selectedReg.last_email_error && (
                      <Text type="danger" style={{ fontSize: 12 }}>
                        {selectedReg.last_email_error}
                      </Text>
                    )}
                  </Space>
                )}
              </Descriptions.Item>
            </Descriptions>

            <Divider>Uploaded Submissions</Divider>
            {selectedReg.submissions.map((sub) => (
              <Card key={sub.id} size="small" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{sub.original_file_name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {sub.file_type} &bull; {(sub.file_size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <Space>
                    <Tag color={sub.upload_status === 'UPLOADED' ? 'success' : sub.upload_status === 'FAILED' ? 'error' : 'blue'}>
                      {sub.upload_status}
                    </Tag>
                    {sub.google_drive_file_url && (
                      <Button size="small" href={sub.google_drive_file_url} target="_blank">
                        View on Drive
                      </Button>
                    )}
                    {/* Always available: the file is on our server whether or not Drive took
                        it, so a failed Drive upload must not leave the entry unreachable. */}
                    {sub.download_url && (
                      <Button size="small" type="primary" href={sub.download_url} target="_blank">
                        Download
                      </Button>
                    )}
                  </Space>
                </div>
                {sub.last_error && (
                  <Alert type="error" message={sub.last_error} style={{ marginTop: 8 }} />
                )}
              </Card>
            ))}

            <Divider>Payment Transactions</Divider>
            {selectedReg.payments.length === 0 ? (
              <Text type="secondary">No payment transactions recorded yet.</Text>
            ) : (
              selectedReg.payments.map((txn) => (
                <Card key={txn.id} size="small" style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <Text strong>₹{txn.amount} {txn.currency}</Text>
                    {renderPaymentTag(txn.payment_status)}
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    <div>Reference ID: <code>{txn.payment_reference_id || 'N/A'}</code></div>
                    <div>Payment Link ID: <code>{txn.razorpay_payment_link_id || 'N/A'}</code></div>
                    <div>Order ID: <code>{txn.razorpay_order_id || 'N/A'}</code></div>
                    <div>Payment ID: <code>{txn.razorpay_payment_id || 'N/A'}</code></div>
                    {txn.failure_reason && (
                      <div style={{ color: '#dc2626', marginTop: 4 }}>
                        Reason: {txn.failure_reason}
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}

            <Divider />
            <Space wrap>
              {selectedReg.latest_payment_status === 'CAPTURED' &&
                selectedReg.registration_status !== 'CONFIRMED' && (
                  <Button
                    type="primary"
                    icon={<CloudSyncOutlined />}
                    loading={actionLoading}
                    onClick={() =>
                      handleRetryDrive(selectedReg.registration_id || selectedReg.checkout_reference)
                    }
                  >
                    Retry Google Drive Upload
                  </Button>
                )}

              {selectedReg.registration_status === 'CONFIRMED' && (
                <Button
                  icon={<MailOutlined />}
                  loading={actionLoading}
                  onClick={() =>
                    handleResendEmail(selectedReg.registration_id || selectedReg.checkout_reference)
                  }
                >
                  {selectedReg.confirmation_email_sent
                    ? 'Resend Confirmation Email'
                    : 'Send Confirmation Email'}
                </Button>
              )}
            </Space>
          </div>
        )}
      </Drawer>
    </Layout>
  );
}
