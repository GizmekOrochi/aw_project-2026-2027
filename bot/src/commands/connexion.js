// La réponse éphémère ne s'affiche qu'à l'auteur de la commande.
export async function executeLoginCommand(interaction, { guildId, appId, login }) {
  if (interaction.user?.bot || interaction.guildId !== guildId || interaction.applicationId !== appId) return;
  if (!login) {
    return interaction.reply({ flags: 64, content: 'Connexion momentanément indisponible.' });
  }
  const url = new URL('/connexion', login.origin);
  // Le fragment reste dans le navigateur, hors des journaux HTTP.
  url.hash = login.tickets.issue(interaction.user);
  return interaction.reply({
    flags: 64,
    content: 'Lien personnel à usage unique, valable 90 secondes.',
    components: [{ type: 1, components: [{ type: 2, style: 5, label: 'Ouvrir CodeArena', url: url.href }] }],
  });
}
