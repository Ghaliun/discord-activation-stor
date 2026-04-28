import { Client, GatewayIntentBits, Events } from 'discord.js';
import mysql from 'mysql2/promise';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
});

// Database connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'activation_store',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const GUILD_ID = process.env.DISCORD_GUILD_ID;
const VISITOR_ROLE_ID = process.env.DISCORD_VISITOR_ROLE_ID;
const PAID_ROLE_ID = process.env.DISCORD_PAID_ROLE_ID;

client.once(Events.ClientReady, () => {
  console.log(`✅ Discord Bot logged in as ${client.user.tag}`);
});

client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const connection = await pool.getConnection();
    
    // Check if this user has a pending activation
    const [rows] = await connection.execute(
      'SELECT id, activationType, status FROM activations WHERE discordId = ? AND status = ?',
      [member.id, 'active']
    );
    
    connection.release();
    
    if (rows && rows.length > 0) {
      const activation = rows[0];
      const roleId = activation.activationType === 'free' ? VISITOR_ROLE_ID : PAID_ROLE_ID;
      
      if (roleId) {
        const role = member.guild.roles.cache.get(roleId);
        if (role) {
          await member.roles.add(role);
          console.log(`✅ Added ${activation.activationType} role to ${member.user.tag}`);
        }
      }
    }
  } catch (error) {
    console.error('Error handling member join:', error);
  }
});

// Periodic check for pending activations
setInterval(async () => {
  try {
    const connection = await pool.getConnection();
    
    // Get all active activations that haven't been assigned yet
    const [rows] = await connection.execute(
      'SELECT id, discordId, activationType FROM activations WHERE status = ? AND roleAssigned = 0',
      ['active']
    );
    
    connection.release();
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    for (const activation of rows) {
      try {
        const member = await guild.members.fetch(activation.discordId);
        const roleId = activation.activationType === 'free' ? VISITOR_ROLE_ID : PAID_ROLE_ID;
        
        if (roleId) {
          const role = guild.roles.cache.get(roleId);
          if (role) {
            await member.roles.add(role);
            
            // Mark as assigned
            const conn = await pool.getConnection();
            await conn.execute(
              'UPDATE activations SET roleAssigned = 1 WHERE id = ?',
              [activation.id]
            );
            conn.release();
            
            console.log(`✅ Assigned ${activation.activationType} role to ${member.user.tag}`);
          }
        }
      } catch (error) {
        console.error(`Error assigning role to ${activation.discordId}:`, error);
      }
    }
  } catch (error) {
    console.error('Error in periodic check:', error);
  }
}, 30000); // Check every 30 seconds

client.login(process.env.DISCORD_BOT_TOKEN);
