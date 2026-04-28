import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Check if table exists
  const [tables] = await connection.execute(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'activations'"
  );
  
  console.log('Tables found:', tables.length);
  
  if (tables.length > 0) {
    // Get table structure
    const [columns] = await connection.execute('DESCRIBE activations');
    console.log('Columns:', columns.map(c => c.Field));
    
    // Get data
    const [data] = await connection.execute('SELECT * FROM activations LIMIT 5');
    console.log('Data count:', data.length);
    console.log('Data:', data);
  } else {
    console.log('Table does not exist');
  }
} catch (error) {
  console.error('Error:', error.message);
}

await connection.end();
