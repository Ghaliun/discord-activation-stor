import mysql from 'mysql2/promise';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const sql = fs.readFileSync('drizzle/0002_nappy_radioactive_man.sql', 'utf-8');
const statements = sql.split('--> statement-breakpoint').map(s => s.trim()).filter(s => s);

const connection = await mysql.createConnection(process.env.DATABASE_URL);

for (const statement of statements) {
  try {
    await connection.execute(statement);
    console.log('✓ Executed:', statement.substring(0, 50) + '...');
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
}

await connection.end();
console.log('✓ Migration completed!');
