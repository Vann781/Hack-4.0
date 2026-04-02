const express = require('express');
const cors    = require('cors');
const errorHandler = require('./middleware/errorHandler');

const authRoutes     = require('./routes/auth.routes');
const citizenRoutes  = require('./routes/citizen.routes');
const officialRoutes = require('./routes/official.routes');
const adminRoutes    = require('./routes/admin.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',     authRoutes);
app.use('/api/citizen',  citizenRoutes);
app.use('/api/official', officialRoutes);
app.use('/api/admin',    adminRoutes);

app.use(errorHandler);

module.exports = app;
