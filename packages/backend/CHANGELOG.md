# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.3.1](https://github.com/outaTiME/ambito-dolar/compare/%40ambito-dolar%2Fbackend%405.3.0...%40ambito-dolar%2Fbackend%405.3.1) (2026-12-21)

### Bug Fixes

- duplicate pushes on an Expo 503 ([2c765db](https://github.com/outaTiME/ambito-dolar/commit/2c765db3224f17a42aabe9cb5057d50cb2076189))

# [5.3.0](https://github.com/outaTiME/ambito-dolar/compare/%40ambito-dolar%2Fbackend%405.2.2...%40ambito-dolar%2Fbackend%405.3.0) (2026-12-13)

### Bug Fixes

- bcra indicators dropped when the source stalls past 15s ([d54f1fe](https://github.com/outaTiME/ambito-dolar/commit/d54f1fe701e167b605162dcc5ba4362bea87b5f1))
- carry is_open over on a manual rates update ([c4d5405](https://github.com/outaTiME/ambito-dolar/commit/c4d54055094cb17949193e3a5c2dd8659757cb90))
- merval stuck on a retired index and market dates a day early ([f3f5299](https://github.com/outaTiME/ambito-dolar/commit/f3f5299a9ec48608f0ab519e59242a2870600ea2))
- prevent a down business day source from stopping the rates ([a6c8ec0](https://github.com/outaTiME/ambito-dolar/commit/a6c8ec0672144cba4dbffbf85793d283441866fd))
- prevent a malformed device from emptying the push batch ([aa2fa1b](https://github.com/outaTiME/ambito-dolar/commit/aa2fa1b57fba3a5d0222be90aac0bbb161823c90))
- prevent BCRA values from skipping the cents truncation ([de6be11](https://github.com/outaTiME/ambito-dolar/commit/de6be11d8bd340766ed1a4bd82844b1779e12e31))
- prevent DynamoDB calls opening a new connection each time and drop unread fetch fields ([a1b4846](https://github.com/outaTiME/ambito-dolar/commit/a1b48469c50453f879d7c0729eecf4426f183e30))
- prevent stale history after a rate update ([f53327b](https://github.com/outaTiME/ambito-dolar/commit/f53327bd7bd9f04e3f3d65074a0ccadb8a4b680a))
- prevent stalled responses and a failed read from breaking the rates cycle ([7cdab73](https://github.com/outaTiME/ambito-dolar/commit/7cdab7334def692024cb6e82cd07e2d432f01809))
- prevent the business day retry from outlasting the lambda ([655c722](https://github.com/outaTiME/ambito-dolar/commit/655c722f43b76cfda3566bddc46791a7aa5b07e1))
- prevent the monthly metrics card from drifting off the app change routine ([aaf9720](https://github.com/outaTiME/ambito-dolar/commit/aaf9720c7177f5be60934ee115f81ad6c23b98f9))
- prevent zeroed futuro records from reaching Sentry ([1cbd659](https://github.com/outaTiME/ambito-dolar/commit/1cbd6596ffbda69fcd9af63d9a6c3ce8e643a448))
- rates not updating since the business day source went down ([bd232fb](https://github.com/outaTiME/ambito-dolar/commit/bd232fbfec5edcbbefa12902eacc7c7846b704d8))
- retry the business day lookup before it drops the cycle ([f847cda](https://github.com/outaTiME/ambito-dolar/commit/f847cda203a409c0ccb1e30055837e6d65d45d58))
- retry the expo push on an upstream 503 ([605134f](https://github.com/outaTiME/ambito-dolar/commit/605134f5c0d6eba32ae739eb9b282f172bdd2cad))
- tab bar on top without tab names on iPad ([fb0ebf8](https://github.com/outaTiME/ambito-dolar/commit/fb0ebf8e8b575a0dad2b361fc43a76ee1a1e94bb))
- too many variation notifications on small realtime rate moves ([0fab110](https://github.com/outaTiME/ambito-dolar/commit/0fab1103860b4ec9eb6ff8700d3659acb3f395cb))
- update time missing from the fetch payload ([d274e2e](https://github.com/outaTiME/ambito-dolar/commit/d274e2ed4a9b9db92c3b789a8a3f1502250f3c9a))

### Features

- add the markets tab ([5ce1639](https://github.com/outaTiME/ambito-dolar/commit/5ce163960c88e99384246f782b2798b6099fba7f))
- market indicators in the fetch payload ([104ff46](https://github.com/outaTiME/ambito-dolar/commit/104ff460a6d05a8277c884fd4496c65b17599dd2))

## [5.2.2](https://github.com/outaTiME/ambito-dolar/compare/%40ambito-dolar%2Fbackend%405.2.1...%40ambito-dolar%2Fbackend%405.2.2) (2026-08-31)

**Note:** Version bump only for package @ambito-dolar/backend

## [5.2.1](https://github.com/outaTiME/ambito-dolar/compare/%40ambito-dolar%2Fbackend%405.2.0...%40ambito-dolar%2Fbackend%405.2.1) (2026-08-31)

**Note:** Version bump only for package @ambito-dolar/backend

# [5.2.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/backend@5.1.1...@ambito-dolar/backend@5.2.0) (2026-07-26)

### Features

- gate processor with business day flag ([d26205f](https://github.com/outaTiME/ambito-dolar/commit/d26205f8d522b949ff362fb077ab8eeceef93289))
- migrate reddit and bsky to ifttt ([ee2eee2](https://github.com/outaTiME/ambito-dolar/commit/ee2eee23a7ad9c4f37251c41bf3faf633c93fe1f))

## [5.1.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/backend@5.1.0...@ambito-dolar/backend@5.1.1) (2026-06-10)

### Bug Fixes

- compact notification body to fit social 300 char cap ([bd11f3e](https://github.com/outaTiME/ambito-dolar/commit/bd11f3ee34b3469b4452efc2053ebc19e685aaaf))

# [5.1.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/backend@5.0.2...@ambito-dolar/backend@5.1.0) (2026-06-08)

### Bug Fixes

- tune wholesale notification threshold to half percent ([3745385](https://github.com/outaTiME/ambito-dolar/commit/37453851b7d4b117e33f0696fd417b214da6f1c9))

### Features

- add dolar futuro ([44b7552](https://github.com/outaTiME/ambito-dolar/commit/44b75524dcc18affb7b68a23b6a48c598cfd58ff))

## [5.0.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/backend@5.0.1...@ambito-dolar/backend@5.0.2) (2026-05-06)

**Note:** Version bump only for package @ambito-dolar/backend

## [5.0.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/backend@5.0.0...@ambito-dolar/backend@5.0.1) (2026-05-02)

### Bug Fixes

- bump version, build number and dependencies ([9536972](https://github.com/outaTiME/ambito-dolar/commit/953697278e54837394ac56636ceda9f203cf6fab))

# 5.0.0 (2026-04-24)

### Features

- migrate backend infrastructure from sst v2 to sst v4 ([fd57a7e](https://github.com/outaTiME/ambito-dolar/commit/fd57a7e205128bdc4dc0c4a028b9902fcb2977be))
- optimize fetch delivery through CloudFront and S3 with legacy compatibility ([7b24791](https://github.com/outaTiME/ambito-dolar/commit/7b247917d0ffaec5b5eb98f3290959c2a53d64ce))

### BREAKING CHANGES

- migrates to SST v4 and renames @ambito-dolar/api to @ambito-dolar/backend.

## [4.6.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.6.1...@ambito-dolar/api@4.6.2) (2026-03-31)

### Bug Fixes

- remove deprecated Expo push useFcmV1 flag ([7adff17](https://github.com/outaTiME/ambito-dolar/commit/7adff17b1463148740587ee320956ed94895bd67))

## [4.6.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.6.0...@ambito-dolar/api@4.6.1) (2026-03-09)

### Bug Fixes

- add user-agent header for rates provider requirement ([dc9a3d0](https://github.com/outaTiME/ambito-dolar/commit/dc9a3d09645e98680b1c4ac8ad14e35fef084dfc))
- switch image storage to Amazon S3 to avoid delivery issues on socials ([c39a488](https://github.com/outaTiME/ambito-dolar/commit/c39a4889e98f0f9a62b9bf937434b78172293290))

# [4.6.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.5.2...@ambito-dolar/api@4.6.0) (2025-12-21)

### Features

- enhance image upload handling and optimize JPEG settings for Instagram ([3a3ea32](https://github.com/outaTiME/ambito-dolar/commit/3a3ea32d1a9245073354ea55d6dc9cea907927ee))

## [4.5.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.5.1...@ambito-dolar/api@4.5.2) (2025-11-04)

### Bug Fixes

- switch image storage to freeimage.host to avoid delivery issues on socials ([7580767](https://github.com/outaTiME/ambito-dolar/commit/75807673006e2d9e5189225d07f44b5f1ac92236))

## [4.5.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.5.0...@ambito-dolar/api@4.5.1) (2025-10-19)

### Bug Fixes

- exclude euro and real from opening due to off-hour updates ([64bdb2f](https://github.com/outaTiME/ambito-dolar/commit/64bdb2f8488172cdc85eadc00e3a9656961c30fc))

# [4.5.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.4.0...@ambito-dolar/api@4.5.0) (2025-10-04)

### Bug Fixes

- ensure retry attempts run correctly for socials ([d605f38](https://github.com/outaTiME/ambito-dolar/commit/d605f38c6dabe0bac29d6cc7a9af1238e2e8f484))
- improve Instagram publishing logic with retry and permalink support ([35937a2](https://github.com/outaTiME/ambito-dolar/commit/35937a2262e43e69a98a08fe739d0a0a0c851bef))
- skip story upload if feed fails and disable permalink fetch ([3e19b13](https://github.com/outaTiME/ambito-dolar/commit/3e19b13523afd09a438b4d8fe807950438ac5f08))
- switch image storage to Catbox to avoid delivery issues on socials ([043428f](https://github.com/outaTiME/ambito-dolar/commit/043428fdfa8a77161be3d51deca9676c2c21d0dd))

### Features

- update image storage provider due to preview errors on telegram ([efc4ecc](https://github.com/outaTiME/ambito-dolar/commit/efc4ecc8a508ceee9e8ebddd7fd7cfe7e9e85c56))

# [4.4.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.3.4...@ambito-dolar/api@4.4.0) (2025-09-21)

### Features

- enable support for euro, euro blue and real ([ff54dc8](https://github.com/outaTiME/ambito-dolar/commit/ff54dc8e7dbfe3292727d7ccdc1fd1e19aa2278c))
- new social trigger for Instagram ([4423a9c](https://github.com/outaTiME/ambito-dolar/commit/4423a9cfa3ee3f3f1f90f2f5c74598b4d5de73a9))

## [4.3.4](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.3.3...@ambito-dolar/api@4.3.4) (2025-08-19)

**Note:** Version bump only for package @ambito-dolar/api

## [4.3.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.3.2...@ambito-dolar/api@4.3.3) (2025-07-13)

**Note:** Version bump only for package @ambito-dolar/api

## [4.3.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.3.1...@ambito-dolar/api@4.3.2) (2025-06-17)

**Note:** Version bump only for package @ambito-dolar/api

## [4.3.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.3.0...@ambito-dolar/api@4.3.1) (2025-05-28)

**Note:** Version bump only for package @ambito-dolar/api

# [4.3.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.2.2...@ambito-dolar/api@4.3.0) (2025-05-27)

### Features

- reduce rate hash size ([045d83c](https://github.com/outaTiME/ambito-dolar/commit/045d83c193d3b76b5cc76a18c5cb37c8eae03e00))

## [4.2.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.2.1...@ambito-dolar/api@4.2.2) (2025-04-09)

**Note:** Version bump only for package @ambito-dolar/api

## [4.2.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.2.0...@ambito-dolar/api@4.2.1) (2025-03-22)

**Note:** Version bump only for package @ambito-dolar/api

# [4.2.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.1.2...@ambito-dolar/api@4.2.0) (2025-03-07)

### Features

- add parameter to force rates processing for delayed auto-detection ([b15bc5d](https://github.com/outaTiME/ambito-dolar/commit/b15bc5de365a989f2df2c30d1fecea82b5d8b0a5))

## [4.1.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.1.1...@ambito-dolar/api@4.1.2) (2025-03-07)

**Note:** Version bump only for package @ambito-dolar/api

## [4.1.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.1.0...@ambito-dolar/api@4.1.1) (2025-03-04)

### Bug Fixes

- improve reliability of push notification delivery ([1f483ca](https://github.com/outaTiME/ambito-dolar/commit/1f483caa87badb48fb9d18fe1721de901db6f81f))

# [4.1.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.0.3...@ambito-dolar/api@4.1.0) (2025-02-03)

### Bug Fixes

- improve reliability of push notification delivery ([1909ee7](https://github.com/outaTiME/ambito-dolar/commit/1909ee739aef85d693ca824fb956518e9450ed36))

### Features

- add retry policy to social trigger ([b3ae302](https://github.com/outaTiME/ambito-dolar/commit/b3ae302fd81a2ccb388aa4eb6d73df4e682d3607))
- improve rate update detection using date-only checks ([c9e9582](https://github.com/outaTiME/ambito-dolar/commit/c9e9582cff74525384c98ef586dd81f17bdecf6b))

## [4.0.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.0.2...@ambito-dolar/api@4.0.3) (2024-12-13)

**Note:** Version bump only for package @ambito-dolar/api

## [4.0.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.0.1...@ambito-dolar/api@4.0.2) (2024-11-12)

**Note:** Version bump only for package @ambito-dolar/api

## [4.0.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@4.0.0...@ambito-dolar/api@4.0.1) (2024-11-09)

**Note:** Version bump only for package @ambito-dolar/api

# [4.0.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.17.3...@ambito-dolar/api@4.0.0) (2024-11-06)

### Bug Fixes

- remove logic to force app update ([0712c7e](https://github.com/outaTiME/ambito-dolar/commit/0712c7ee7ac13648ec4e45d003c720059953f939))

### Features

- migrate from firebase in favor of instantdb ([918af53](https://github.com/outaTiME/ambito-dolar/commit/918af53e9a0212ce00d540bbcfa2978a1f732ee8))

### BREAKING CHANGES

- this change switches the real-time engine from firebase to instantdb

## [3.17.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.17.2...@ambito-dolar/api@3.17.3) (2024-10-01)

**Note:** Version bump only for package @ambito-dolar/api

## [3.17.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.17.1...@ambito-dolar/api@3.17.2) (2024-08-30)

**Note:** Version bump only for package @ambito-dolar/api

## [3.17.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.17.0...@ambito-dolar/api@3.17.1) (2024-08-28)

### Bug Fixes

- force use of fcm v1 to send push messages on android ([6716bbe](https://github.com/outaTiME/ambito-dolar/commit/6716bbefa924c8c84f48b150666be87886125570))
- invalidate only unregistered devices ([168592b](https://github.com/outaTiME/ambito-dolar/commit/168592be28b6dc8a4f92d510c4e9cdbd1d8d0250))

# [3.17.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.16.0...@ambito-dolar/api@3.17.0) (2024-07-17)

### Features

- remove use of installationId ([b78d6e7](https://github.com/outaTiME/ambito-dolar/commit/b78d6e7ed2c0307410d1d132a77c73b3bf735518))

# [3.16.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.15.1...@ambito-dolar/api@3.16.0) (2024-04-21)

### Features

- full rate history save by default ([cd8f674](https://github.com/outaTiME/ambito-dolar/commit/cd8f674a6be2b97d9bd8324a36f89e38e25e7d57))
- image storage provider rollback to imgur ([0328f0d](https://github.com/outaTiME/ambito-dolar/commit/0328f0df827eeaa352ee804c79a80ea9ce3735bd))

## [3.15.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.15.0...@ambito-dolar/api@3.15.1) (2024-03-24)

**Note:** Version bump only for package @ambito-dolar/api

# [3.15.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.14.2...@ambito-dolar/api@3.15.0) (2024-03-14)

### Bug Fixes

- avoid to send social notifications in case of errors under generation mode ([f80eb88](https://github.com/outaTiME/ambito-dolar/commit/f80eb88a5bc525cc15244ad2e007e34e2b0c632c))

### Features

- update image storage provider due to preview errors on telegram ([1a5d512](https://github.com/outaTiME/ambito-dolar/commit/1a5d5124c6e667e56f58ee71e90d4d9dacb90391))

## [3.14.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.14.1...@ambito-dolar/api@3.14.2) (2024-03-01)

### Bug Fixes

- avoid dynamodb parallel scan warnings ([32f1471](https://github.com/outaTiME/ambito-dolar/commit/32f147118aea3ad68ce500b57d6e5f0909d3591c))

## [3.14.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.14.0...@ambito-dolar/api@3.14.1) (2024-02-25)

**Note:** Version bump only for package @ambito-dolar/api

# [3.14.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.13.0...@ambito-dolar/api@3.14.0) (2024-02-22)

### Features

- consitent delivery of notifications between rate changes ([711a135](https://github.com/outaTiME/ambito-dolar/commit/711a135907a4380787049b218185a934ddb1698c))

# [3.13.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.5...@ambito-dolar/api@3.13.0) (2024-02-18)

### Features

- add whatsapp social ([c80af25](https://github.com/outaTiME/ambito-dolar/commit/c80af259acde1e4147f019f3af0cb99ab3dd5655))

## [3.12.5](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.4...@ambito-dolar/api@3.12.5) (2024-01-30)

### Bug Fixes

- bump the threshold for rates variation notification ([18212b1](https://github.com/outaTiME/ambito-dolar/commit/18212b1af5097b18cecec3bb5b352102bea272a5))

## [3.12.4](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.3...@ambito-dolar/api@3.12.4) (2024-01-30)

**Note:** Version bump only for package @ambito-dolar/api

## [3.12.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.2...@ambito-dolar/api@3.12.3) (2024-01-29)

### Bug Fixes

- bump the threshold for rates variation notification ([441bdb4](https://github.com/outaTiME/ambito-dolar/commit/441bdb48fd356977cfd30f132ec32e7ec8ca8e7d))

## [3.12.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.1...@ambito-dolar/api@3.12.2) (2024-01-25)

**Note:** Version bump only for package @ambito-dolar/api

## [3.12.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.12.0...@ambito-dolar/api@3.12.1) (2024-01-20)

**Note:** Version bump only for package @ambito-dolar/api

# [3.12.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.11.2...@ambito-dolar/api@3.12.0) (2024-01-16)

### Bug Fixes

- cdk handlers must return a promise ([9eb8fff](https://github.com/outaTiME/ambito-dolar/commit/9eb8fff8a4eb5a33753075bcc07ee7f7adf6494e))

### Features

- add bna rate type ([243b45d](https://github.com/outaTiME/ambito-dolar/commit/243b45d0125250f7e05e3ed00cad260a3bf7f46c))

## [3.11.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.11.1...@ambito-dolar/api@3.11.2) (2024-01-08)

**Note:** Version bump only for package @ambito-dolar/api

## [3.11.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.11.0...@ambito-dolar/api@3.11.1) (2024-01-02)

### Bug Fixes

- remove tourist rate from opening ([333449a](https://github.com/outaTiME/ambito-dolar/commit/333449ac6c827c98d406759226c6c2752c6a814c))

# [3.11.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.10.0...@ambito-dolar/api@3.11.0) (2023-12-31)

### Features

- new parameter to retrieve the previous month's funding ([01d2fc0](https://github.com/outaTiME/ambito-dolar/commit/01d2fc0c68248af893f33cecf8ac4c1d84fbefe6))
- use client instance on parallelScan ([e085f33](https://github.com/outaTiME/ambito-dolar/commit/e085f33b13d99224d434c135121bb0625e5b5f23))

# [3.10.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.9.4...@ambito-dolar/api@3.10.0) (2023-11-19)

### Features

- unify tarjeta, Qatar and ahorro rates ([28a4e03](https://github.com/outaTiME/ambito-dolar/commit/28a4e03a082b3cffa3beeaa7e74b3e9ec67330b8))
- update cripto provider ([5d21ef1](https://github.com/outaTiME/ambito-dolar/commit/5d21ef1ab3f297fcc420bf43c7a8ef7e8be1a04a))

## [3.9.4](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.9.3...@ambito-dolar/api@3.9.4) (2023-11-15)

**Note:** Version bump only for package @ambito-dolar/api

## [3.9.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.9.2...@ambito-dolar/api@3.9.3) (2023-10-18)

**Note:** Version bump only for package @ambito-dolar/api

## [3.9.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.9.1...@ambito-dolar/api@3.9.2) (2023-10-16)

**Note:** Version bump only for package @ambito-dolar/api

## [3.9.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.9.0...@ambito-dolar/api@3.9.1) (2023-10-04)

**Note:** Version bump only for package @ambito-dolar/api

# [3.9.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.8.0...@ambito-dolar/api@3.9.0) (2023-10-01)

### Features

- add bluesky social ([e637b80](https://github.com/outaTiME/ambito-dolar/commit/e637b8011052cbd17a3d528d90c9dd742b2a9d6a))
- update to Expo SDK49 and enhancements ([e3363da](https://github.com/outaTiME/ambito-dolar/commit/e3363daa17ea5ccbba9ab7298d404cc4481a8944))

# [3.8.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.7.2...@ambito-dolar/api@3.8.0) (2023-07-22)

### Bug Fixes

- add (again) informal rate on opening ([b34a6ff](https://github.com/outaTiME/ambito-dolar/commit/b34a6ff54af2edad1b8caf9fd8b06cbba6bd2356))
- add CCL and MEP from real-time updates ([caf89a8](https://github.com/outaTiME/ambito-dolar/commit/caf89a8bc9792bdca57f791630c98200d4b09fb1))
- increase concurrency on parallel scans ([329bb9d](https://github.com/outaTiME/ambito-dolar/commit/329bb9dd258e71ae4bd91e43f59f70f8c4d7c642))
- increase timeout on rate requests ([05e2c4d](https://github.com/outaTiME/ambito-dolar/commit/05e2c4d5ab6d64d50a5b8e2383e13c840b7ff163))
- most reliable provider for CCL and MEP ([ccc7dbb](https://github.com/outaTiME/ambito-dolar/commit/ccc7dbb4b5d984a65922ddfd0696ad7c79e91f4f))
- provider rollback for CCL and MEP ([0c8a2ff](https://github.com/outaTiME/ambito-dolar/commit/0c8a2ff1e5404b3d4f6525d317250b89b23ca94e))
- remove CCL and MEP from real-time updates ([93574ba](https://github.com/outaTiME/ambito-dolar/commit/93574bac323ce4d4c348d9fe2bd751dc3b0e2b90))
- update concurrency on scans to avoid exceptions ([c55c9ad](https://github.com/outaTiME/ambito-dolar/commit/c55c9ad3614dc11ac3bad8225731b4a927b454c8))

### Features

- dynamic variation threshold for CCL and MEP notifications ([87ac0e2](https://github.com/outaTiME/ambito-dolar/commit/87ac0e2b77a7741540b2bd01d350603ea3ad2eef))
- leave social twitter on IFTTT ([0b93353](https://github.com/outaTiME/ambito-dolar/commit/0b933535d85ed9face963322c6b78419268f4be5))
- migrate to SST 2.x and node 18 support ([6823a4a](https://github.com/outaTiME/ambito-dolar/commit/6823a4a9bd8326859d17f49d05ed849585eb7094))
- send social even when push notifications fail ([110f460](https://github.com/outaTiME/ambito-dolar/commit/110f460c2124d1cce42c80a055b742626fb07f27))
- single-point fetch setup ([5de8d4c](https://github.com/outaTiME/ambito-dolar/commit/5de8d4c02512ee814316b848b14acf3de26039da))
- update chromium to v111.0.0 ([5a2d9b9](https://github.com/outaTiME/ambito-dolar/commit/5a2d9b903b6c0de95869a0fd18ede6990ff944b3))
- update firebase data in one request ([445ce75](https://github.com/outaTiME/ambito-dolar/commit/445ce75336c229c8145bd4cbd8c177f5e0dde575))

## [3.7.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.7.1...@ambito-dolar/api@3.7.2) (2023-04-26)

**Note:** Version bump only for package @ambito-dolar/api

## [3.7.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.7.0...@ambito-dolar/api@3.7.1) (2023-04-17)

**Note:** Version bump only for package @ambito-dolar/api

# [3.7.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.6.1...@ambito-dolar/api@3.7.0) (2023-04-04)

### Features

- add twitter social ([be167c7](https://github.com/outaTiME/ambito-dolar/commit/be167c76a31109d7e760f2f540c3e9ecd1abb2fd))

## [3.6.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.6.0...@ambito-dolar/api@3.6.1) (2023-03-09)

### Bug Fixes

- remove ig trigger when no image ([7f55bcf](https://github.com/outaTiME/ambito-dolar/commit/7f55bcf471528f9d1be0ae339d473e327f5b6b9a))

# [3.6.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.5.0...@ambito-dolar/api@3.6.0) (2023-03-09)

### Features

- add reddit social ([39489bf](https://github.com/outaTiME/ambito-dolar/commit/39489bf7f4218cc5190104e21e7d50c4f8666f33))
- new single event trigger on IFTTT ([9227983](https://github.com/outaTiME/ambito-dolar/commit/9227983c810f548ce8cbeb9f29933a47e4ea0ea0))

# [3.5.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.4.0...@ambito-dolar/api@3.5.0) (2023-02-28)

### Bug Fixes

- filter the stats of current month for funding ([1711e7f](https://github.com/outaTiME/ambito-dolar/commit/1711e7f9720152ce578dd72365eafa2f2709eb07))
- leave out the informal rate for opening ([c3809b1](https://github.com/outaTiME/ambito-dolar/commit/c3809b1b272d2e65ad557a4174f7978a8022a4f2))
- update session handling on IG ([16a51ed](https://github.com/outaTiME/ambito-dolar/commit/16a51edb790ba13b76912744b3829be987638a6a))

### Features

- add mastodon social ([7d0b76d](https://github.com/outaTiME/ambito-dolar/commit/7d0b76d0b8c1c423dd835cdd681ea45dcc13cff0))
- add retries over node-fetch ([7573352](https://github.com/outaTiME/ambito-dolar/commit/75733527d6ada5f401b103c54acdd7b2f06ad184))

# [3.4.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.3.2...@ambito-dolar/api@3.4.0) (2022-10-31)

### Features

- add funding job to run once a month ([6c994fb](https://github.com/outaTiME/ambito-dolar/commit/6c994fbadff9cbc7b1b13ba2da972f1292a7b9e4))
- add qatar rate type ([e9201bb](https://github.com/outaTiME/ambito-dolar/commit/e9201bb1ef248b61404089f9438639b12571bf84))

## [3.3.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.3.1...@ambito-dolar/api@3.3.2) (2022-10-04)

**Note:** Version bump only for package @ambito-dolar/api

## [3.3.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.3.0...@ambito-dolar/api@3.3.1) (2022-08-30)

### Bug Fixes

- remove currency symbol from notifications ([ba72e09](https://github.com/outaTiME/ambito-dolar/commit/ba72e09a4ec0ebe67a79ba5506daa07438e6aa35))

# [3.3.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.2.0...@ambito-dolar/api@3.3.0) (2022-08-30)

### Features

- new compact notification style ([6dd30e1](https://github.com/outaTiME/ambito-dolar/commit/6dd30e1975953c1713e17af8484653768190f4e7))

# [3.2.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.1.1...@ambito-dolar/api@3.2.0) (2022-07-27)

### Bug Fixes

- bump variation threshold for realtime quotes ([ad046dc](https://github.com/outaTiME/ambito-dolar/commit/ad046dcf8b2f87ec025dacbf4d7ae0698d2e29e1))
- bump variation threshold for realtime quotes ([3a39141](https://github.com/outaTiME/ambito-dolar/commit/3a391410f725bc9559afc2a89a6262de2f687444))
- bump variation threshold for realtime quotes ([9645584](https://github.com/outaTiME/ambito-dolar/commit/96455846138ed1b71d00eca261ca02cc26fa2a88))
- remove google auth from local cache ([e7dcf4d](https://github.com/outaTiME/ambito-dolar/commit/e7dcf4d7910d574f418b8fb78ae59547a471610f))
- remove unused value on firebase ([9a3e49d](https://github.com/outaTiME/ambito-dolar/commit/9a3e49dd07c77c2860d88ebdaa2babbc56b08cfc))
- use order from getAvailableRates on rates ([f7f10dd](https://github.com/outaTiME/ambito-dolar/commit/f7f10ddcbf57dee0d8243fcc3541412964f8cd4b))

### Features

- add endpoint to update historical rates ([ad07b41](https://github.com/outaTiME/ambito-dolar/commit/ad07b41b52e64b31eba0333bc4db8471da1112f8))
- add saving rate type ([37d5ed8](https://github.com/outaTiME/ambito-dolar/commit/37d5ed881288a84249a9eb670ec6601842a2e521))

## [3.1.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.1.0...@ambito-dolar/api@3.1.1) (2022-07-06)

### Bug Fixes

- bump variation threshold for realtime quotes ([8d89795](https://github.com/outaTiME/ambito-dolar/commit/8d897950beb3303c0cf796b8da84748c5e76c056))

# [3.1.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.0.1...@ambito-dolar/api@3.1.0) (2022-07-04)

### Features

- add sentry for serverless monitoring ([722e2c5](https://github.com/outaTiME/ambito-dolar/commit/722e2c5350aecb8232378bf47a9109d44451e034))

## [3.0.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@3.0.0...@ambito-dolar/api@3.0.1) (2022-07-01)

### Bug Fixes

- update jpeg quality for social images ([22ec63f](https://github.com/outaTiME/ambito-dolar/commit/22ec63fae95007def1109f131e5ca45abd94acef))
- use jpeg for ig and leave png for notifications to avoid loss ([4cf2e98](https://github.com/outaTiME/ambito-dolar/commit/4cf2e986c154da2c20c6b1a25a9157864b8fa086))

# [3.0.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.6.0...@ambito-dolar/api@3.0.0) (2022-06-27)

### Bug Fixes

- handle new change message format for social ([30df0f5](https://github.com/outaTiME/ambito-dolar/commit/30df0f5858ee4713db3295ee75f8584bfc220592))
- rollback to jpeg format which required by IG ([172a73a](https://github.com/outaTiME/ambito-dolar/commit/172a73a7b09142c18b3796fbb13acd06255343d1))

### Features

- add CCB to social notifications ([f4eceec](https://github.com/outaTiME/ambito-dolar/commit/f4eceecd752ef62ad082823a607036b41d8c3b5b))
- new format (PNG) in social images to improve quality ([cb0d320](https://github.com/outaTiME/ambito-dolar/commit/cb0d320cbb6e9e0cfd511f3460824fe918cc2393))
- new sizes for social images ([d8af68c](https://github.com/outaTiME/ambito-dolar/commit/d8af68c0cf593af525cdc6509006f76ed221b1ed))
- upgrade to SST v1.x ([2191ab0](https://github.com/outaTiME/ambito-dolar/commit/2191ab07a4a1c2288edbde9d1ac0ad469dd33b49))

### BREAKING CHANGES

- all services now run on aws

# [2.6.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.5.0...@ambito-dolar/api@2.6.0) (2022-06-09)

### Features

- future rate type removed ([d3c388d](https://github.com/outaTiME/ambito-dolar/commit/d3c388df9301c02122b750728b488009c70902a0))
- update notification style for beta clients ([c5e5c34](https://github.com/outaTiME/ambito-dolar/commit/c5e5c3437bbb49227d7cf3332073a54a931a157a))

# [2.5.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.4.0...@ambito-dolar/api@2.5.0) (2022-06-07)

### Features

- new notification style for beta clients ([402045e](https://github.com/outaTiME/ambito-dolar/commit/402045e3d32d09ee73678d1c1f879c07c147d591))

# [2.4.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.3.0...@ambito-dolar/api@2.4.0) (2022-06-05)

### Bug Fixes

- force boolean values in process message ([5c02537](https://github.com/outaTiME/ambito-dolar/commit/5c0253703ce98b0f68926bb44c240e21537fa6de))
- improve use of getNumber for process ([4d1a89e](https://github.com/outaTiME/ambito-dolar/commit/4d1a89eabcf4f06037dd9c528be706255203572e))
- update timeout for process ([75586a8](https://github.com/outaTiME/ambito-dolar/commit/75586a8bd42d49d4da36cadcefcca340b89d1c3c))

### Features

- update process to get multiple crypto rates in a single call ([5b1ae26](https://github.com/outaTiME/ambito-dolar/commit/5b1ae26387b6367f74f9d2061e93b5669f8fc72e))
- update variation threshold for non-realtime notifications ([b2cbe67](https://github.com/outaTiME/ambito-dolar/commit/b2cbe6779c6a13747abeca82920790e83bf709d2))

### Performance Improvements

- add duration traces for the process ([3c3bcda](https://github.com/outaTiME/ambito-dolar/commit/3c3bcda6203a09b09bf248d74f004f41b5d51329))

# [2.3.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.2.0...@ambito-dolar/api@2.3.0) (2022-05-27)

### Bug Fixes

- exclude zero values from processing ([8d4e3a2](https://github.com/outaTiME/ambito-dolar/commit/8d4e3a2a70b793731b56e2387c68ed3e8daab5b9))

### Features

- new endpoint to update rates ([b7dc070](https://github.com/outaTiME/ambito-dolar/commit/b7dc070b3b7a621178a2a79bd12e73a8d1857239))

# [2.2.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.1.1...@ambito-dolar/api@2.2.0) (2022-05-19)

### Features

- add new optimized attributes in firebase ([e203014](https://github.com/outaTiME/ambito-dolar/commit/e2030142064597b62c989b35c987ad49f7434c7a))

## [2.1.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.1.0...@ambito-dolar/api@2.1.1) (2022-03-29)

### Bug Fixes

- reduce the number of parallel scans ([78f078b](https://github.com/outaTiME/ambito-dolar/commit/78f078b0c5fa868a77bea01a7af2595527d1ad6f))

# [2.1.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@2.0.0...@ambito-dolar/api@2.1.0) (2022-03-25)

### Features

- update to v3 of AWS SDK ([78f7db9](https://github.com/outaTiME/ambito-dolar/commit/78f7db93b1f5423ada039801637d178cfdd93c53))

# [2.0.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.9.0...@ambito-dolar/api@2.0.0) (2022-03-24)

### Bug Fixes

- move API services to AWS using SST ([2692668](https://github.com/outaTiME/ambito-dolar/commit/2692668df5b643acb96bac91e8db26b5faf01d90))
- realtime rates when opening ([ef965f9](https://github.com/outaTiME/ambito-dolar/commit/ef965f94f0aed1e3d60176622c471ecad789f937))

### BREAKING CHANGES

- migrate to AWS using SST due to limited execution times in Vercel

# [1.9.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.8.2...@ambito-dolar/api@1.9.0) (2021-10-20)

### Features

- update variation thresholds and truncate decimals between updates ([f33c90e](https://github.com/outaTiME/ambito-dolar/commit/f33c90e8c24f2a3748c5f0f142918d46ec1b9068))

## [1.8.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.8.1...@ambito-dolar/api@1.8.2) (2021-10-19)

**Note:** Version bump only for package @ambito-dolar/api

## [1.8.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.8.0...@ambito-dolar/api@1.8.1) (2021-10-19)

**Note:** Version bump only for package @ambito-dolar/api

# [1.8.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.7.0...@ambito-dolar/api@1.8.0) (2021-10-19)

### Bug Fixes

- remove traces from invalidate ([284d5dd](https://github.com/outaTiME/ambito-dolar/commit/284d5dda082c1075aaad0274ce0c62c1b7ff1f13))

### Features

- future rate type added ([4760937](https://github.com/outaTiME/ambito-dolar/commit/47609379a1d175044e3bf2545b0f1948a1b38f88))

# [1.7.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.6.0...@ambito-dolar/api@1.7.0) (2021-09-14)

### Features

- improvement in the way push notifications are sent to Expo ([0e1f3dd](https://github.com/outaTiME/ambito-dolar/commit/0e1f3ddca0bb50612a4aef3f859aaf1aeaaffb5c))

# [1.6.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.5.1...@ambito-dolar/api@1.6.0) (2021-09-02)

### Features

- increase processing interval for realtime rates and trigger notifications from one place ([e76e07f](https://github.com/outaTiME/ambito-dolar/commit/e76e07fe8e019019fdd3c9fe1236f8b6d165ef44))
- use of promises on aws-sdk queries for better error handling ([2c42f4b](https://github.com/outaTiME/ambito-dolar/commit/2c42f4b44af1caf4252b9d980963b0529f4e1ec2))

## [1.5.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.5.0...@ambito-dolar/api@1.5.1) (2021-08-30)

### Bug Fixes

- remove CCB rate type from legacy files ([37e2f83](https://github.com/outaTiME/ambito-dolar/commit/37e2f833788318b96996d73edfe81bda4f33b226))

# [1.5.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.4.0...@ambito-dolar/api@1.5.0) (2021-08-30)

### Features

- add CCB rate type ([9fa984d](https://github.com/outaTiME/ambito-dolar/commit/9fa984dd3c1b3368bc400dbd36e33aecf687d3b6))

# [1.4.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.3.1...@ambito-dolar/api@1.4.0) (2021-08-23)

### Features

- use S3 to store generated rate images and bump dependencies ([f8aa919](https://github.com/outaTiME/ambito-dolar/commit/f8aa919b0e397cd3dd598248bb06b8cfcf3260a1))

## [1.3.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.3.0...@ambito-dolar/api@1.3.1) (2021-08-20)

**Note:** Version bump only for package @ambito-dolar/api

# [1.3.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.2.0...@ambito-dolar/api@1.3.0) (2021-06-07)

### Features

- **client:** new area chart using reanimated 2 directly instead of react-native-animated-charts ([489bf8c](https://github.com/outaTiME/ambito-dolar/commit/489bf8c9af347f82a9b2198597681b84f4ad93d1))

# [1.2.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.1.0...@ambito-dolar/api@1.2.0) (2021-05-17)

### Features

- **api:** social images now hosted on Imgur instead of S3 ([61b8da8](https://github.com/outaTiME/ambito-dolar/commit/61b8da8b7321509fd8f5d0e04f8f99b080ae1a7e))

# [1.1.0](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.12...@ambito-dolar/api@1.1.0) (2021-05-15)

### Features

- **api:** remove hashtags and send base64 image to ifttt for use on reddit ([07a8011](https://github.com/outaTiME/ambito-dolar/commit/07a8011223829bd8a41e36e4ea3de62a6326142d))

## [1.0.12](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.11...@ambito-dolar/api@1.0.12) (2021-05-13)

### Bug Fixes

- **api:** emulate media feature color scheme on social image ([56952c5](https://github.com/outaTiME/ambito-dolar/commit/56952c523b408f8b582f157764c28fd49bbd2f45))

## [1.0.11](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.10...@ambito-dolar/api@1.0.11) (2021-04-24)

**Note:** Version bump only for package @ambito-dolar/api

## [1.0.10](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.9...@ambito-dolar/api@1.0.10) (2021-04-16)

**Note:** Version bump only for package @ambito-dolar/api

## [1.0.9](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.8...@ambito-dolar/api@1.0.9) (2021-04-16)

**Note:** Version bump only for package @ambito-dolar/api

## [1.0.8](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.7...@ambito-dolar/api@1.0.8) (2021-04-16)

### Bug Fixes

- Stories support for IG and bump dependencies. ([c43c51e](https://github.com/outaTiME/ambito-dolar/commit/c43c51e2f94d20c9e36a8bc9783bd797e19c3878))

## [1.0.7](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.6...@ambito-dolar/api@1.0.7) (2021-04-14)

**Note:** Version bump only for package @ambito-dolar/api

## [1.0.6](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.5...@ambito-dolar/api@1.0.6) (2021-04-14)

**Note:** Version bump only for package @ambito-dolar/api

## [1.0.5](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.4...@ambito-dolar/api@1.0.5) (2021-04-13)

### Bug Fixes

- Better timezonee handling on core, cleanup the code and bump dependencies. ([73980fa](https://github.com/outaTiME/ambito-dolar/commit/73980fafb13ba57546e33a3d410a15c4eac70f16))

## [1.0.4](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.3...@ambito-dolar/api@1.0.4) (2021-04-12)

### Bug Fixes

- Add notification helpers on core. ([8e182d8](https://github.com/outaTiME/ambito-dolar/commit/8e182d863c4198513d3ea6c2c7b3b7e5a341940c))
- Update MIN_CLIENT_VERSION_FOR_WHOLESALER to align with new client version. ([90a0d49](https://github.com/outaTiME/ambito-dolar/commit/90a0d49f5776af3a98fe5345e3c1c0a2114af3ef))

## [1.0.3](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.2...@ambito-dolar/api@1.0.3) (2021-04-06)

### Bug Fixes

- Add expo client on shared. ([cb44c29](https://github.com/outaTiME/ambito-dolar/commit/cb44c29830068ff797d62ae224702d218c4d4d03))
- Issue when empty rates on notify, encoding issue with providers, split firebase operations to reuse access tokens and upgrade chrome-aws-lambda to prevent issues on vercel. ([c392c1f](https://github.com/outaTiME/ambito-dolar/commit/c392c1fbba853ad71629e90565eedc54dc2bc88a))

## [1.0.2](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.1...@ambito-dolar/api@1.0.2) (2021-04-05)

### Bug Fixes

- Leave core as fixed version, use headless chrome 80 for social images and simplest way to authenticate against google. ([b84b25e](https://github.com/outaTiME/ambito-dolar/commit/b84b25ef6cbc07ddfe84baefe79a89bdae0c5fad))

## [1.0.1](https://github.com/outaTiME/ambito-dolar/compare/@ambito-dolar/api@1.0.0...@ambito-dolar/api@1.0.1) (2021-04-05)

### Bug Fixes

- Update dependencies on api. ([3c5f01d](https://github.com/outaTiME/ambito-dolar/commit/3c5f01d5382536be48f2cd23dad7b8c7b7382d7e))

# 1.0.0 (2021-04-04)

**Note:** Version bump only for package @ambito-dolar/api
