"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
function notFound(req, res) {
    res.status(404).json({
        success: false,
        message: `Not found: ${req.method} ${req.originalUrl}`,
    });
}
//# sourceMappingURL=notFound.js.map