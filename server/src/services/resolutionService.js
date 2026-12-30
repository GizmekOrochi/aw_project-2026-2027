export function createResolutionService(repo) {
  return {
    addSolution: (userId, defiId, content, timeMinutes, success, date) =>
      repo.addSolution(userId, defiId, content, timeMinutes, success, date),
    removeSolution: id => repo.removeSolution(id),
    getSolutions: async ({ UserID, DefiID } = {}) => (await repo.getSolutions()).filter(
      s => (!UserID || s.UserID === UserID) && (!DefiID || s.DefiID === DefiID)
    ),
    getById: async id => (await repo.getSolutions()).find(s => s.IDSolution === id),
    getByUserAndDefi: async (userId, defiId) => (await repo.getSolutions()).find(
      s => s.UserID === userId && s.DefiID === defiId
    ),
  };
}
