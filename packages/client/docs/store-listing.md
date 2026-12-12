# Store listing

Applies when writing the App Store / Google Play listing or the "What's New" entry of a release.
Same copy register as the app (`packages/client/docs/copy-register.md`): voseo, no tuteo, no `colaborar`.

## Writing

- No device or platform names in the description, the screenshots show them.
- Edit the current text instead of rewriting it. Name, subtitle and short description stay.

## Fields

Same in both stores unless noted.

- Name: `Ámbito Dólar`.
- Subtitle (App Store) and short description (Play): `Simple, elegante y efectiva`.
- App Store promotional text: empty.
- App Store keywords, 100 characters, no spaces, no word already in the name or subtitle. `riesgo`
  and `pais` go apart, Apple combines them:

```
euro,real,blue,bna,tarjeta,ccl,mep,cripto,mayorista,conversor,widget,inflacion,merval,riesgo,pais
```

## Description

- Only what the app does today. Cross the rate list with core `getAvailableRateTypes` and the
  indicators with `getAvailableMarketTypes`, card names grouped, store search qualifiers allowed
  (`Dólar`, `Oficial`, aliases in parentheses, `mensual`, `del BCRA`).
- "tiempo real" covers the rates only, never the indicators.
- No colons, sections `COTIZACIONES` and `INDICADORES` as the only headings, each prose paragraph one
  sentence (the intro keeps two).
- Current text:

```
Ámbito Dólar es la aplicación líder que redefine la experiencia de seguimiento de las cotizaciones de las principales divisas en Argentina. Simple, elegante y efectiva, te ofrece una visión en tiempo real de los tipos de cambio más relevantes y reúne los indicadores económicos más seguidos.

COTIZACIONES
- Dólar Oficial, BNA (Banco Nación), Blue (Informal), Tarjeta (Turista), CCL, MEP, Cripto, Mayorista y Futuro
- Euro Oficial y Euro Blue (Informal)
- Real Oficial

INDICADORES
- Inflación mensual e interanual
- Plazo fijo y UVA
- Riesgo país y MSCI Merval
- Reservas del BCRA

Ámbito Dólar va más allá con gráficos históricos interactivos, brechas entre cotizaciones, un conversor integrado, widgets configurables para tu pantalla principal y alertas personalizadas de apertura, cierre y variaciones.

Lo mejor de todo es que es completamente gratuita, sin publicidades molestas y de código abierto, sostenida por los aportes de su comunidad.

Descargá Ámbito Dólar ahora y mantenete siempre un paso adelante en el dinámico mundo de las cotizaciones en Argentina.
```

## What's New

One entry per release, newest first, separated by `—`:

```
—

  v.14.2.0

• <user visible change>
• Ajustes estéticos, corrección de errores y mejoras en la estabilidad.
```

- `v.` plus the full version, two leading spaces.
- One `•` line per user visible change, one sentence with a final period. Openers in use: `Nueva/Nuevo…`,
  `Ahora podés…`, `<Cotización> se suma a las cotizaciones disponibles.`, `Se suman…`.
- A platform limit goes in parentheses at the end: `(requiere Android 8 o superior)`.
- A line that names a device (Apple Watch, iPhone Duo, iPad, tablets) splits the entry in one per
  store, each with only what applies to it.
- The closing line is fixed and always last: `Ajustes estéticos, corrección de errores y mejoras en la
estabilidad.` A release with nothing user visible carries only that line.
- Fixes and internals (tracking, payload, polling cadence) stay out unless the user notices them.

## Screenshots

See `docs/store-screenshots.md`.
