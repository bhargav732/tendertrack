// Loads server/.env no matter which folder the server is started from (root `npm start` or `server/`)
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });
