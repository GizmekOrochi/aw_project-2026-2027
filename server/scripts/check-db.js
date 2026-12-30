import '../../config/env.mjs';
import { openDatabase, initializeDatabase } from '../src/db/database.js';
import { selectStorage } from '../src/repositories/storage.js';
import { applicationId } from '../src/services/discordService.js';
import { isValidDiscordId } from '../src/services/adminService.js';

const db = openDatabase();
try {
  initializeDatabase(db);
  const admins = db.prepare('SELECT count(*) AS total FROM admins').get().total;
  console.log(`SQLite accessible • ${admins} administrateur(s)`);
  console.log(isValidDiscordId(applicationId()) ? 'Identifiant d’application Discord présent.' : 'APP_ID manquant ou invalide.');
  const { name, repository } = selectStorage(db, !process.env.APP_URL?.startsWith('https:'));
  const defis = await repository.getDefis();
  const solutions = await repository.getSolutions();
  console.log(`${name === 'sqlite' ? 'SQLite local' : 'Google Sheets'} accessible • ${defis.length} défi(s) • ${solutions.length} réponse(s)`);
} catch (error) {
  console.error('Vérification impossible.', error.message);
  process.exitCode = 1;
} finally {
  db.close();
}
