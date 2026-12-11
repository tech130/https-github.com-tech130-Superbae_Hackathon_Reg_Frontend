import axios from 'axios';
import type {
  AdminAnalyticsResponse,
  AdminDashboardStats,
  AdminRegistration,
  AdminUser,
  PaginatedResponse,
  PaymentSessionPayload,
  PublicConfig,
  RegistrationCreateResponse,
  RegistrationPublic,
} from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const ADMIN_TOKEN_KEY = 'superbae_admin_token';

export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export const adminApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

// Public Endpoints
export async function fetchPublicConfig(): Promise<PublicConfig> {
  const { data } = await publicApi.get<PublicConfig>('/config/');
  return data;
}

export async function submitRegistration(
  formData: FormData
): Promise<RegistrationCreateResponse> {
  const { data } = await publicApi.post<RegistrationCreateResponse>(
    '/registrations/',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return data;
}

export async function initiatePaymentForRegistration(
  registrationId: string
): Promise<{
  already_paid: boolean;
  registration: RegistrationPublic;
  payment?: PaymentSessionPayload;
}> {
  const { data } = await publicApi.post(
    `/registrations/${encodeURIComponent(registrationId)}/initiate-payment/`
  );
  return data;
}

export async function verifyRazorpayPayment(payload: {
  registration_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{
  verified: boolean;
  confirmed: boolean;
  drive_uploaded: boolean;
  email_sent: boolean;
  error: string;
  registration: RegistrationPublic;
}> {
  const { data } = await publicApi.post('/payments/verify/', payload);
  return data;
}

export async function reportPaymentFailure(payload: {
  registration_id: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  failure_reason?: string;
}): Promise<{ message: string; registration: RegistrationPublic }> {
  const { data } = await publicApi.post('/payments/mark-failed/', payload);
  return data;
}

export async function fetchRegistrationStatus(
  registrationId: string,
  asyncFinalize = false
): Promise<RegistrationPublic> {
  const { data } = await publicApi.get<RegistrationPublic>(
    `/registrations/${encodeURIComponent(registrationId)}/status/`,
    {
      params: asyncFinalize ? { async: '1' } : undefined,
    }
  );
  return data;
}

export interface SubmissionUploadResponse {
  message: string;
  drive_uploaded: boolean;
  drive_folder_url: string;
  warning: string;
  registration: RegistrationPublic;
}

/** Hand in the creative work after payment, from the link in the confirmation email. */
export async function uploadSubmissionFile(
  registrationId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<SubmissionUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await publicApi.post<SubmissionUploadResponse>(
    `/registrations/${encodeURIComponent(registrationId)}/upload/`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      // Entries are large; without a progress callback the page looks frozen on a slow connection.
      timeout: 0,
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    }
  );
  return data;
}

// Admin Endpoints
export interface AdminSignupPayload {
  username: string;
  email?: string;
  password: string;
  confirm_password: string;
  signup_code: string;
}

/** Whether the backend will accept new administrators at all. */
export async function fetchAdminSignupEnabled(): Promise<boolean> {
  const { data } = await publicApi.get<{ enabled: boolean }>('/admin/signup/');
  return Boolean(data?.enabled);
}

/** Create a full-access administrator and sign them straight in. */
export async function adminSignup(payload: AdminSignupPayload): Promise<AdminUser> {
  const { data } = await publicApi.post<{ token: string; user: AdminUser }>(
    '/admin/signup/',
    payload
  );
  setAdminToken(data.token);
  return data.user;
}

export async function adminLogin(
  username: string,
  password: string
): Promise<{ token: string; user: AdminUser }> {
  const { data } = await publicApi.post<{ token: string; user: AdminUser }>(
    '/admin/login/',
    { username, password }
  );
  setAdminToken(data.token);
  return data;
}

export async function adminLogout(): Promise<void> {
  try {
    await adminApi.post('/admin/logout/');
  } finally {
    clearAdminToken();
  }
}

export async function fetchAdminMe(): Promise<AdminUser> {
  const { data } = await adminApi.get<AdminUser>('/admin/me/');
  return data;
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  const { data } = await adminApi.get<AdminDashboardStats>('/admin/dashboard/');
  return data;
}

export async function fetchAdminRegistrations(params: {
  page?: number;
  search?: string;
  category?: string;
  payment_status?: string;
  registration_status?: string;
}): Promise<PaginatedResponse<AdminRegistration>> {
  const { data } = await adminApi.get<PaginatedResponse<AdminRegistration>>(
    '/admin/registrations/',
    { params }
  );
  return data;
}

export async function fetchAdminRegistrationDetail(
  registrationId: string
): Promise<AdminRegistration> {
  const { data } = await adminApi.get<AdminRegistration>(
    `/admin/registrations/${encodeURIComponent(registrationId)}/`
  );
  return data;
}

export async function retryAdminDriveUpload(registrationId: string): Promise<{
  workflow: { confirmed: boolean; drive_uploaded: boolean; email_sent: boolean; error: string };
  registration: AdminRegistration;
}> {
  const { data } = await adminApi.post(
    `/admin/registrations/${encodeURIComponent(registrationId)}/retry-drive-upload/`
  );
  return data;
}

export async function resendAdminConfirmationEmail(
  registrationId: string,
  force = false
): Promise<{
  email_sent: boolean;
  error: string;
  registration: AdminRegistration;
}> {
  const { data } = await adminApi.post(
    `/admin/registrations/${encodeURIComponent(registrationId)}/resend-email/`,
    { force }
  );
  return data;
}

export async function exportAdminRegistrations(
  fileType: 'csv' | 'xlsx',
  filters: {
    search?: string;
    category?: string;
    payment_status?: string;
    registration_status?: string;
  }
): Promise<Blob> {
  const { data } = await adminApi.get('/admin/export/', {
    params: { ...filters, file_type: fileType },
    responseType: 'blob',
  });
  return data;
}

export async function fetchAdminAnalytics(params: {
  page?: number;
  page_size?: number;
  activity_type?: string;
  category?: string;
  search?: string;
}): Promise<AdminAnalyticsResponse> {
  const { data } = await adminApi.get<AdminAnalyticsResponse>('/admin/analytics/', {
    params,
  });
  return data;
}

