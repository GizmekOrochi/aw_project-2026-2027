import { botConfig } from './config.js';
import { executeLoginCommand } from './src/commands/connexion.js';
import { executeDefiCommand } from './src/commands/defi.js';
import { executeClassementCommand } from './src/commands/classement.js';
import { executeResultatCommand } from './src/commands/resultat.js';
import { registerCommands } from './command.js';

export async function startBot(login) {
  const baseConfig = botConfig();
  const config = { ...baseConfig, login, apiSecret: login?.apiSecret || baseConfig.apiSecret };
  if (!config.apiSecret) throw new Error('BOT_API_SECRET manquant pour les commandes de réponse.');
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
      console.log(login ? 'Bot prêt • /tri-connexion, /tri-defi, /tri-classement, /tri-resultat' : 'Commandes du projet enregistrées.');
    } catch {
      console.error('Échec de l’enregistrement des commandes Discord.');
    }
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand() || interaction.guildId !== config.guildId) return;
    try {
      if (interaction.commandName === 'tri-connexion') {
        await executeLoginCommand(interaction, config);
      } else if (interaction.commandName === 'tri-defi') {
        await executeDefiCommand(interaction, config.apiUrl);
      } else if (interaction.commandName === 'tri-classement') {
        await executeClassementCommand(interaction, config.apiUrl);
      } else if (interaction.commandName === 'tri-resultat') {
        await executeResultatCommand(interaction, config);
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

