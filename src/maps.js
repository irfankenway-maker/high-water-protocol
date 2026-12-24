// Every place there is.
import { block } from './level.js';
import { stack } from './maps/stack.js';
import { base } from './maps/base.js';
const ALL = { block, stack, base };
export const build = (id = 'block') => ALL[id]();
