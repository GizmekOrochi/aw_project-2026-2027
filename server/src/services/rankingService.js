import { today } from '../../../config/dates.mjs';

const isSuccess = value => value === true || value === 1 ||
  (typeof value === 'string' && ['true', '1', 'oui', 'reussi', 'réussi'].includes(value.trim().toLowerCase()));

const toMinutes = value => {
  const minutes = Number(value);
  return Number.isFinite(minutes) && minutes >= 0 ? minutes : 0;
};

function weekBounds(date) {
  const [year, month, day] = date.split('-').map(Number);
  const monday = new Date(Date.UTC(year, month - 1, day));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return [monday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)];
}

export async function getLeaderboard({ resolutions, challenges, participants, period = 'total', date = today() }) {
  if (!['day', 'week', 'total'].includes(period)) {
    throw Object.assign(new Error('Période de classement invalide.'), { status: 400 });
  }

  const challengeById = new Map((await challenges.getDefis()).map(item => [item.DefiID, item]));
  const peopleById = new Map(participants.map(item => [item.id, item]));
  let startDate = null;
  let endDate = null;
  if (period === 'day') startDate = endDate = date;
  if (period === 'week') [startDate, endDate] = weekBounds(date);

  const totals = new Map();
  for (const solution of await resolutions.getSolutions()) {
    const challenge = challengeById.get(solution.DefiID);
    if (!challenge || (startDate && (challenge.date < startDate || challenge.date > endDate))) continue;
    const row = totals.get(solution.UserID) || { successes: 0, minutes: 0, attempts: 0 };
    row.attempts += 1;
    row.minutes += toMinutes(solution.TempsMinutes);
    if (isSuccess(solution.Reussi)) row.successes += 1;
    totals.set(solution.UserID, row);
  }

  return [...totals].map(([id, score]) => {
    const person = peopleById.get(id);
    return {
      id,
      name: person?.name || `Participant · ${id.slice(-4)}`,
      avatarUrl: person?.avatarUrl || null,
      successes: score.successes,
      totalMinutes: score.minutes,
      attempts: score.attempts,
    };
  }).sort((a, b) => b.successes - a.successes || a.totalMinutes - b.totalMinutes || a.name.localeCompare(b.name, 'fr'));
}

export async function getParticipantProfile(id, { resolutions, challenges, participants }) {
  const participant = participants.profile(id);
  if (!participant) return null;
  const challengeById = new Map((await challenges.getDefis()).map(item => [item.DefiID, item]));
  const entries = (await resolutions.getSolutions({ UserID: id }))
    .map(solution => {
      const challenge = challengeById.get(solution.DefiID);
      return challenge ? {
        IDSolution: solution.IDSolution,
        DefiID: solution.DefiID,
        Contenu: solution.Contenu,
        TempsMinutes: toMinutes(solution.TempsMinutes),
        Reussi: isSuccess(solution.Reussi),
        LastUpdatedate: solution.LastUpdatedate,
        DefiNom: challenge.Nom,
        date: challenge.date,
      } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.LastUpdatedate.localeCompare(a.LastUpdatedate));
  return {
    participant: { id: participant.id, name: participant.name, username: participant.username, avatarUrl: participant.avatarUrl },
    resolutions: entries,
    lastUpdated: entries[0]?.LastUpdatedate || null,
  };
}
