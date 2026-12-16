import api from './api';

export const problemService = {
  async getProblems() {
    const response = await api.get('/problems');
    return response.data;
  },

  async getProblemById(id) {
    const response = await api.get(`/problems/${id}`);
    return response.data;
  },

  async createProblem(problemData) {
    const response = await api.post('/problems', problemData);
    return response.data;
  },
};
