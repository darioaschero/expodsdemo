/* ──────────────────────────────────────────────────────────────
 * NURI · DS CONTRACT · the single seam into the read-only spec
 * ──────────────────────────────────────────────────────────────
 * This is the ONLY file in the consumer that reaches into the
 * DesignSystemSpec snapshot. Everything else imports the contract
 * from here — so if the spec ever moves, exactly one path changes.
 *
 * "The emit IS the contract" — we import the generated build/*
 * artifacts (decision 35: build/ is generated, never re-derived
 * from styles/ or the CSS). We do NOT touch lib/ or styles/.
 *
 *   build/tokens.ts            runtime sets: chrome · accent · space
 *                              · size · radius · type (+ Accent/Theme)
 *   build/token-paths.ts       the TokenPath discriminated union
 *   build/icons.ts             IconName × weight SVG registry
 *   build/components/<name>.ts per-component numerics + TokenPath refs
 * ────────────────────────────────────────────────────────────── */

import {
  chrome,
  accent as accentTokens,
  space,
  size,
  radius,
  type as typeScale,
} from '../../DesignSystemSpec/build/tokens';
import type { Accent, Theme, TypeSize, TypeWeight, TypeStep } from '../../DesignSystemSpec/build/tokens';
import type { TokenPath } from '../../DesignSystemSpec/build/token-paths';
import { icons } from '../../DesignSystemSpec/build/icons';
import type { IconName, IconWeight } from '../../DesignSystemSpec/build/icons';

// Per-component specs (the literal numerics + TokenPath references the
// pipeline emits · decision 34). Imported, never re-typed.
import { button } from '../../DesignSystemSpec/build/components/button';
import { iconButton } from '../../DesignSystemSpec/build/components/icon-button';
import { tabBar as tabBarTokens } from '../../DesignSystemSpec/build/components/tab-bar';
import { list as listTokens } from '../../DesignSystemSpec/build/components/list';
import { listItem } from '../../DesignSystemSpec/build/components/list-item';
import { listInteractiveItem } from '../../DesignSystemSpec/build/components/list-interactive-item';
import { switchTokens } from '../../DesignSystemSpec/build/components/switch';
import { tabs as tabsTokens } from '../../DesignSystemSpec/build/components/tabs';

// ── The FROZEN descriptor contract (decision 65 · 65.3 · 65.6 · Guard F) ──
// The cross-repo authoring language the generic factory consumes: the
// composition schema (the five disjoint namespaces · 65.3 §6), the palette
// mapping ({variant|chrome} → {bg·fg·fgMuted·pressedBg} as TokenPath data ·
// build/palette.ts), and the three per-component descriptors (PURE DATA ·
// no theme thunk · 65.3 §7). The snapshot is refreshed to current nuri main;
// these are NEW in this refresh (the 2026-06-02 snapshot predated descriptors).
import { palette } from '../../DesignSystemSpec/build/palette';
import { compositionButtonDescriptor } from '../../DesignSystemSpec/build/descriptors/composition-button';
import { iconAvatarDescriptor } from '../../DesignSystemSpec/build/descriptors/icon-avatar';
import { topbarDescriptor } from '../../DesignSystemSpec/build/descriptors/topbar';
import type {
  SizeLeaf,
  RadiusLeaf,
  StackNS,
  BoxNS,
  TypographyNS,
  PaletteVariant,
  PaletteChrome,
  PaletteNS,
  InteractiveNS,
  NS,
  Part,
  El,
  PartAnatomy,
  PartMap,
  Axes,
  Variants,
  Descriptor,
} from '../../DesignSystemSpec/build/descriptors/schema';

export {
  chrome,
  accentTokens,
  space,
  size,
  radius,
  typeScale,
  icons,
  button,
  iconButton,
  tabBarTokens,
  listTokens,
  listItem,
  listInteractiveItem,
  switchTokens,
  tabsTokens,
  // descriptor contract
  palette,
  compositionButtonDescriptor,
  iconAvatarDescriptor,
  topbarDescriptor,
};

export type { Accent, Theme, TypeSize, TypeWeight, TypeStep, TokenPath, IconName, IconWeight };

// The frozen descriptor schema types (decision 65.6 · Guard F). `SpaceLeaf`
// and `TypeKey` are intentionally NOT re-exported here — `theme.tsx` already
// owns those names in the public barrel (structurally identical aliases);
// the factory imports them from `theme` to avoid an `export *` name clash.
export type {
  SizeLeaf,
  RadiusLeaf,
  StackNS,
  BoxNS,
  TypographyNS,
  PaletteVariant,
  PaletteChrome,
  PaletteNS,
  InteractiveNS,
  NS,
  Part,
  El,
  PartAnatomy,
  PartMap,
  Axes,
  Variants,
  Descriptor,
};
