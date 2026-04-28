import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const sqls = [
  `CREATE TABLE IF NOT EXISTS activations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    discordUsername VARCHAR(255) NOT NULL,
    discordId VARCHAR(64) NOT NULL UNIQUE,
    activationType ENUM('free', 'paid') NOT NULL,
    roleId VARCHAR(64) NOT NULL,
    status ENUM('pending', 'active', 'failed') DEFAULT 'pending' NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
  )`,
  
  `CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    activationId INT NOT NULL,
    stripeSessionId VARCHAR(255) NOT NULL UNIQUE,
    stripePaymentIntentId VARCHAR(255),
    amount INT NOT NULL,
    currency VARCHAR(3) DEFAULT 'usd' NOT NULL,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending' NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (activationId) REFERENCES activations(id)
  )`
];

for (const sql of sqls) {
  try {
    await connection.execute(sql);
    console.log('✓ Table created successfully');
  } catch (error) {
    if (error.code === 'ER_TABLE_EXISTS_ERROR') {
      console.log('✓ Table already exists');
    } else {
      console.error('✗ Error:', error.message);
    }
  }
}

await connection.end();
console.log('✓ Done!');
