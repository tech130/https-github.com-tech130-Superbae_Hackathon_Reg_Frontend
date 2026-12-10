import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Progress,
  Result,
  Spin,
  Typography,
  Upload,
  message,
} from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ArrowLeftOutlined,
  CloudUploadOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import {
  fetchPublicConfig,
  fetchRegistrationStatus,
  uploadSubmissionFile,
} from '../services/api';
import type { PublicConfig, RegistrationPublic } from '../types';

const { Title, Text, Paragraph } = Typography;
const { Dragger } = Upload;

/**
 * Where a paid participant hands in their work.
 *
 * This page exists so the confirmation email can link somewhere that asks for nothing but the file.
 * A Google Drive folder link cannot do that: shared read-only nobody can upload, and shared for
 * editing every participant can open, download and delete everybody else's entry. Here the file
 * goes to our server, which forwards it to Drive, and the participant never sees another entry.
 *
 * The registration reference comes from the URL, so there is no login: the person arriving from
 * their inbox has no account to sign in to.
 */
export function UploadPage() {
  const { registrationId = '' } = useParams<{ registrationId: string }>();

  const [loading, setLoading] = useState(true);
  const [registration, setRegistration] = useState<RegistrationPublic | null>(null);
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [lookupError, setLookupError] = useState('');

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);
  const [warning, setWarning] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [reg, cfg] = await Promise.all([
          fetchRegistrationStatus(registrationId),
          fetchPublicConfig().catch(() => null),
        ]);
        if (cancelled) return;
        setRegistration(reg);
        setConfig(cfg);
      } catch {
        if (!cancelled) {
          setLookupError(
            'We could not find that registration. Please use the exact link from your confirmation email.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [registrationId]);

  const handleUpload = useCallback(async () => {
    const file = fileList[0]?.originFileObj as File | undefined;
    if (!file) {
      message.warning('Please choose your file first.');
      return;
    }
    setUploading(true);
    setPercent(0);
    try {
      const result = await uploadSubmissionFile(registrationId, file, setPercent);
      setWarning(result.warning || '');
      setDone(true);
    } catch (error: unknown) {
      // The server's own wording is the useful one here (wrong file type, too large, limit
      // reached), so show it rather than a generic failure.
      const detail =
        (error as { response?: { data?: Record<string, unknown> } })?.response?.data;
      const text =
        (Array.isArray(detail?.file) && String(detail.file[0])) ||
        (typeof detail?.detail === 'string' && detail.detail) ||
        'Upload failed. Please check your connection and try again.';
      message.error(text);
    } finally {
      setUploading(false);
    }
  }, [fileList, registrationId]);

  if (loading) {
    return (
      <div className="sb-upload-page sb-upload-page--center">
        <Spin size="large" />
      </div>
    );
  }

  if (lookupError) {
    return (
      <div className="sb-upload-page sb-upload-page--center">
        <Result
          status="404"
          title="Registration not found"
          subTitle={lookupError}
          extra={
            <Link to="/">
              <Button type="primary" icon={<ArrowLeftOutlined />}>
                Back to the hackathon
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const isPaid = registration?.registration_status === 'CONFIRMED';
  const extensions = config?.allowed_extensions?.length
    ? config.allowed_extensions
    : ['.zip', '.pdf', '.doc', '.docx'];
  const accept = extensions.join(',');
  const maxMb = config?.max_upload_size_mb;
  // "ZIP, PDF, DOC or DOCX" reads better on the page than a comma-joined list of dotted
  // extensions, and the list follows the backend rather than being hard-coded here.
  const extensionLabel = (() => {
    const names = extensions.map((e) => e.replace('.', '').toUpperCase());
    if (names.length === 1) return names[0];
    return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
  })();

  if (done) {
    return (
      <div className="sb-upload-page sb-upload-page--center">
        <Result
          status="success"
          title="Your work has been submitted"
          subTitle={
            <>
              Thank you, {registration?.full_name}. We have received your entry for{' '}
              <strong>{registration?.category}</strong>.
              <br />
              Your Registration ID is <strong>{registration?.registration_id}</strong>.
            </>
          }
          extra={[
            warning ? (
              <Alert key="warn" type="info" showIcon message={warning} style={{ marginBottom: 16 }} />
            ) : null,
            <Link key="home" to="/">
              <Button type="primary">Back to the hackathon</Button>
            </Link>,
          ]}
        />
      </div>
    );
  }

  return (
    <div className="sb-upload-page">
      <Card className="sb-upload-card" bordered={false}>
        <Title level={3} className="sb-upload-title">
          Submit your work
        </Title>
        {registration && (
          <Paragraph className="sb-upload-meta">
            {registration.full_name} &middot; {registration.category}
            {registration.registration_id ? (
              <>
                {' '}
                &middot; <strong>{registration.registration_id}</strong>
              </>
            ) : null}
          </Paragraph>
        )}

        {!isPaid && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 20 }}
            message="Your registration fee is not confirmed yet"
            description={
              <>
                You can still upload, but your entry is only judged once the ₹99 fee is verified.{' '}
                <Link to={`/status/${registrationId}`}>Check your payment status</Link>.
              </>
            }
          />
        )}

        <Dragger
          accept={accept}
          multiple={false}
          maxCount={1}
          disabled={uploading}
          fileList={fileList}
          // Returning false keeps AntD from uploading on its own: the file is held until the
          // participant presses Submit, so they can change their mind before anything is sent.
          beforeUpload={() => false}
          onChange={({ fileList: next }) => setFileList(next.slice(-1))}
          onRemove={() => setFileList([])}
          className="sb-upload-dragger"
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Click here, or drag your file in</p>
          <p className="ant-upload-hint">
            {extensionLabel} file{maxMb ? `, up to ${maxMb} MB` : ''}. Name it with your
            Registration ID so we can match it to you.
          </p>
        </Dragger>

        {uploading && (
          <Progress percent={percent} status="active" style={{ marginTop: 20 }} />
        )}

        <Button
          type="primary"
          size="large"
          block
          icon={<CloudUploadOutlined />}
          loading={uploading}
          disabled={fileList.length === 0}
          onClick={handleUpload}
          className="sb-upload-submit"
        >
          {uploading ? 'Uploading…' : 'Submit'}
        </Button>

        <Text type="secondary" className="sb-upload-footnote">
          Only our team can see what you submit.
        </Text>
      </Card>
    </div>
  );
}
