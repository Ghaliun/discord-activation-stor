/**
 * Stripe Products Configuration
 * Define all products and pricing here
 */

export const ACTIVATION_PRODUCTS = {
  FREE: {
    id: "free_activation",
    name: "Free Activation",
    description: "Get instant access with Visitor role",
    price: 0, // Free
    roleId: "1493037773547110401", // Visitor role
  },
  INSTANT: {
    id: "instant_activation",
    name: "Instant Interview Activation",
    description: "Get instant access with Interview role - $5",
    price: 500, // $5.00 in cents
    currency: "usd",
    roleId: "1493037775442808992", // مقابلة فورية role
  },
};

export const DISCORD_CONFIG = {
  serverId: "1493037554272829462",
  roles: {
    visitor: "1493037773547110401",
    instantInterview: "1493037775442808992",
  },
};
