import { createRemoteCoach } from "./remoteCoach";
import type { CoachService } from "./types";

/**
 * The app's coach. Replies come from /api/ai/coach: the AI coach, or the scripted demo coach
 * when the server runs in mock mode. The UI only ever sees CoachService.
 */
export const coach: CoachService = createRemoteCoach();

export type { CoachService, CoachReply, CoachRequest } from "./types";
