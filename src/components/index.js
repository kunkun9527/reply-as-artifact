// Component registry: fenced-block language name → component. Each component exports { name, summary, syntax, example, render(text, ctx) }.
import callout from './callout.js';
import kv from './kv.js';
import timeline from './timeline.js';
import annot from './annot.js';
import tree from './tree.js';
import limits from './limits.js';
import sequence from './sequence.js';
import flow from './flow.js';
import state from './state.js';
import er from './er.js';
import classDiagram from './class.js';
import api from './api.js';
import ask from './ask.js';
import whatIf from './what-if.js';
import interview from './interview.js';
import mockup from './mockup.js';
import chart from './chart.js';
import steps from './steps.js';
import stats from './stats.js';
import compare from './compare.js';
import review from './review.js';

export { ComponentError } from './error.js';

const ALL = [callout, kv, timeline, annot, tree, limits, chart, sequence, flow, state, er, classDiagram, api, ask, whatIf, interview, mockup, steps, stats, compare, review];

export const COMPONENTS = new Map(ALL.map((c) => [c.name, c]));
export const RAW_LANGS = new Set(['html', 'svg']);
