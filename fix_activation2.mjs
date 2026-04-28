import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Drop payments table first
  await connection.execute('DROP TABLE IF EXISTS payments');
  console.log('✓ Dropped payments table');
  
  // Drop activations table
  await connection.execute('DROP TABLE IF EXISTS activations');
  console.log('✓ Dropped activations table');
  
  // Create new activations table
  await connection.execute(`
    CREATE TABLE activations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      userId INT NOT NULL,
      discordUsername VARCHAR(255) NOT NULL,
      discordId VARCHAR(64) NOT NULL UNIQUE,
      activationType ENUM('free', 'paid') NOT NULL,
      roleId VARCHAR(64) NOT NULL,
      status ENUM('pending', 'active', 'failed') DEFAULT 'pending' NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )
  `);
  console.log('✓ Created new activations table');
  
} catch (error) {
  console.error('✗ Error:', error.message);
}

await connection.end();
