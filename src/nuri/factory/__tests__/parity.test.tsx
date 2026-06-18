/* ══════════════════════════════════════════════════════════════════
 * NURI · FACTORY · FAITHFULNESS ANCHOR
 * ──────────────────────────────────────────────────────────────────
 * The generic factory's RESOLVED STYLES must equal the hand-written
 * golden reference (src/nuri/components/Button.tsx) across the full
 * variant × size × accent × mode matrix (+ rest/pressed/disabled state).
 * The button-matrix parity that was type-checked in the nuri mirror,
 * now RENDERED here (decision 65.5 · the proof relocates to expodsdemo).
 *
 * Both components are mounted via react-test-renderer; the root Pressable's
 * `style` render-prop is invoked for {pressed:false}/{pressed:true} and
 * flattened, and the label Text style is flattened — then deep-equal'd. We
 * compare ACTUAL rendered output, not a re-derivation, and touch nothing in
 * the golden reference. (Hand-written Button covers variant solid|soft; ghost
 * is factory-only and is proven by resolve.test + render-smoke instead.)
 * ══════════════════════════════════════════════════════════════════ */

import * as React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { NuriThemeProvider } from '../../theme';
import { Button } from '../../components/Button';
import type { ButtonVariant, ButtonSize } from '../../components/Button';
import { FactoryButton } from '../index';
import type { Accent, Theme } from '../../contract';

type Probe = {
  rest: Record<string, unknown>;
  pressed: Record<string, unknown>;
  text: Record<string, unknown> | undefined;
};

// Both the hand Button and the factory render the interactive root as a
// Pressable with a `style` RENDER-PROP (a function) — that function node is
// the unambiguous anchor (findByType(Pressable) doesn't match under the RN
// jest mock). The label is the node rendering the 'Label' string.
function mountProbe(node: React.ReactElement): Probe {
  let tr!: TestRenderer.ReactTestRenderer;
  act(() => {
    tr = TestRenderer.create(node);
  });
  type Styled = { props: { style?: unknown; children?: unknown } };
  const fnNode = tr.root.findAll((n) => typeof (n as Styled).props.style === 'function')[0];
  const sfn = fnNode.props.style as (s: { pressed: boolean }) => unknown;
  const flat = (pressed: boolean) =>
    StyleSheet.flatten(sfn({ pressed }) as never) as unknown as Record<string, unknown>;
  // require a style too — the Button composite also carries children='Label'
  // but no style; the label <Text> is the styled one.
  const textNode = tr.root.findAll(
    (n) => (n as Styled).props.children === 'Label' && (n as Styled).props.style != null,
  )[0];
  return {
    rest: flat(false),
    pressed: flat(true),
    text: textNode
      ? (StyleSheet.flatten(textNode.props.style as never) as unknown as Record<string, unknown>)
      : undefined,
  };
}

const wrap = (mode: Theme, accent: Accent, child: React.ReactNode) => (
  <NuriThemeProvider mode={mode} accent={accent}>
    {child}
  </NuriThemeProvider>
);

const VARIANTS: ButtonVariant[] = ['solid', 'soft'];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];
const ACCENTS: Accent[] = ['lilac', 'neutral'];
const MODES: Theme[] = ['light', 'dark'];

describe('factory resolved-styles == hand-written Button (the matrix)', () => {
  for (const accent of ACCENTS) {
    for (const mode of MODES) {
      for (const variant of VARIANTS) {
        for (const size of SIZES) {
          test(`${variant}/${size} · ${accent}/${mode}`, () => {
            const hand = mountProbe(
              wrap(mode, accent, <Button variant={variant} size={size}>Label</Button>),
            );
            const fac = mountProbe(
              wrap(mode, accent, <FactoryButton variants={{ variant, size }} content={{ label: 'Label' }} />),
            );

            // rest geometry + variant fill + flex box
            expect(fac.rest).toEqual(hand.rest);
            // pressed: the variant pressed-bg swap + press-scale (F-PRESSED-1)
            expect(fac.pressed).toEqual(hand.pressed);
            // label: typeStyle(size→step) + the scope foreground (§12)
            expect(fac.text).toEqual(hand.text);

            // disabled cell: opacity, no scale (F-DISABLED-1)
            const handD = mountProbe(
              wrap(mode, accent, <Button variant={variant} size={size} disabled>Label</Button>),
            );
            const facD = mountProbe(
              wrap(mode, accent, <FactoryButton variants={{ variant, size }} disabled content={{ label: 'Label' }} />),
            );
            expect(facD.rest).toEqual(handD.rest);
          });
        }
      }
    }
  }
});
