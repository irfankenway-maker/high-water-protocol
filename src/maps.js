// Every place there is.
import { block } from './level.js';
import { stack } from './maps/stack.js';
const ALL = { block, stack };
export const build = (id = 'block') => ALL[id]();
