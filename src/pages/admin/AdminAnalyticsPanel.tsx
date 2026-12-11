import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Input,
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
  EyeOutlined,
  LineChartOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { fetchAdminAnalytics } from '../../services/api';
import type {
  AdminAnalyticsResponse,
  HackathonCategory,
  SiteActivityLogItem,
} from '../../types';

const { Text } = Typography;

const CATEGORIES: HackathonCategory[] = [
  'Content Creation',
  'UI/UX Design',
  'Creative Product Ads',
  'Product Video Shooting',
  'Graphic Design',
];

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function summarizeUserAgent(ua: string): string {
  if (!ua) return 'Direct';
  if (/Mobile|Android|iPhone/i.test(ua)) return 'Mobile Browser';
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/Chrome\//i.test(ua)) return 'Chrome';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  if (/Safari\//i.test(ua)) return 'Safari';
  return 'Browser';
}

export function AdminAnalyticsPanel({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const [analytics, setAnalytics] = useState<AdminAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [activityFilter, setActivityFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [searchText, setSearchText] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAnalytics({
        page,
        page_size: 20,
        activity_type: activityFilter || undefined,
        category: categoryFilter || undefined,
        search: searchText || undefined,
      });
      setAnalytics(data);
    } catch (err: any) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        onUnauthorized();
        return;
      }
      message.error('Failed to load website analytics and activity logs.');
    } finally {
      setLoading(false);
    }
  }, [page, activityFilter, categoryFilter, searchText, onUnauthorized]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const logColumns: ColumnsType<SiteActivityLogItem> = [
    {
      title: 'Timestamp',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 190,
      render: (val: string) => <Text style={{ fontSize: 12.5 }}>{formatDateTime(val)}</Text>,
    },
    {
      title: 'Activity',
      dataIndex: 'activity_type',
      key: 'activity_type',
      width: 185,
      render: (type: SiteActivityLogItem['activity_type']) =>
        type === 'EVENT_REGISTER_CLICK' ? (
          <Tag color="purple">Event Register Click</Tag>
        ) : (
          <Tag color="blue">Website Visit</Tag>
        ),
    },
    {
      title: 'Event / Category',
      dataIndex: 'category',
      key: 'category',
      width: 195,
      render: (cat: string) =>
        cat ? <Tag color="geekblue">{cat}</Tag> : <Text type="secondary">Public Website</Text>,
    },
    {
      title: 'Visitor',
      key: 'visitor',
      width: 210,
      render: (_, row) => (
        <Space size={6} wrap>
          <Tag color={row.is_returning_visitor ? 'orange' : 'green'} style={{ margin: 0 }}>
            {row.is_returning_visitor ? 'Returning' : 'New'}
          </Tag>
          <Text style={{ fontSize: 11.5, fontFamily: 'monospace', color: '#475569' }}>
            {row.visitor_id ? row.visitor_id.slice(0, 14) : 'anonymous'}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Device',
      dataIndex: 'user_agent',
      key: 'user_agent',
      width: 130,
      render: (ua: string) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {summarizeUserAgent(ua)}
        </Text>
      ),
    },
  ];

  const visitors = analytics?.visitors;
  const events = analytics?.events;

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      {/* 1. Overall Website Visitors */}
      <Card
        bordered={false}
        style={{ borderRadius: 16 }}
        title={
          <Space>
            <EyeOutlined style={{ color: '#4f46e5' }} />
            <span>Overall Website Visitors</span>
          </Space>
        }
        extra={
          <Button icon={<ReloadOutlined />} loading={loading} onClick={loadAnalytics}>
            Refresh
          </Button>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card size="small" style={{ borderRadius: 12, background: '#f8fafc', borderColor: '#e2e8f0' }}>
              <Statistic
                title="Total Website Visits"
                value={visitors?.total_visits ?? 0}
                prefix={<TeamOutlined style={{ color: '#4f46e5' }} />}
                valueStyle={{ fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small" style={{ borderRadius: 12, background: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <Statistic
                title="Unique Visitors"
                value={visitors?.unique_visitors ?? 0}
                prefix={<UserAddOutlined style={{ color: '#059669' }} />}
                valueStyle={{ color: '#059669', fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small" style={{ borderRadius: 12, background: '#fff7ed', borderColor: '#fed7aa' }}>
              <Statistic
                title="Returning Visitors"
                value={visitors?.returning_visitors ?? 0}
                prefix={<UserSwitchOutlined style={{ color: '#d97706' }} />}
                valueStyle={{ color: '#d97706', fontWeight: 700 }}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 2. Individual Event Registration Page Tracking */}
      <Card
        bordered={false}
        style={{ borderRadius: 16 }}
        title={
          <Space>
            <LineChartOutlined style={{ color: '#4f46e5' }} />
            <span>Individual Event Registration Tracking</span>
          </Space>
        }
        extra={
          <Space size={12} wrap>
            <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
              Total Form Opened: {events?.total_form_opened ?? 0}
            </Tag>
            <Tag color="green" style={{ margin: 0, fontWeight: 600 }}>
              Completed: {events?.total_registrations_completed ?? 0} ({events?.overall_completion_rate ?? 0}%)
            </Tag>
          </Space>
        }
      >
        <Space direction="vertical" size={18} style={{ width: '100%' }}>
          {(events?.breakdown ?? []).map((item) => (
            <div
              key={item.category}
              style={{
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: 16,
              }}
            >
              <div style={{ fontSize: 15.5, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
                {item.category}
              </div>
              <Row gutter={[14, 12]}>
                <Col xs={24} sm={12}>
                  <div
                    style={{
                      background: '#eff6ff',
                      borderRadius: 10,
                      padding: '14px 18px',
                    }}
                  >
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#2563eb', lineHeight: 1.2 }}>
                      {item.form_opened}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                      Form Opened
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div
                    style={{
                      background: '#ecfdf5',
                      borderRadius: 10,
                      padding: '14px 18px',
                    }}
                  >
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#059669', lineHeight: 1.2 }}>
                      {item.registration_completed}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                      Registration Completed
                    </div>
                  </div>
                </Col>
              </Row>
              <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 8 }}>
                Completion rate: <strong>{item.completion_rate}%</strong>
              </div>
            </div>
          ))}
        </Space>
      </Card>

      {/* 3. Recent Activity Logs */}
      <Card
        bordered={false}
        style={{ borderRadius: 16 }}
        title="Activity Logs"
        extra={
          <Text type="secondary" style={{ fontSize: 12.5 }}>
            {analytics?.logs.count ?? 0} total event(s)
          </Text>
        }
      >
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search visitor ID or event..."
              value={searchText}
              onChange={(e) => {
                setPage(1);
                setSearchText(e.target.value);
              }}
            />
          </Col>
          <Col xs={24} sm={12} md={7}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="Filter Activity Type"
              value={activityFilter || undefined}
              onChange={(val) => {
                setPage(1);
                setActivityFilter(val || '');
              }}
              options={[
                { label: 'Website Visit', value: 'SITE_VISIT' },
                { label: 'Event Register Click', value: 'EVENT_REGISTER_CLICK' },
              ]}
            />
          </Col>
          <Col xs={24} sm={12} md={7}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="Filter Event / Category"
              value={categoryFilter || undefined}
              onChange={(val) => {
                setPage(1);
                setCategoryFilter(val || '');
              }}
              options={CATEGORIES.map((c) => ({ label: c, value: c }))}
            />
          </Col>
        </Row>

        <Table
          rowKey="id"
          columns={logColumns}
          dataSource={analytics?.logs.results ?? []}
          loading={loading}
          scroll={{ x: 850 }}
          pagination={{
            current: page,
            pageSize: analytics?.logs.page_size ?? 20,
            total: analytics?.logs.count ?? 0,
            onChange: (nextPage) => setPage(nextPage),
            showTotal: (total) => `${total} activity log(s)`,
          }}
        />
      </Card>
    </Space>
  );
}
