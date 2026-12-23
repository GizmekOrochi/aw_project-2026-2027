import { botConfig } from './config.js';
import { executeLoginCommand } from './src/commands/connexion.js';
import { executeDefiCommand } from './src/commands/defi.js';
import { registerCommands } from './command.js';

export async function startBot(login) {
  const config = { ...botConfig(), login };
  if (login && config.appId !== login.clientId) throw new Error('APP_ID du bot différent de celui du site.');
  const { Client, Events, GatewayIntentBits } = await import('discord.js');
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  client.once(Events.ClientReady, async ready => {
    console.log(`Bot connecté en tant que ${ready.user.tag}.`);
    if (ready.user.id !== config.appId) {
      console.error('Le jeton et APP_ID ne correspondent pas à la même application.');
      client.destroy();
      process.exitCode = 1;
      return;
    }
    try {
      await registerCommands(config);
      if (login) login.ready = () => client.isReady();
      console.log(login ? 'Bot prêt • /abc-connexion' : 'Commandes du projet enregistrées.');
    } catch {
      console.error('Échec de l’enregistrement des commandes Discord.');
    }
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand() || interaction.guildId !== config.guildId) return;
    try {
      if (interaction.commandName === 'abc-connexion') {
        await executeLoginCommand(interaction, config);
      } else if (interaction.commandName === 'blep') {
        const animal = interaction.options.getString('animal');
        await interaction.reply(`Voici votre animal choisi : **${animal}** ! 🐾`);
      } else if (interaction.commandName === 'abc-defi-enonce') {
        await executeDefiCommand(interaction, config.apiUrl);
      }
    } catch {
      console.error('Réponse à la commande Discord impossible.');
    }
  });

  try {
    await client.login(config.token);
    return client;
  } catch {
    client.destroy();
    throw new Error('Échec de la connexion du bot à Discord.');
  }
}

