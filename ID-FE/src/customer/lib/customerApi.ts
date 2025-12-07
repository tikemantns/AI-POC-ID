import axios from 'axios';
import type { AxiosInstance } from 'axios';

// Connect directly to node-service (bypassing gateway for testing)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

class CustomerApi {
    private client: AxiosInstance;

    constructor() {
        // Unified API client through API Gateway
        this.client = axios.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
            headers: { 'Content-Type': 'application/json' },
        });

        // Request interceptor
        this.client.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('customerToken');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor
        this.client.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    localStorage.removeItem('customerToken');
                    window.location.href = '/';
                }
                return Promise.reject(error);
            }
        );
    }

    // Auth endpoints
    auth = {
        sendOTP: (mobile: string) =>
            this.client.post('/customer/auth/send-otp', { mobile }),

        verifyOTP: (mobile: string, otp: string) =>
            this.client.post('/customer/auth/verify-otp', { mobile, otp }),

        resendOTP: (mobile: string) =>
            this.client.post('/customer/auth/send-otp', { mobile }), // Reuse send-otp

        getProfile: () => this.client.get('/customer/auth/profile'),

        updateProfile: (data: { name?: string; email?: string; alternatePhone?: string }) =>
            this.client.put('/customer/auth/profile', data),
    };

    // Config endpoints (placeholder - will be implemented later)
    config = {
        getPackages: () => this.client.get('/config/packages'),

        getRooms: () => this.client.get('/config/rooms'),

        getApartments: () => this.client.get('/config/apartments'),

        getContent: (key: string) => this.client.get(`/config/content/${key}`),
    };

    // Planner endpoints (placeholder - will be implemented later)
    planner = {
        saveState: (plannerState: any) =>
            this.client.post('/planner/save-state', { plannerState }),

        getState: () => this.client.get('/planner/state'),

        generateQuote: (plannerState: any) =>
            this.client.post('/planner/generate-quote', { plannerState }),
    };

    // File upload endpoints (placeholder - will be implemented later)
    files = {
        uploadFloorPlan: (file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            return this.client.post('/files/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
        },

        getPresignedUrl: (key: string) =>
            this.client.get(`/files/presigned-url/${key}`),
    };

    // Booking endpoints (placeholder - will be implemented later)
    bookings = {
        requestSiteVisit: (data: {
            quoteId: string;
            preferredDate: string;
            preferredSlot: string;
            notes?: string;
            plannerData?: any;
        }) => this.client.post('/bookings/site-visit', data),

        getMyBookings: () => this.client.get('/bookings/my-bookings'),
    };
}

export default new CustomerApi();
