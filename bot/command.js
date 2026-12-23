const commands = [{
    "name": "blep", "type": 1, "description": "Send a random adorable animal photo", "options":
        [
            {
                "name": "animal", "description": "The type of animal", "type": 3, "required": true, "choices":
                    [
                        { "name": "Dog", "value": "Good boy Puppy" }, { "name": "Cat", "value": "Kitten" },
                        {
                            "name": "Penguin", "value": "Birdy"
                        }, {
                            "name": "Owen", "value": "Owen pioupioupiou"
                        }
                        , {
                            "name": "Nicolas", "value": "Nicolas bark bark"
                        }
                        , {
                            "name": "Zoe", "value": "Zoe bipbipbip"
                        },
                        {
                            "name": "Mathis", "value": "Mathis miaou"
                        },{
                            "name": "Louis", "value": "Louis graou~"
                        }
                    ]
                }
            ]
        },
        {
            name: "abc-defi-enonce",
            type: 1,
            description: "Affiche l'enonce du jour"
        }
];

// Mettre à jour uniquement les commandes du projet et conserver les autres.
export async function registerCommands({ appId, guildId, token, login }, request = fetch) {
  const url = `https://discord.com/api/v10/applications/${appId}/guilds/${guildId}/commands`;
  const selected = login ? [...commands, {
    name: 'abc-connexion', type: 1, description: 'Recevoir un lien privé pour se connecter à CodeArena',
  }] : commands;
  for (const command of selected) {
    const response = await request(url, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Discord a refusé la commande ${command.name} (HTTP ${response.status}).`);
  }
}
