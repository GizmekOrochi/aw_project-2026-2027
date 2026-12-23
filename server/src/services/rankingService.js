// Nombre de défis distincts avec une réponse. Le barème reste à définir.
export async function getParticipations(resolutions, user) {
  const counts = new Map();
  for (const { UserID, DefiID } of await resolutions.getSolutions()) {
    if (!counts.has(UserID)) counts.set(UserID, new Set());
    counts.get(UserID).add(DefiID);
  }
  return [...counts].map(([id, entries]) => ({
    name: id === user?.id ? user.name : `Participant · ${id.slice(-4)}`, count: entries.size,
  })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fr'));
}
