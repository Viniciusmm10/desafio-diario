"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = void 0;
const validateBody = (requiredFields) => {
    return (req, res, next) => {
        const missingFields = requiredFields.filter(field => req.body[field] === undefined || req.body[field] === null);
        if (missingFields.length > 0) {
            res.status(400).json({
                error: 'Validation Error',
                message: `Missing required fields: ${missingFields.join(', ')}`
            });
            return;
        }
        next();
    };
};
exports.validateBody = validateBody;
