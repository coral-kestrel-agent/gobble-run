// Tuning for Gobble Run: every number the game balances on, in one place.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452; // top edge of the ground strip

export const GRAVITY = 2100; // px/s^2
export const JUMP_VEL = 860; // px/s, first jump
export const DOUBLE_JUMP_VEL = 760; // px/s, second jump
export const RUN_START = 265; // px/s world scroll at the whistle
export const RUN_MAX = 560; // px/s at full panic
export const RAMP_PER_M = 0.55; // px/s gained per metre run
export const ESCAPE_AT_M = 1500; // metres to the woods = escaped

export const TURKEY_X = 210; // the turkey's fixed screen x; the world moves
export const TURKEY_W = 62;
export const TURKEY_H = 54;

export const FARMER_MIN_GAP = 120; // px behind the turkey when calm
export const FARMER_MAX_GAP = 340; // px behind when the turkey is flying
export const STUMBLE_GAP = 26; // gap at which a stumble becomes a catch

export const LIVES = 3;
export const STUMBLE_FREEZE = 0.55; // seconds the turkey tangles after a hit
export const INVULN_AFTER_HIT = 1.4; // seconds of grace after a stumble

export const CORN_SCORE = 25;
export const NEAR_MISS_SCORE = 10;
