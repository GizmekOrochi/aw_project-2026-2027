import { today } from '../../../config/dates.mjs';

export async function executeResultatCommand(interaction, { apiUrl, apiSecret }, request = fetch) {
  const date = interaction.options.getString('date') || today();
  const timeMinutes = interaction.options.getInteger('temps');
  const success = interaction.options.getBoolean('reussi');
  const content = interaction.options.getString('code') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return interaction.reply({ ephemeral: true, content: 'La date doit être au format AAAA-MM-JJ.' });
  }
  await interaction.deferReply({ ephemeral: true });
  try {
    const response = await request(`${apiUrl}/bot/resolutions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-bot-api-secret': apiSecret },
      body: JSON.stringify({ discordId: interaction.user.id, date, timeMinutes, success, content }),
      signal: AbortSignal.timeout(20000),
    });
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401) return interaction.editReply(payload.error || 'Connecte-toi avec /tri-connexion avant de déclarer ta réponse.');
    if (!response.ok) return interaction.editReply(payload.error || 'Impossible d’enregistrer cette résolution.');
    return interaction.editReply(`Réponse enregistrée ou mise à jour : ${timeMinutes} min, ${success ? 'réussi' : 'non réussi'} (${date}).`);
  } catch {
    return interaction.editReply('Service momentanément indisponible. Réessaie plus tard.');
  }
}
