"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStartOfWeek = exports.isConsecutiveDay = exports.getTodayDateString = void 0;
const dayjs_1 = __importDefault(require("dayjs"));
/**
 * Retorna a data atual no formato YYYY-MM-DD
 * Importante para garantir consistência nos IDs de documentos diários.
 */
const getTodayDateString = () => {
    return (0, dayjs_1.default)().format('YYYY-MM-DD');
};
exports.getTodayDateString = getTodayDateString;
/**
 * Verifica se duas datas string são dias consecutivos.
 * @param lastDate Data anterior YYYY-MM-DD
 * @param currentDate Data atual YYYY-MM-DD
 */
const isConsecutiveDay = (lastDate, currentDate) => {
    const last = (0, dayjs_1.default)(lastDate);
    const current = (0, dayjs_1.default)(currentDate);
    // Diferença deve ser exatamente 1 dia
    return current.diff(last, 'day') === 1;
};
exports.isConsecutiveDay = isConsecutiveDay;
/**
 * Retorna a data de início da semana (Domingo)
 */
const getStartOfWeek = () => {
    return (0, dayjs_1.default)().startOf('week').format('YYYY-MM-DD');
};
exports.getStartOfWeek = getStartOfWeek;
