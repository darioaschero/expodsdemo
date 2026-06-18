# Nuri · Expo DS demo — the consumable factory example

A standalone **Expo / React Native** app that *consumes* the **Nuri design-system spec**
(`./DesignSystemSpec/build/`, a read-only snapshot of the frozen contract). It is the **example the
RN team copies**: a single generic **descriptor factory** that turns the frozen, platform-agnostic
descriptors (`build/descriptors/*`) into ergonomic, 1:1-with-web RN components — with a
react-test-renderer render-smoke as the ongoing consumability guard.

> This repo is the **X-wired RN render proof** (nuri decision 65.5): the spec repo owns + freezes the
> contract; the RN render lives here. (It began as a hand-written migration demo; those mirrors are
> now **retired** — the factory is the single, real consumer.)

## What's here

```
DesignSystemSpec/build/       read-only frozen contract (consume it, never edit)
  descriptors/*               the 3 per-component descriptors + the schema (the contract)
  palette.ts                  the {variant|chrome} → {bg·fg·pressedBg} mapping
  tokens.ts · token-paths.ts · icons.ts · components/*
src/nuri/
  contract.ts                 the ONE seam into DesignSystemSpec/build/*
  theme.tsx                   NuriThemeProvider · NuriScope · useNuriTheme · resolveToken · typeStyle
  factory/
    theme.ts                  the resolver-model §11 Unistyles-SHAPED baseline theme
    resolve.ts                the generic engine: 5 namespaces → RN + the Unistyles recipe
    createNuriComponent.tsx   descriptor → an ergonomic, typed RN component (the 1:1 API)
    index.ts                  exports Button · IconAvatar · Topbar (the 3 frozen descriptors)
    __tests__/                resolve + render-smoke (jest + react-test-renderer)
  index.ts                    public barrel
src/screens/
  Demo.tsx                    the example screen (factory components · light/dark · NuriScope)
  DemoIcon.tsx                the consumer's glyph glue (react-native-svg + the icons registry)
App.tsx                       mounts Demo full-screen
```

## The 1:1 consumer API

The factory derives a **typed named-prop** surface from each descriptor's axes, so the RN call site
mirrors the web custom element — zero per-component code:

```tsx
<Button variant="solid" size="md" accent="lilac" onPress={…}>Buy</Button>
//  ≅  <nuri-button variant="solid" size="md" accent="lilac">Buy</nuri-button>

<IconAvatar variant="soft"><DemoIcon name="vault" /></IconAvatar>
<Topbar center="true"><Title>My Vault</Title></Topbar>
```

`children` routes to each component's **primary content part** (Button→label · IconAvatar→icon ·
Topbar→the content pivot); `content={{}}` is the escape hatch for multi-part content.

## How it stays faithful to the spec

- **The descriptor IS the contract.** `contract.ts` re-exports the frozen `build/*`; the factory
  interprets the **five semantic namespaces** (`stack · box · typography · palette · interactive` ·
  nuri 65.3 §6) — never raw style, never per-component code.
- **Engine = custom, Unistyles-SHAPED** (nuri decision 7 · resolver-model §11): the resolved theme +
  the `variants`/`compoundVariants` recipe parallel Unistyles so a later adoption is a swap, not a
  rewrite — but Unistyles is **not a dependency** (the engine is the existing `NuriThemeContext`).
- **Behaviour is the factory's, data is the descriptor's** (nuri decision 65): Pressable + the
  `pressed` render-prop, disabled a11y, colour-by-scope (F-BOX-FG-1) are factory code; the
  `interactive` opt-in (65.4) says *which* effects.

## Run it

```bash
npm install
npm test           # jest + react-test-renderer render-smoke (the consumability guard)
npx tsc --noEmit   # typecheck the app + the imported build/* contract
npm run web        # Expo Web → http://localhost:8081  (also: npm run ios / npm run android)
```

The app is the **Demo** screen: the ergonomic factory components in light **and** dark (the *Toggle*
button), a `<NuriScope accent="neutral">` subtree showing the accent override, and glyphs rendered by
the consumer-side `DemoIcon` off the spec's icon registry.
