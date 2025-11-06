
export const ASPECT_RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"] as const;
export type AspectRatio = typeof ASPECT_RATIOS[number];

export const LOCAL_STORAGE_KEY = 'ai_image_gen_user_email';
export const LOCAL_STORAGE_HISTORY_KEY = 'ai_image_gen_history';
