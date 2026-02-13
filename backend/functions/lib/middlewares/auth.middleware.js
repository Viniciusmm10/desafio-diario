"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const firestore_1 = require("../services/firestore");
const authenticate = async (req, res, next) => {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");
    if (type !== "Bearer" || !token) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    try {
        const decoded = await firestore_1.admin.auth().verifyIdToken(token);
        req.user = decoded;
        next();
    }
    catch {
        res.status(401).json({ error: "Unauthorized" });
    }
};
exports.authenticate = authenticate;
