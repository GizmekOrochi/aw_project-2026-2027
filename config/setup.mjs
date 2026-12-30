import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// Chaque fichier reste indépendant. Si la configuration existe déjà,
// le démarrage ne doit même pas ouvrir son modèle.
for (const name of ['.env', 'bot/.env']) {
  const target = new URL('../' + name, import.meta.url);
  if (existsSync(target)) continue;

  let template;
  try {
    template = readFileSync(new URL('../' + name + '.example', import.meta.url));
  } catch (error) {
    // Les variables peuvent être fournies par le système sans fichier local.
    if (error.code === 'ENOENT') continue;
    throw error;
  }

  try {
    // Si deux processus démarrent en parallèle, le premier fichier est conservé.
    writeFileSync(target, template, { flag: 'wx', mode: 0o600 });
    console.log('Fichier créé • ' + name);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}
