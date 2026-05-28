"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const morgan_1 = __importDefault(require("morgan"));
const logger_1 = require("./config/logger");
const security_1 = require("./middleware/security");
const errorHandler_1 = require("./middleware/errorHandler");
const notFound_1 = require("./middleware/notFound");
const routes_1 = require("./routes");
const auth_1 = require("./routes/auth");
const contact_1 = require("./routes/contact");
const influencers_1 = require("./routes/influencers");
const campaigns_1 = require("./routes/campaigns");
const notifications_1 = require("./routes/notifications");
const messages_1 = require("./routes/messages");
const brands_1 = require("./routes/brands");
/**
 * Morgan: do not log request body to avoid password_hash or tokens in logs.
 * Use default format (method, url, status, response time) only.
 */
const morganStream = {
    write: (text) => logger_1.logger.info(text.trim()),
};
const app = (0, express_1.default)();
app.use(security_1.helmetMiddleware);
app.use(security_1.corsMiddleware);
app.use(security_1.rateLimitMiddleware);
app.use(security_1.hppMiddleware);
app.use(express_1.default.json({ limit: '10kb' }));
app.use((0, morgan_1.default)('combined', { stream: morganStream }));
app.use('/api', routes_1.routes);
app.use('/api/auth', auth_1.authRoutes);
app.use('/api/contact', contact_1.contactRoutes);
app.use('/api/influencers', influencers_1.influencerRoutes);
app.use('/api/campaigns', campaigns_1.campaignRoutes);
app.use('/api/notifications', notifications_1.notificationRoutes);
app.use('/api/messages', messages_1.messageRoutes);
app.use('/api/brands', brands_1.brandRoutes);
app.use(notFound_1.notFound);
app.use(errorHandler_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map