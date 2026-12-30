import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLeaderboard } from '../src/services/rankingService.js';

const challenges = [
  { DefiID: 'd1', date: '2026-03-02' },
  { DefiID: 'd2', date: '2026-03-04' },
  { DefiID: 'd3', date: '2026-03-08' },
  { DefiID: 'd4', date: '2026-03-09' },
];
const resolutions = [
  { UserID: 'u1', DefiID: 'd1', TempsMinutes: 45, Reussi: true },
  { UserID: 'u1', DefiID: 'd2', TempsMinutes: 12, Reussi: false },
  { UserID: 'u1', DefiID: 'd3', TempsMinutes: 35, Reussi: true },
  { UserID: 'u2', DefiID: 'd1', TempsMinutes: 50, Reussi: 'TRUE' },
  { UserID: 'u2', DefiID: 'd3', TempsMinutes: 20, Reussi: 1 },
  { UserID: 'u2', DefiID: 'd4', TempsMinutes: 1, Reussi: true },
  { UserID: 'u3', DefiID: 'd2', TempsMinutes: 5, Reussi: false },
];
const service = {
  resolutions: { getSolutions: async () => resolutions },
  challenges: { getDefis: async () => challenges },
  participants: [
    { id: 'u1', name: 'Alice' },
    { id: 'u2', name: 'Benoît' },
    { id: 'u3', name: 'Chloé' },
  ],
};

test('total ranking orders successful resolutions before total declared time', async () => {
  const rows = await getLeaderboard({ ...service, period: 'total', date: '2026-03-04' });
  assert.deepEqual(rows.map(row => [row.id, row.successes, row.totalMinutes]), [
    ['u2', 3, 71],
    ['u1', 2, 92],
    ['u3', 0, 5],
  ]);
});

test('weekly ranking includes Monday through Sunday and excludes the next Monday', async () => {
  const rows = await getLeaderboard({ ...service, period: 'week', date: '2026-03-04' });
  assert.deepEqual(rows.map(row => [row.id, row.successes]), [['u2', 2], ['u1', 2], ['u3', 0]]);
});

test('daily ranking filters to the selected challenge date', async () => {
  const rows = await getLeaderboard({ ...service, period: 'day', date: '2026-03-04' });
  assert.deepEqual(rows.map(row => [row.id, row.successes, row.totalMinutes]), [
    ['u3', 0, 5],
    ['u1', 0, 12],
  ]);
});
