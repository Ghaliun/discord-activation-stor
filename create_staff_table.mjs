import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Create staff table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS staff (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      passwordHash VARCHAR(255) NOT NULL,
      role ENUM('admin', 'moderator', 'staff') DEFAULT 'staff' NOT NULL,
      isActive INT DEFAULT 1 NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )
  `);
  
  // Create activity log table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS activityLog (
      id INT AUTO_INCREMENT PRIMARY KEY,
      staffId INT NOT NULL,
      action VARCHAR(255) NOT NULL,
      targetId VARCHAR(64),
      targetType VARCHAR(64),
      details TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      FOREIGN KEY (staffId) REFERENCES staff(id)
    )
  `);
  
  // Create admin settings table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS adminSettings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      key VARCHAR(255) NOT NULL UNIQUE,
      value TEXT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )
  `);
  
  console.log('✅ Tables created successfully');
  
} catch (error) {
  console.error('❌ Error:', error.message);
}

await connection.end();
