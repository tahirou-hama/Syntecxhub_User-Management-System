import api from './api';

const userService = {
  async getUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data.data;
  },

  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data.data.user;
  },

  async createUser(userData) {
    const response = await api.post('/users', userData);
    return response.data.data.user;
  },

  async updateUser(id, userData) {
    const response = await api.put(`/users/${id}`, userData);
    return response.data.data.user;
  },

  async deleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
};

export default userService;
