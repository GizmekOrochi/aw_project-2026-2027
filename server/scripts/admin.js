import { openDatabase, initializeDatabase } from '../src/db/database.js';
import { addAdmin, removeAdmin, isValidDiscordId } from '../src/services/adminService.js';

const [id, option] = process.argv.slice(2);
if (!isValidDiscordId(id) || (option && option !== '--remove')) {
  console.error('Utilisation : npm run admin -- ID_DISCORD [--remove]');
  process.exitCode = 1;
} else {
  const db = openDatabase();
  try {
    initializeDatabase(db);
    if (option === '--remove') {
      removeAdmin(db, id);
      console.log('Droits administrateur retirés.');
    } else {
      addAdmin(db, id);
      console.log('Droits administrateur accordés.');
    }
  } finally {
    db.close();
  }
}
