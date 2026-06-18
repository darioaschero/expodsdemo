/* ══════════════════════════════════════════════════════════════════
 * NURI · FACTORY · RENDER SMOKE (react-test-renderer · headless · R1)
 * ──────────────────────────────────────────────────────────────────
 * Mount each of the three frozen descriptors through the SAME factory →
 * no-throw + a committed snapshot of the rendered tree. Proves the
 * contract is consumable end-to-end on RN (decision 65.5 · X-wired).
 *
 * The factory is glyph-AGNOSTIC: for the icon part it injects the scope
 * foreground as `color` into the provided element. We use a stand-in glyph
 * to test that injection in ISOLATION (the real react-native-svg Icon is the
 * consumer's, exercised by the app · MyVault) — keeping the smoke about the
 * factory, not the SVG renderer.
 * ══════════════════════════════════════════════════════════════════ */

import * as React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Text, View } from 'react-native';
import { NuriThemeProvider } from '../../theme';
import { FactoryButton, FactoryIconAvatar, FactoryTopbar } from '../index';

const TestGlyph: React.FC<{ color?: string }> = ({ color }) => (
  <View accessibilityLabel={`glyph:${color ?? 'none'}`} />
);

function render(node: React.ReactElement): TestRenderer.ReactTestRenderer {
  let tr!: TestRenderer.ReactTestRenderer;
  act(() => {
    tr = TestRenderer.create(node);
  });
  return tr;
}

describe('render-smoke — all three descriptors mount headless', () => {
  test('FactoryButton — interactive (Pressable) · label part', () => {
    const tr = render(
      <NuriThemeProvider>
        <FactoryButton
          variants={{ variant: 'solid', size: 'md' }}
          content={{ label: 'Buy Bitcoin' }}
          onPress={() => undefined}
        />
      </NuriThemeProvider>,
    );
    expect(tr.toJSON()).toBeTruthy();
    expect(tr.toJSON()).toMatchSnapshot();
  });

  test('FactoryIconAvatar — static (View) · glyph inherits the scope fg', () => {
    const tr = render(
      <NuriThemeProvider>
        <FactoryIconAvatar variants={{ variant: 'soft' }} content={{ icon: <TestGlyph /> }} />
      </NuriThemeProvider>,
    );
    // soft → surface.soft.fg = chrome.light.textPrimary (#222013): colour-by-scope
    // delivered the surface foreground into the glyph (§12 · F-BOX-FG-1).
    expect(tr.root.findByProps({ accessibilityLabel: 'glyph:#222013' })).toBeTruthy();
    expect(tr.toJSON()).toMatchSnapshot();
  });

  test('FactoryTopbar — OPEN primitive · content pivot + positional leading', () => {
    const tr = render(
      <NuriThemeProvider>
        <FactoryTopbar variants={{ center: 'true' }} content={{ content: <Text>Title</Text> }}>
          <View accessibilityLabel="leading" />
        </FactoryTopbar>
      </NuriThemeProvider>,
    );
    expect(tr.toJSON()).toBeTruthy();
    expect(tr.toJSON()).toMatchSnapshot();
  });

  test('IconAvatar accent self-scope (Tier-2) overrides ambient (F-SCOPE-2)', () => {
    // solid under neutral/light self-scope → surface.solid.bg = #12110b (the
    // black solid · the same self-scope positive control the spec validates).
    const tr = render(
      <NuriThemeProvider mode="light" accent="lilac">
        <FactoryIconAvatar variants={{ variant: 'solid' }} accent="neutral" content={{ icon: <TestGlyph /> }} />
      </NuriThemeProvider>,
    );
    const root = tr.toJSON();
    expect(root).toBeTruthy();
    // the resolved black solid proves the prop won over the lilac ambient.
    expect(JSON.stringify(root)).toContain('#12110b');
  });
});
