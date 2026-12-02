import { api, useMocks } from './api.js';
import { patientService } from './patientService.js';

export const profileService = {
  get: async (patientId) => {
    const response = useMocks
      ? (await patientService.list()).find((patient) => patient.id === patientId)
      : await api.get('/profile');
    return response?.profile ?? response?.user ?? response;
  },
  update: (patientId, data) => useMocks
    ? patientService.update(patientId, data)
    : api.put('/profile', data),
};
