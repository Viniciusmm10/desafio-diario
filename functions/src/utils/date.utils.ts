
import * as dayjs from 'dayjs';

/**
 * Retorna a data atual no formato YYYY-MM-DD
 * Importante para garantir consistência nos IDs de documentos diários.
 */
export const getTodayDateString = (): string => {
  return dayjs().format('YYYY-MM-DD');
};

/**
 * Verifica se duas datas string são dias consecutivos.
 * @param lastDate Data anterior YYYY-MM-DD
 * @param currentDate Data atual YYYY-MM-DD
 */
export const isConsecutiveDay = (lastDate: string, currentDate: string): boolean => {
  const last = dayjs(lastDate);
  const current = dayjs(currentDate);
  // Diferença deve ser exatamente 1 dia
  return current.diff(last, 'day') === 1;
};

/**
 * Retorna a data de início da semana (Domingo)
 */
export const getStartOfWeek = (): string => {
  return dayjs().startOf('week').format('YYYY-MM-DD');
};
