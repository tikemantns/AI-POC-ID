import axios from 'axios';
import type { AxiosInstance } from 'axios';

// Connect directly to node-service (bypassing gateway for testing)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

class AdminApi {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Request interceptor
        this.client.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('adminToken');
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
                    localStorage.removeItem('adminToken');
                    window.location.href = '/admin/login';
                }
                return Promise.reject(error);
            }
        );
    }

    // Auth
    auth = {
        login: (mobile: string) =>
            this.client.post('/auth/login', { mobile }),

        verifyOtp: (mobile: string, otp: string) =>
            this.client.post('/auth/verify-otp', { mobile, otp }),
    };

    // Admins
    admins = {
        getAll: () => this.client.get('/admin'),
        getById: (id: string) => this.client.get(`/admin/${id}`),
        create: (data: any) => this.client.post('/admin', data),
        update: (id: string, data: any) => this.client.put(`/admin/${id}`, data),
        delete: (id: string) => this.client.delete(`/admin/${id}`),
    };

    // Pricing
    pricing = {
        getAll: (category?: string, search?: string) =>
            this.client.get('/pricing', { params: { category, search } }),
        getById: (id: string) => this.client.get(`/pricing/${id}`),
        create: (data: any) => this.client.post('/pricing', data),
        update: (id: string, data: any) => this.client.put(`/pricing/${id}`, data),
        delete: (id: string) => this.client.delete(`/pricing/${id}`),
    };

    // Apartments
    apartments = {
        getAll: (search?: string) =>
            this.client.get('/apartments', { params: { search } }),
        getById: (id: string) => this.client.get(`/apartments/${id}`),
        create: (data: any) => this.client.post('/apartments', data),
        update: (id: string, data: any) => this.client.put(`/apartments/${id}`, data),
        delete: (id: string) => this.client.delete(`/apartments/${id}`),
        // Floor Plan methods
        getFloorPlans: (apartmentId: string) =>
            this.client.get(`/apartments/${apartmentId}/floor-plans`),
        getFloorPlan: (apartmentId: string, tower: number, floor: number, series: number) =>
            this.client.get(`/apartments/${apartmentId}/floor-plan`, { params: { tower, floor, series } }),
        uploadFloorPlan: (apartmentId: string, data: { tower: number; floor: number; series: number; imageUrl: string; fileName: string }) =>
            this.client.post(`/apartments/${apartmentId}/floor-plans`, data),
        deleteFloorPlan: (apartmentId: string, floorPlanId: string) =>
            this.client.delete(`/apartments/${apartmentId}/floor-plans/${floorPlanId}`),
        // Auto-add AI methods
        autoAdd: (query: string) =>
            this.client.post('/apartments/auto-add', { query }),
        getAutoAddStatus: (jobId: string) =>
            this.client.get(`/apartments/auto-add/status/${jobId}`),
        saveAutoAddResult: (jobId: string) =>
            this.client.post(`/apartments/auto-add/save/${jobId}`),
    };

    // Dashboard
    dashboard = {
        getStats: () => this.client.get('/dashboard/stats'),
    };

    // Bookings
    bookings = {
        getAll: (params?: { status?: string; page?: number; limit?: number }) =>
            this.client.get('/bookings/admin/all', { params }),
        getById: (id: string) => this.client.get(`/bookings/admin/${id}`),
        updateStatus: (id: string, data: { status?: string; siteVisitStatus?: string; notes?: string }) =>
            this.client.put(`/bookings/admin/${id}/status`, data),
        getStats: () => this.client.get('/bookings/admin/stats'),
    };
}

export default new AdminApi();
