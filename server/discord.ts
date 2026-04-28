/**
 * Discord Bot Integration
 * Handles role assignment and server interactions
 */

import { DISCORD_CONFIG } from "./products";

const DISCORD_API_BASE = "https://discord.com/api/v10";
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.warn("[Discord] BOT_TOKEN not configured");
}

/**
 * Assign a role to a user in Discord
 */
export async function assignRoleToUser(
  userId: string,
  roleId: string
): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.error("[Discord] BOT_TOKEN not configured");
    return false;
  }

  try {
    const response = await fetch(
      `${DISCORD_API_BASE}/guilds/${DISCORD_CONFIG.serverId}/members/${userId}/roles/${roleId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bot ${BOT_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error(`[Discord] Failed to assign role: ${error}`);
      return false;
    }

    console.log(
      `[Discord] Successfully assigned role ${roleId} to user ${userId}`
    );
    return true;
  } catch (error) {
    console.error("[Discord] Error assigning role:", error);
    return false;
  }
}

/**
 * Get user info from Discord
 */
export async function getUserInfo(userId: string) {
  if (!BOT_TOKEN) {
    console.error("[Discord] BOT_TOKEN not configured");
    return null;
  }

  try {
    const response = await fetch(
      `${DISCORD_API_BASE}/guilds/${DISCORD_CONFIG.serverId}/members/${userId}`,
      {
        headers: {
          Authorization: `Bot ${BOT_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      console.error(`[Discord] User not found: ${userId}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("[Discord] Error fetching user info:", error);
    return null;
  }
}

/**
 * Send a DM to a user
 */
export async function sendDMToUser(
  userId: string,
  message: string
): Promise<boolean> {
  if (!BOT_TOKEN) {
    console.error("[Discord] BOT_TOKEN not configured");
    return false;
  }

  try {
    // Create DM channel
    const dmResponse = await fetch(`${DISCORD_API_BASE}/users/@me/channels`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipient_id: userId,
      }),
    });

    if (!dmResponse.ok) {
      console.error("[Discord] Failed to create DM channel");
      return false;
    }

    const dmData = await dmResponse.json();
    const channelId = dmData.id;

    // Send message
    const msgResponse = await fetch(
      `${DISCORD_API_BASE}/channels/${channelId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bot ${BOT_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: message,
        }),
      }
    );

    if (!msgResponse.ok) {
      console.error("[Discord] Failed to send message");
      return false;
    }

    console.log(`[Discord] Successfully sent DM to user ${userId}`);
    return true;
  } catch (error) {
    console.error("[Discord] Error sending DM:", error);
    return false;
  }
}
