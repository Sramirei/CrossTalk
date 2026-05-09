// Logger estructurado simple, niveles info / warn / error
const ts = () => new Date().toISOString();

export const logger = {
  info:  (op, data = {}) => console.info(`[${ts()}] INFO  ${op}`, data),
  warn:  (op, data = {}) => console.warn(`[${ts()}] WARN  ${op}`, data),
  error: (op, err, data = {}) =>
    console.error(`[${ts()}] ERROR ${op}`, { message: err?.message, ...data }),
};
