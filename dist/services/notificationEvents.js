"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationEvents = void 0;
exports.emitNotification = emitNotification;
const events_1 = require("events");
class NotificationEventEmitter extends events_1.EventEmitter {
}
exports.notificationEvents = new NotificationEventEmitter();
// Increase max listeners for concurrent connected users
exports.notificationEvents.setMaxListeners(2000);
function emitNotification(notification) {
    if (notification && notification.userId) {
        exports.notificationEvents.emit(`notification:${notification.userId}`, notification);
    }
}
//# sourceMappingURL=notificationEvents.js.map