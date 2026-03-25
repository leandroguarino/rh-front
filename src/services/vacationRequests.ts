import { api } from '../core/api';

export interface VacationBalance {
  id: string;
  userId: string;
  periodStart: string;
  periodEnd: string;
  totalDays: number;
  usedDays: number;
  availableDays: number;
}

export interface VacationRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  daysRequested: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  daysRequested?: number;
}

export interface CreateVacationRequestDto {
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface ValidateVacationRequestDto {
  startDate: string;
  endDate: string;
}

export const vacationRequestsApi = {
  getBalance: async (): Promise<VacationBalance[]> => {
    const response = await api.get('/vacation-requests/balance');
    return response.data;
  },

  validate: async (data: ValidateVacationRequestDto): Promise<ValidationResult> => {
    const response = await api.post('/vacation-requests/validate', data);
    return response.data;
  },

  create: async (data: CreateVacationRequestDto): Promise<VacationRequest> => {
    const response = await api.post('/vacation-requests', data);
    return response.data;
  },

  getAll: async (): Promise<VacationRequest[]> => {
    const response = await api.get('/vacation-requests');
    return response.data;
  },

  getOne: async (id: string): Promise<VacationRequest> => {
    const response = await api.get(`/vacation-requests/${id}`);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/vacation-requests/${id}`);
  },
};
