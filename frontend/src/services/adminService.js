import { apiClient } from './apiClient.js';

export const adminService = {
  getStats: () =>
    apiClient.get('/admin/stats').then(({ data }) => data),

  getUsers: (page = 1, limit = 10, search = '', role = '') =>
    apiClient.get('/admin/users', { params: { page, limit, search, role } }).then(({ data }) => data),

  createUser: (payload) =>
    apiClient.post('/admin/users', payload).then(({ data }) => data),

  updateUser: (id, payload) =>
    apiClient.patch(`/admin/users/${id}`, payload).then(({ data }) => data),

  deleteUser: (id) =>
    apiClient.delete(`/admin/users/${id}`).then(({ data }) => data),

  getThreads: (page = 1, limit = 10, status = '') =>
    apiClient.get('/admin/community/threads', { params: { page, limit, status } }).then(({ data }) => data),

  moderateThread: (id, status) =>
    apiClient.patch(`/admin/community/threads/${id}`, { status }).then(({ data }) => data),

  deleteThread: (id) =>
    apiClient.delete(`/admin/community/threads/${id}`).then(({ data }) => data),

  createCompany: (payload) =>
    apiClient.post('/admin/companies', payload).then(({ data }) => data),

  updateCompany: (id, payload) =>
    apiClient.put(`/admin/companies/${id}`, payload).then(({ data }) => data),

  deleteCompany: (id) =>
    apiClient.delete(`/admin/companies/${id}`).then(({ data }) => data),

  addQuestion: (companyId, payload) =>
    apiClient.post(`/admin/companies/${companyId}/questions`, payload).then(({ data }) => data),

  updateQuestion: (companyId, questionId, payload) =>
    apiClient.put(`/admin/companies/${companyId}/questions/${questionId}`, payload).then(({ data }) => data),

  deleteQuestion: (companyId, questionId) =>
    apiClient.delete(`/admin/companies/${companyId}/questions/${questionId}`).then(({ data }) => data),
};
