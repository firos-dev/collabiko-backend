"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
const class_validator_1 = require("class-validator");
function validateBody(dtoClass) {
    return async (req, res, next) => {
        const dto = Object.assign(new dtoClass(), req.body);
        const errors = await (0, class_validator_1.validate)(dto);
        if (errors.length > 0) {
            const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
            res.status(400).json({ success: false, message: messages[0] ?? 'Validation failed' });
            return;
        }
        req.body = dto;
        next();
    };
}
//# sourceMappingURL=validate.js.map