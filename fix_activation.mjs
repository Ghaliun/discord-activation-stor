import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Drop the old table
  await connection.execute('DROP TABLE IF EXISTS activations');
  console.log('✓ Dropped old table');
  
  // Create new table without unique constraint issues
  await connection.execute(`
    CREATE TABLE activations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      userId INT NOT NULL,
      discordUsername VARCHAR(255) NOT NULL,
      discordId VARCHAR(64) NOT NULL,
      activationType ENUM('free', 'paid') NOT NULL,
      roleId VARCHAR(64) NOT NULL,
      status ENUM('pending', 'active', 'failed') DEFAULT 'pending' NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
      UNIQUE KEY unique_discord_id (discordId)
    )
  `);
  console.log('✓ Created new table');
  
} catch (error) {
  console.error('✗ Error:', error.message);
}

await connection.end();
