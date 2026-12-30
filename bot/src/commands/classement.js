export async function executeClassementCommand(interaction, apiUrl, request = fetch) {
  const period = interaction.options.getString('periode') || 'total';
  await interaction.deferReply({ ephemeral: true });
  try {
    const response = await request(`${apiUrl}/leaderboard?period=${encodeURIComponent(period)}`, {
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error('Classement indisponible');
    const rows = await response.json();
    if (!rows.length) return interaction.editReply('Aucune résolution enregistrée pour cette période.');
    const labels = { day: 'du jour', week: 'de la semaine', total: 'général' };
    const lines = rows.slice(0, 10).map((row, index) =>
      `**${index + 1}. ${row.name}** — ${row.successes} réussite(s), ${row.totalMinutes} min`,
    );
    return interaction.editReply(`**Classement ${labels[period] || ''}**\n${lines.join('\n')}`);
  } catch {
    return interaction.editReply('Classement momentanément indisponible.');
  }
}
