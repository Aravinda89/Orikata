import { bookmark, cat, cup, dog, heart, plane } from './beginner.js';
import { cicada, frog, helmet, house, shirt, swan } from './easy.js';
import { box } from './box.js';
import { pinwheel } from './pinwheel.js';
import { boat } from './boat.js';
import { crane, flapping } from './birds.js';
import { lily } from './lily.js';
import { toad } from './toad.js';
import { miura } from './miura.js';
import { school } from './school.js';

export { school };
export const levels = [
  { n: 1, name: 'First folds', text: 'Only straight folds. No experience needed.' },
  { n: 2, name: 'Layers', text: 'Choose which layers to fold, and turn a point inside out.' },
  { n: 3, name: 'Bases', text: 'Collapse a whole sheet at once and build in three dimensions.' },
  { n: 4, name: 'Mastery', text: 'Long sequences, thin points and folds that move together.' },
];
// Every model, in the order they should be learned.
export const lessons = [dog, cat, bookmark, heart, cup, plane, house, cicada, shirt, helmet, swan, frog, pinwheel, boat, box, flapping, crane, lily, toad, miura];
