import pg from 'pg';
const { Client } = pg;

async function setupDatabase() {
  // Try with URL-encoded password (@ becomes %40)
  const password = 'Sagar2003@';
  
  // Try multiple connection formats
  const connectionConfigs = [
    {
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: password,
      database: 'postgres',
    },
  ];

  for (const config of connectionConfigs) {
    console.log(`Trying connection to ${config.host}:${config.port}...`);
    const client = new Client(config);

    try {
      await client.connect();
      console.log('✓ Connected!');

      // Check if database exists
      const dbCheck = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = 'vibecode'"
      );

      if (dbCheck.rows.length === 0) {
        // Terminate any active connections to vibecode if it exists in some state
        await client.query(`
          SELECT pg_terminate_backend(pg_stat_activity.pid) 
          FROM pg_stat_activity 
          WHERE pg_stat_activity.datname = 'vibecode' 
          AND pid <> pg_backend_pid()
        `).catch(() => {});
        
        await client.query('CREATE DATABASE vibecode');
        console.log('✓ Database "vibecode" created!');
      } else {
        console.log('✓ Database "vibecode" already exists');
      }

      await client.end();
      console.log('\n✅ Done! Use this connection string:');
      console.log(`postgresql://postgres:${encodeURIComponent(password)}@localhost:5432/vibecode`);
      return;
      
    } catch (error: any) {
      console.log(`  ✗ ${error.message.split('\n')[0]}`);
      try { await client.end(); } catch {}
    }
  }
}

setupDatabase();
