/* ══════════════════════════════════════════════════════════════════
 * NURI · FACTORY · createNuriComponent (the generic RN factory)
 * ──────────────────────────────────────────────────────────────────
 * ONE factory, schema-driven (decision 65 · 65.5 "X-wired" — the RN proof
 * lives HERE now). Given a frozen descriptor it returns an RN component that
 * walks the anatomy and renders each part as its `el`, applying the resolved
 * namespace styles (resolve.ts). NO per-component code — the same function
 * builds Button, IconAvatar and Topbar (genericity).
 *
 * The data/behaviour split (decision 65):
 *   · DATA (descriptor)   → structure + the five-namespace composition.
 *   · BEHAVIOUR (factory) → Pressable + the `pressed` render-prop (F-PRESSED-1),
 *     disabled a11y state (F-DISABLED-1), the colour-by-scope pass-through
 *     (F-BOX-FG-1 · RN has no `currentColor`), accessibilityRole/Label. The
 *     `interactive` opt-in (65.4) says WHICH effects; this file does HOW.
 *
 * Foreground (§12): a `palette` node PROVIDES its resolved fg; descendant
 * text/icon parts INHERIT it (threaded down the render, never re-passed as
 * descriptor data). Also published via NuriSurfaceContext so propless runtime
 * children placed in an OPEN primitive's slot inherit it too.
 * ══════════════════════════════════════════════════════════════════ */

import * as React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Accent, Descriptor, Axes, Part } from '../contract';
import { typeStyle, useNuriTheme } from '../theme';
import { buildNuriTheme } from './theme';
import type { NuriTheme } from './theme';
import {
  resolveAnatomy,
  flattenPart,
  assertNever,
} from './resolve';
import type { AnatomyNode, Selection } from './resolve';

// §12 surface context — the resolved foreground a surface provides to propless
// descendants (colour-from-scope · F-BOX-FG-1). A direct provided value, NOT a
// named-theme switch (resolver-model §12).
export const NuriSurfaceContext = React.createContext<{ foreground?: string }>({});

export type NuriComponentProps = {
  // the selected axis values, e.g. { variant: 'solid', size: 'md' }
  variants?: Selection;
  // Tier-2 self-scope — wins over ambient accent (decision 27/62 · F-SCOPE-2)
  accent?: Accent;
  disabled?: boolean;
  onPress?: () => void;
  // per-part content: a label STRING (text part), an icon ELEMENT (icon part),
  // or the children of a view part (e.g. the Topbar content-pivot).
  content?: Partial<Record<Part, React.ReactNode>>;
  // positional children for an OPEN primitive's host slot (the author places
  // leading/trailing around the pivot · decision 64).
  children?: React.ReactNode;
  // a11y accessible name for icon-only / interactive controls (F-ARIA-LABEL-1).
  accessibilityLabel?: string;
};

type RenderCtx<A extends Axes> = {
  descriptor: Descriptor<A>;
  theme: NuriTheme;
  mode: 'light' | 'dark';
  selection: Selection;
  disabled: boolean;
  onPress?: () => void;
  content: Partial<Record<Part, React.ReactNode>>;
  openChildren?: React.ReactNode;
  accessibilityLabel?: string;
};

function renderPart<A extends Axes>(
  node: AnatomyNode,
  ctx: RenderCtx<A>,
  inheritedFg: string | undefined,
): React.ReactElement {
  const flat = flattenPart(ctx.descriptor, ctx.theme, ctx.mode, node.name, ctx.selection, {
    pressed: false,
    disabled: ctx.disabled,
  });
  const fg = flat.node.fg ?? inheritedFg;

  switch (node.el) {
    case 'view': {
      const childEls = node.children.map((child) => renderPart(child, ctx, fg));
      const isRoot = node.name === 'root';
      // Keyed children: the part elements are keyed by name; the part's own
      // content + an open primitive's positional slot get stable keys too.
      const ownContent = ctx.content[node.name];
      const kids: React.ReactNode[] = [];
      if (ownContent != null) kids.push(<React.Fragment key="__content">{ownContent}</React.Fragment>);
      if (isRoot && node.open && ctx.openChildren != null) {
        kids.push(<React.Fragment key="__open">{ctx.openChildren}</React.Fragment>);
      }
      kids.push(...childEls);
      // §12 — publish the surface fg to propless runtime descendants.
      const body =
        flat.node.fg !== undefined ? (
          <NuriSurfaceContext.Provider value={{ foreground: flat.node.fg }}>{kids}</NuriSurfaceContext.Provider>
        ) : (
          kids
        );

      // Interactive node → Pressable; behaviour is the factory's (65). The
      // `pressed` render-prop re-flattens the state cell (F-PRESSED-1).
      if (flat.node.interactive) {
        return (
          <Pressable
            key={node.name}
            onPress={ctx.onPress}
            disabled={ctx.disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: ctx.disabled }}
            accessibilityLabel={ctx.accessibilityLabel}
            style={({ pressed }) =>
              flattenPart(ctx.descriptor, ctx.theme, ctx.mode, node.name, ctx.selection, {
                pressed,
                disabled: ctx.disabled,
              }).style
            }
          >
            {body}
          </Pressable>
        );
      }
      return (
        <View key={node.name} style={flat.style}>
          {body}
        </View>
      );
    }

    case 'text': {
      // The descriptor names a type STEP; the factory expands it (54/55). The
      // colour comes from scope (own palette > inherited surface fg · §12).
      return (
        <Text
          key={node.name}
          style={[flat.node.typeKey ? typeStyle(flat.node.typeKey) : null, fg ? { color: fg } : null, flat.style]}
        >
          {ctx.content[node.name]}
        </Text>
      );
    }

    case 'icon': {
      // A glyph leaf — the factory is glyph-AGNOSTIC: it renders the provided
      // icon element and injects the scope foreground as `color` (the Icon
      // `color`/currentColor channel). What renders the glyph is the consumer's.
      const el = ctx.content[node.name];
      if (React.isValidElement(el)) {
        return React.cloneElement(el as React.ReactElement<{ color?: string }>, { key: node.name, color: fg });
      }
      return <React.Fragment key={node.name} />;
    }

    default:
      return assertNever(node.el, 'el');
  }
}

// createNuriComponent · descriptor → a generic RN component. The SAME function
// for all three frozen descriptors (no per-component branching).
export function createNuriComponent<A extends Axes>(
  descriptor: Descriptor<A>,
  displayName = 'NuriComponent',
): React.FC<NuriComponentProps> {
  const anatomy = resolveAnatomy(descriptor);

  const Component: React.FC<NuriComponentProps> = ({
    variants = {},
    accent: accentProp,
    disabled = false,
    onPress,
    content = {},
    children,
    accessibilityLabel,
  }) => {
    const { mode, accent: ambientAccent } = useNuriTheme();
    const accent: Accent = accentProp ?? ambientAccent; // Tier-2 self-scope
    const theme = React.useMemo(() => buildNuriTheme(accent, mode), [accent, mode]);
    const ambient = React.useContext(NuriSurfaceContext);

    return renderPart(
      anatomy,
      {
        descriptor,
        theme,
        mode,
        selection: variants,
        disabled,
        onPress,
        content,
        openChildren: children,
        accessibilityLabel,
      },
      ambient.foreground,
    );
  };

  Component.displayName = displayName;
  return Component;
}
