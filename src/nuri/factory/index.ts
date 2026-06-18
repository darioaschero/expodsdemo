/* ══════════════════════════════════════════════════════════════════
 * NURI · FACTORY · public surface
 * ──────────────────────────────────────────────────────────────────
 * The generic descriptor → RN factory (decision 65 · 65.5 X-wired). ALONGSIDE
 * the hand-written src/nuri/components/* (the golden reference) — proves the
 * frozen contract is consumable end-to-end, it does NOT replace them (R3 ·
 * clean-slate retirement is LAST · 65.5).
 *
 * GENERICITY, demonstrated: the three pre-built components below are the SAME
 * createNuriComponent applied to the three frozen descriptors — zero
 * per-component code.
 * ══════════════════════════════════════════════════════════════════ */

export { buildNuriTheme, INTERACTION_BASELINE } from './theme';
export type { NuriTheme, SurfaceRole, ChromeRole } from './theme';

export {
  resolveNS,
  resolveAnatomy,
  flattenPart,
  toUnistylesRecipe,
  recipeFor,
  assertNever,
} from './resolve';
export type {
  ResolvedNode,
  ResolvedPalette,
  AnatomyNode,
  PartFlat,
  Selection,
  State,
  CompoundVariant,
  PartRecipe,
  ComponentRecipe,
} from './resolve';

export { createNuriComponent, NuriSurfaceContext } from './createNuriComponent';
export type { NuriComponentProps } from './createNuriComponent';

import { createNuriComponent } from './createNuriComponent';
import {
  compositionButtonDescriptor,
  iconAvatarDescriptor,
  topbarDescriptor,
} from '../contract';

// The three frozen descriptors, each through the SAME factory.
export const FactoryButton = createNuriComponent(compositionButtonDescriptor, 'FactoryButton');
export const FactoryIconAvatar = createNuriComponent(iconAvatarDescriptor, 'FactoryIconAvatar');
export const FactoryTopbar = createNuriComponent(topbarDescriptor, 'FactoryTopbar');
