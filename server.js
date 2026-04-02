require('dotenv').config();
const app        = require('./src/app');
const connectDB  = require('./src/config/db');
const { startEscalationJob } = require('./src/services/escalation.service');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startEscalationJob();
  app.listen(PORT, () => console.log(`Server on port ${PORT}`));
});
