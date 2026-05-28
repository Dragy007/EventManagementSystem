import axios from 'axios';

// Create an Axios instance pointing to our backend API
const API = axios.create({
  baseURL: 'http://localhost:5000/api', // This matches the PORT we set in backend/.env
});

// Automatically attach the JWT token to every request if the user is logged in
API.interceptors.request.use((req) => {
  if (typeof window !== 'undefined') {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      req.headers.Authorization = `Bearer ${parsed.token}`;
    }
  }
  return req;
});

export default API;

// ==========================================
// Auth Services
// ==========================================
export const AuthService = {
  login: (data: any) => API.post('/auth/login', data),
  register: (data: any) => API.post('/auth/register', data),
};

// ==========================================
// Event Services
// ==========================================
export const EventService = {
  getApprovedEvents: () => API.get('/events'),
  getOrganizerEvents: () => API.get('/events/organizer'),
  getAdminEvents: () => API.get('/events/admin'),
  createEvent: (data: any) => API.post('/events', data),
  updateEvent: (id: string, data: any) => API.put(`/events/${id}`, data),
  updateEventStatus: (id: string, data: { status: string, adminMessage?: string }) => API.put(`/events/${id}/status`, data),
};

// ==========================================
// Booking & Payment Services
// ==========================================
export const BookingService = {
  createBooking: (eventId: string) => API.post('/bookings', { eventId }),
  getMyBookings: () => API.get('/bookings/mybookings'),
};

export const PaymentService = {
  uploadProof: (bookingId: string, screenshotUrl: string) => API.post('/payments/proof', { bookingId, screenshotUrl }),
  getPendingProofs: (eventId: string) => API.get(`/payments/proof/event/${eventId}`),
  verifyProof: (proofId: string, status: string) => API.put(`/payments/proof/${proofId}/verify`, { status }),
};

// ==========================================
// Upload Services
// ==========================================
export const UploadService = {
  uploadImage: (formData: FormData) => API.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// ==========================================
// Admin Services
// ==========================================
export const AdminService = {
  getUsers: () => API.get('/admin/users'),
  toggleBanUser: (id: string) => API.put(`/admin/users/${id}/ban`),
  changeUserRole: (id: string, role: string) => API.put(`/admin/users/${id}/role`, { role }),
};

// ==========================================
// Message/Chat Services
// ==========================================
export const MessageService = {
  getPublicMessages: (eventId: string) => API.get(`/messages/public/${eventId}`),
  getPrivateMessages: (eventId: string, otherUserId: string) => API.get(`/messages/private/${eventId}/${otherUserId}`),
};

// ==========================================
// Gallery Services
// ==========================================
export const GalleryService = {
  getPublicGallery: (eventId: string) => API.get(`/gallery/${eventId}`),
  getPendingGallery: (eventId: string) => API.get(`/gallery/${eventId}/pending`),
  uploadImage: (eventId: string, imageUrl: string) => API.post('/gallery', { eventId, imageUrl }),
  approveImage: (id: string) => API.put(`/gallery/${id}/approve`),
  deleteImage: (id: string) => API.delete(`/gallery/${id}`),
};
