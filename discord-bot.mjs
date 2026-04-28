import { Client, GatewayIntentBits, Events, ChannelType } from 'discord.js';
import mysql from 'mysql2/promise';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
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

console.log('[Bot] Starting with config:', {
  GUILD_ID,
  VISITOR_ROLE_ID,
  PAID_ROLE_ID,
});

client.once(Events.ClientReady, () => {
  console.log(`✅ Discord Bot logged in as ${client.user.tag}`);
  console.log(`✅ Bot is ready to assign roles`);
});

client.on(Events.GuildMemberAdd, async (member) => {
  console.log(`[Bot] New member joined: ${member.user.tag} (${member.id})`);
  
  try {
    const connection = await pool.getConnection();
    
    // Check if this user has an active activation
    const [rows] = await connection.execute(
      'SELECT id, activationType, status FROM activations WHERE discordId = ? AND status = ?',
      [member.id, 'active']
    );
    
    connection.release();
    
    if (rows && rows.length > 0) {
      const activation = rows[0];
      const roleId = activation.activationType === 'free' ? VISITOR_ROLE_ID : PAID_ROLE_ID;
      
      console.log(`[Bot] Found active activation for ${member.user.tag}:`, activation);
      
      if (roleId) {
        const role = member.guild.roles.cache.get(roleId);
        if (role) {
          await member.roles.add(role);
          console.log(`✅ Added ${activation.activationType} role to ${member.user.tag}`);
        } else {
          console.error(`❌ Role not found: ${roleId}`);
        }
      } else {
        console.error(`❌ Role ID not configured for ${activation.activationType}`);
      }
    } else {
      console.log(`[Bot] No active activation found for ${member.id}`);
    }
  } catch (error) {
    console.error('❌ Error handling member join:', error);
  }
});

// Periodic check for pending activations
setInterval(async () => {
  try {
    const connection = await pool.getConnection();
    
    // Get all active activations
    const [rows] = await connection.execute(
      'SELECT id, discordId, activationType FROM activations WHERE status = ?',
      ['active']
    );
    
    connection.release();
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) {
      console.error('❌ Guild not found');
      return;
    }
    
    console.log(`[Bot] Checking ${rows.length} active activations...`);
    
    for (const activation of rows) {
      try {
        const member = await guild.members.fetch(activation.discordId).catch(() => null);
        
        if (!member) {
          console.log(`[Bot] Member not found: ${activation.discordId}`);
          continue;
        }
        
        const roleId = activation.activationType === 'free' ? VISITOR_ROLE_ID : PAID_ROLE_ID;
        
        if (!roleId) {
          console.error(`❌ Role ID not configured for ${activation.activationType}`);
          continue;
        }
        
        const role = guild.roles.cache.get(roleId);
        if (!role) {
          console.error(`❌ Role not found: ${roleId}`);
          continue;
        }
        
        // Check if member already has the role
        if (!member.roles.cache.has(roleId)) {
          await member.roles.add(role);
          console.log(`✅ Assigned ${activation.activationType} role to ${member.user.tag}`);
        }
      } catch (error) {
        console.error(`❌ Error assigning role to ${activation.discordId}:`, error.message);
      }
    }
  } catch (error) {
    console.error('❌ Error in periodic check:', error);
  }
}, 30000); // Check every 30 seconds

client.on(Events.Error, error => {
  console.error('❌ Discord client error:', error);
});

client.on(Events.Warn, warning => {
  console.warn('⚠️ Discord warning:', warning);
});

client.login(process.env.DISCORD_BOT_TOKEN);
