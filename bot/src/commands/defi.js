// Commande Discord affichant le défi du jour.
const API_URL = process.env.API_URL || 'http://localhost:3001/api';

export async function executeDefiCommand(interaction) {
  await interaction.deferReply();

  const today = new Date().toISOString().slice(0, 10);

  try {
    // 1. Récupérer l'ID du défi du jour
    const resId = await fetch(`${API_URL}/getDefi/${today}`);
    if (resId.status === 404) {
      return interaction.editReply("Aucun défi n'est prévu pour aujourd'hui !");
    }
    if (!resId.ok) throw new Error('Erreur API');

    const { DefiID } = await resId.json();

    // 2. Récupérer le titre et l'énoncé
    const [resName, resContent] = await Promise.all([
      fetch(`${API_URL}/getName/${DefiID}`),
      fetch(`${API_URL}/getContent/${DefiID}`)
    ]);

    const { Nom } = await resName.json();
    const { Contenu } = await resContent.json();

    await interaction.editReply(`**Défi du jour (${today}) : ${Nom}**\n\n${Contenu}`);
  } catch (error) {
    console.error(error);
    await interaction.editReply("Impossible de contacter le serveur API.");
  }
}