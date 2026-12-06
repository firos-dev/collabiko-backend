"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const notification_1 = require("../services/notification");
const enums_1 = require("../types/enums");
const notificationEvents_1 = require("../services/notificationEvents");
const router = (0, express_1.Router)();
/**
 * Server-Sent Events (SSE) endpoint for real-time notifications.
 * Replaces polling with event-driven server pushes.
 */
router.get('/stream', auth_1.authenticate, (req, res) => {
    const user = req.user;
    // Set SSE Headers
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
    });
    // Initial handshake comment
    res.write(`: connected as user ${user.id}\n\n`);
    // Event listener for real-time notifications sent to this user
    const onNotification = (notification) => {
        res.write(`data: ${JSON.stringify(notification)}\n\n`);
    };
    const eventKey = `notification:${user.id}`;
    notificationEvents_1.notificationEvents.on(eventKey, onNotification);
    // Keep-alive heartbeat every 20 seconds to prevent proxy / browser timeout
    const heartbeat = setInterval(() => {
        res.write(': heartbeat\n\n');
    }, 20000);
    req.on('close', () => {
        clearInterval(heartbeat);
        notificationEvents_1.notificationEvents.off(eventKey, onNotification);
        res.end();
    });
});
router.get('/', auth_1.authenticate, async (req, res) => {
    try {
        const user = req.user;
        const type = req.query.type;
        const unreadOnly = req.query.unreadOnly === 'true';
        const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
        const offset = req.query.offset != null ? Number(req.query.offset) : undefined;
        const result = await (0, notification_1.listNotifications)(user.id, {
            type: type && Object.values(enums_1.NotificationType).includes(type) ? type : undefined,
            unreadOnly,
            limit,
            offset,
        });
        const unread = await (0, notification_1.getUnreadCount)(user.id);
        res.json({ success: true, data: { ...result, unreadCount: unread } });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to list notifications';
        res.status(500).json({ success: false, message: msg });
    }
});
router.patch('/:id/read', auth_1.authenticate, async (req, res) => {
    try {
        const updated = await (0, notification_1.markAsRead)(req.params.id, req.user.id);
        if (!updated) {
            res.status(404).json({ success: false, message: 'Notification not found' });
            return;
        }
        res.json({ success: true, data: updated });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to update';
        res.status(500).json({ success: false, message: msg });
    }
});
router.post('/read-all', auth_1.authenticate, async (req, res) => {
    try {
        const count = await (0, notification_1.markAllAsRead)(req.user.id);
        res.json({ success: true, data: { marked: count } });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to mark all read';
        res.status(500).json({ success: false, message: msg });
    }
});
router.delete('/:id', auth_1.authenticate, async (req, res) => {
    try {
        const ok = await (0, notification_1.deleteNotification)(req.params.id, req.user.id);
        if (!ok) {
            res.status(404).json({ success: false, message: 'Notification not found' });
            return;
        }
        res.json({ success: true });
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to delete';
        res.status(500).json({ success: false, message: msg });
    }
});
exports.notificationRoutes = router;
//# sourceMappingURL=notifications.js.map