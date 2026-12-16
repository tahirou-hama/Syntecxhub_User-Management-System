import api from './api';

const dashboardService = {
  async getOverview() {
    const requests = [
      api.get('/users', { params: { limit: 1 } }),
      api.get('/users', { params: { limit: 1, status: 'active' } }),
      api.get('/users', { params: { limit: 1, role: 'admin' } }),
      api.get('/users', { params: { limit: 1, status: 'suspended' } }),
      api.get('/users', {
        params: {
          limit: 5,
          page: 1,
          sortBy: 'createdAt',
          order: 'desc',
        },
      }),
    ];

    const [
      totalResponse,
      activeResponse,
      adminResponse,
      suspendedResponse,
      recentResponse,
    ] = await Promise.all(requests);

    return {
      statistics: {
        totalUsers: totalResponse.data.data.pagination.totalUsers,
        activeUsers: activeResponse.data.data.pagination.totalUsers,
        administrators: adminResponse.data.data.pagination.totalUsers,
        suspendedUsers: suspendedResponse.data.data.pagination.totalUsers,
      },
      recentUsers: recentResponse.data.data.users,
    };
  },
};

export default dashboardService;
