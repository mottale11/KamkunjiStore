import bcrypt from 'bcrypt';
import { Pool } from '@neondatabase/serverless';

async function createAdmin() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    const hashedPassword = await bcrypt.hash('$Moses321', 10);
    
    const result = await pool.query(`
      INSERT INTO admin_users (email, password, name, created_at) 
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (email) 
      DO UPDATE SET 
        password = EXCLUDED.password,
        name = EXCLUDED.name
      RETURNING id, email, name
    `, ['mosesmwai609@gmail.com', hashedPassword, 'Moses Mwai']);
    
    console.log('Admin user created/updated:', result.rows[0]);
  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    await pool.end();
  }
}

createAdmin();