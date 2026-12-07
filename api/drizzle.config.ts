import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './database/', // Dossier où les fichiers SQL seront générés
  schema: './src/database/schema/index.ts', // Chemin vers ton fichier de schéma
  dialect: 'postgresql', 
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
