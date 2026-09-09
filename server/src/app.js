'use strict';

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const apiRoutes = require('./routes/api');
const healthRoutes = require('./routes/health');
const { mountStatic, adminRoot } = require('./routes/static');
const { apiLimiter } = require('./middlewares/rateLimit');
const { notFoundHandler } = require('./middlewares/notFoundHandler');
const { errorHandler } = require('./middlewares/errorHandler');
const swaggerDocument = require('./docs/swagger');

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://cdnjs.cloudflare.com"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
    },
  },
}));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/health', healthRoutes);

app.use('/api/v1', apiLimiter, apiRoutes);

app.get('/admin/', (_req, res) => res.sendFile('index.html', { root: adminRoot }));
app.get('/admin', (_req, res) => res.redirect(301, '/admin/'));
app.use('/admin', express.static(adminRoot, { index: false }));

mountStatic(app);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
