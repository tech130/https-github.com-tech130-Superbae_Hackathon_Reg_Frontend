export type HackathonCategory =
  | 'Content Creation'
  | 'UI/UX Design'
  | 'Creative Product Ads'
  | 'Product Video Shooting'
  | 'Graphic Design';

export type ParticipantRole =
  | 'Student'
  | 'Freelancer'
  | 'Working Professional'
  | 'Content Creator'
  | 'Designer'
  | 'Other';

export type RegistrationStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_FAILED'
  | 'PAYMENT_VERIFIED_UPLOAD_PENDING'
  | 'CONFIRMED';

export type PaymentStatus = 'PENDING' | 'CAPTURED' | 'FAILED';

export type UploadStatus = 'STAGED' | 'UPLOADING' | 'UPLOADED' | 'FAILED';

export interface PublicConfig {
  event_name: string;
  registration_fee_inr: number;
  cash_prize_inr: number;
  categories: HackathonCategory[];
  roles: ParticipantRole[];
  max_upload_size_mb: number;
  allowed_extensions: string[];
  razorpay_configured: boolean;
  payment_link_configured: boolean;
}

export interface SubmissionPublic {
  id: number;
  original_file_name: string;
  file_type: string;
  file_extension: string;
  file_size: number;
  upload_status: UploadStatus;
  last_error: string;
  uploaded_at: string | null;
}

export interface PaymentPublic {
  razorpay_payment_id: string | null;
  razorpay_order_id: string | null;
  razorpay_payment_link_id: string | null;
  razorpay_payment_link_url: string;
  payment_reference_id: string;
  payment_method_type: string;
  amount: string;
  currency: string;
  payment_status: PaymentStatus;
  verified_at: string | null;
  failure_reason: string;
  created_at: string;
}

export interface RegistrationPublic {
  checkout_reference: string;
  registration_id: string | null;
  full_name: string;
  category: HackathonCategory;
  role: ParticipantRole;
  email: string;
  phone: string;
  portfolio_url: string;
  registration_status: RegistrationStatus;
  confirmation_email_sent: boolean;
  registration_date: string;
  submissions: SubmissionPublic[];
  latest_payment: PaymentPublic | null;
  whatsapp_group_url?: string | null;
}

export interface PaymentSessionPayload {
  checkout_reference: string;
  registration_id: string | null;
  payment_url: string;
  payment_amount: number;
  amount_inr: number;
  amount_paise: number;
  currency: string;
  payment_status: PaymentStatus;
  payment_method_type: string;
  payment_reference_id: string;
  razorpay_payment_link_id: string;
  razorpay_order_id: string;
  payment_link_url: string;
  razorpay_configured: boolean;
  tracking_mode: 'DYNAMIC_PAYMENT_LINK' | 'STATIC_PAYMENT_LINK';
  payment_initiated: boolean;
  configuration_message?: string;
}

export interface RegistrationCreateResponse {
  message: string;
  duplicate_prevented: boolean;
  registration: RegistrationPublic;
  payment: PaymentSessionPayload;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface AdminDashboardStats {
  total_registrations: number;
  confirmed_registrations: number;
  pending_payments: number;
  failed_payments: number;
  upload_pending_registrations: number;
  total_successful_collections: number;
  category_breakdown: Array<{ category: string; count: number }>;
}

export interface AdminSubmission extends SubmissionPublic {
  google_drive_file_id: string;
  google_drive_file_url: string;
  /** Signed link straight to this server; works even when Drive never got the file. */
  download_url?: string;
  retry_count: number;
  created_at: string;
}

export interface AdminPayment extends PaymentPublic {
  id: number;
  razorpay_payment_link_id: string | null;
  webhook_event_id: string;
  webhook_processed: boolean;
}

export interface AdminRegistration {
  id: number;
  checkout_reference: string;
  registration_id: string | null;
  full_name: string;
  category: HackathonCategory;
  role: ParticipantRole;
  email: string;
  phone: string;
  portfolio_url: string;
  google_drive_folder_id: string;
  google_drive_folder_url: string;
  registration_status: RegistrationStatus;
  latest_payment_status: PaymentStatus;
  razorpay_payment_id: string;
  payment_reference_id: string;
  razorpay_payment_link_id: string;
  payment_amount: string;
  confirmation_email_sent: boolean;
  confirmation_email_sent_at: string | null;
  last_email_error: string;
  registration_date: string;
  updated_at: string;
  submissions: AdminSubmission[];
  payments: AdminPayment[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface VisitorStatsWindow {
  total_visits: number;
  unique_visitors: number;
  returning_visitors: number;
}

export interface EventAnalyticsItem {
  category: HackathonCategory;
  form_opened: number;
  registration_completed: number;
  completion_rate: number;
}

export interface SiteActivityLogItem {
  id: number;
  activity_type: 'SITE_VISIT' | 'EVENT_REGISTER_CLICK';
  category: string;
  visitor_id: string;
  session_id: string;
  is_returning_visitor: boolean;
  path: string;
  referrer: string;
  user_agent: string;
  created_at: string;
}

export interface AdminAnalyticsResponse {
  visitors: VisitorStatsWindow & {
    daily: VisitorStatsWindow;
    weekly: VisitorStatsWindow;
    monthly: VisitorStatsWindow;
  };
  events: {
    total_form_opened: number;
    total_registrations_completed: number;
    overall_completion_rate: number;
    breakdown: EventAnalyticsItem[];
  };
  logs: {
    count: number;
    page: number;
    page_size: number;
    results: SiteActivityLogItem[];
  };
}

