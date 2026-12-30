export const GROUP_PREFIX = 'tri';

const commands = login => {
  const registered = [
    { name: `${GROUP_PREFIX}-defi`, type: 1, description: 'Afficher l’énoncé du défi du jour' },
    {
      name: `${GROUP_PREFIX}-classement`, type: 1, description: 'Consulter le classement',
      options: [{
        name: 'periode', description: 'Période à afficher', type: 3, required: true,
        choices: [
          { name: 'Jour', value: 'day' },
          { name: 'Semaine', value: 'week' },
          { name: 'Général', value: 'total' },
        ],
      }],
    },
    {
      name: `${GROUP_PREFIX}-resultat`, type: 1, description: 'Déclarer ou corriger sa résolution',
      options: [
        { name: 'temps', description: 'Temps passé en minutes', type: 4, required: true, min_value: 0, max_value: 10080 },
        { name: 'reussi', description: 'Le défi a été réussi', type: 5, required: true },
        { name: 'date', description: 'Date du défi (AAAA-MM-JJ, par défaut aujourd’hui)', type: 3, required: false, max_length: 10 },
        { name: 'code', description: 'Réponse ou note facultative', type: 3, required: false, max_length: 1000 },
      ],
    },
  ];
  if (login) {
    registered.push({ name: `${GROUP_PREFIX}-connexion`, type: 1, description: 'Lier ton compte Discord au site' });
  }
  return registered;
};

export async function registerCommands({ appId, guildId, token, login }, request = fetch) {
  const url = `https://discord.com/api/v10/applications/${appId}/guilds/${guildId}/commands`;
  const response = await request(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bot ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands(login)),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Discord a refusé les commandes du projet (HTTP ${response.status}).`);
}
