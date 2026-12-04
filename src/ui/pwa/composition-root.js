// Single composition root (declared in src/registry.json → composition_roots).
// The only file outside infrastructure that may import a concrete adapter: it injects the
// web-storage adapter into the application service through the storage port.
import { createAssessmentService } from '../../application/services/assessment-service/main.js';
import { createWebStorageAdapter } from '../../infrastructure/adapters/web-storage-adapter/main.js';

export const service = createAssessmentService({ storage: createWebStorageAdapter() });
