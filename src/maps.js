// Every place there is.
import { block } from './level.js';
import { stack } from './maps/stack.js';
import { lantern } from './maps/lantern.js';
import { port } from './maps/port.js';
import { marina } from './maps/marina.js';
import { base } from './maps/base.js';
const ALL = { block, stack, lantern, port, marina, base };
export const build = (id = 'block') => ALL[id]();
