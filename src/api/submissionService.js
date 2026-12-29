import api from './api';

export const submissionService = {
  async submitCode(problemId, userId, code, language) {
    const response = await api.post('/submissions', {
      problemId,
      userId,
      code,
      language,
    });
    return response.data;
  },

  async getSubmissionById(id) {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },
};
