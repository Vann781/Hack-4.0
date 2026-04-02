const requiredVars = ['PORT', 'MONGO_URI', 'JWT_SECRET'];

module.exports = function validateEnv() {
  const missing = requiredVars.filter(v => !process.env[v]);
  if (missing.length > 0) {
    console.error(`Missing required env vars: ${missing.join(', ')}`);
    process.exit(1);
  }
};
