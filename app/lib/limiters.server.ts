import { createLimiter } from "./limits";

// In-memory, per server instance. See ARCHITECTURE.md for the limits of this.
export const reportsPerIp = createLimiter(20, 10 * 60 * 1000); // 20 reports per IP per 10 minutes
export const reportsPerDay = createLimiter(2000, 24 * 60 * 60 * 1000);
export const leadsPerIp = createLimiter(5, 10 * 60 * 1000); // 5 sign-ups per IP per 10 minutes
export const emailsPerDay = createLimiter(90, 24 * 60 * 60 * 1000); // stays under the free email limit
