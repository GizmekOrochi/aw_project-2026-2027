import { today as parisDate } from '../../../config/dates.mjs';

export async function executeDefiCommand(interaction, apiUrl, request = fetch) {
  await interaction.deferReply();
  const today = parisDate();

  try {
    const get = path => request(`${apiUrl}/${path}`, { signal: AbortSignal.timeout(20000) });
    const resId = await get(`getDefi/${today}`);
    if (resId.status === 404) {
      return interaction.editReply("Aucun défi aujourd’hui.");
    }
    if (!resId.ok) throw new Error('Erreur API');

    const { DefiID } = await resId.json();
    const id = encodeURIComponent(DefiID);
    const [resName, resContent] = await Promise.all([get(`getName/${id}`), get(`getContent/${id}`)]);
    if (!resName.ok || !resContent.ok) throw new Error('Défi indisponible');
    const { Nom } = await resName.json();
    const { Contenu } = await resContent.json();
    const text = `**Défi du jour (${today}) : ${Nom}**\n\n${Contenu}`;
    return interaction.editReply({
      content: text.length <= 2000 ? text : text.slice(0, 1999) + '…',
      allowedMentions: { parse: [] },
    });
  } catch {
    return interaction.editReply("Défi momentanément indisponible.");
  }
}
