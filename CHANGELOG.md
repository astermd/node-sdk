# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.11] - 2026-12-30

### Added

- `intakeSubmissions().create()` and `intakeSubmissions().update()` accept an
  optional `followUpToken`, sent as the `follow_up_token` query parameter and
  omitted when unset or empty. The request body is unchanged.
- `treatments().sync()` accepts order objects in `orderIds` alongside plain
  order ids, typed as `TreatmentSyncOrder` and `TreatmentSyncOrderItem`. Objects
  are sent as written; `unit_amount` is in cents.

## [0.0.10] - 2026-11-30

### Changed

- **Breaking:** `SessionEvent.BeginIdentityVerification`
  (`begin_identity_verification`) is removed - the server now rejects it. Use
  `SessionEvent.IdentityVerificationInitiated`
  (`identity_verification_initiated`) instead.

### Added

- `SessionEvent.IdentityVerificationInProgress`
  (`identity_verification_inprogress`) and
  `SessionEvent.IdentityVerificationCompleted`
  (`identity_verification_completed`). Each identity verification event takes
  optional `meta` and becomes the session's `last_step`.

## [0.0.9] - 2026-11-28

### Fixed

- `checkoutEvents().create()` takes an optional trailing `event`
  (`CheckoutEvent`, default `CheckoutVisited`), so `AddedShippingInfo` and
  `AddedPaymentInfo` can be recorded. Previously `create()` always sent
  `checkout_visited` and the docs pointed those stages at `update()`, which
  returns 404 when no checkout record exists for the session. Docs and the
  `CheckoutEvent` enum now point `added_*` events at `create()`.

## [0.0.8] - 2026-11-27

### Added

- `sessionEvents()` resource: `create()` records a `page_view` (with a `page`
  describing the page opened) or a `begin_identity_verification` against a
  session; `view(id)` fetches one recorded event. New `SessionEvent` and
  `PageType` enums, and `SessionEventCreateOptions` / `SessionEventPage` types.
- `carts().create()` and `carts().update()` accept optional `cartTotal` (sent
  as `cart_total`, major units) and `currency` (ISO 4217).
- `CheckoutEvent.AddedShippingInfo` and `CheckoutEvent.AddedPaymentInfo`.
  `checkoutEvents().create()` documents the optional `product_id`.
- `sessions().view()` documents the read-only `last_page` and `last_page_at`
  fields.

## [0.0.7] - 2026-11-24

### Added

- `sessions().create()` documents the optional `affiliate_link_id` field in
  `data`: the plain affiliate link id or the encrypted `_amd` token from an
  affiliate link (with or without the `_amd=` prefix). The server resolves the
  link and its affiliate, and silently drops a value it cannot read. It is
  ignored by `sessions().update()`. `sessions().view()` now returns
  `affiliate_link_id` and `affiliate_id` on each session's read-model.
- `opportunities().create()` and `opportunities().update()` document the
  optional `attribution` object, including `affiliate_link_id` (same
  semantics); the server fills `attribution.affiliate_id` from the link.
  Pass-through data, this only documents the shape.

## [0.0.5] - 2026-11-13

### Changed

- Documentation and package metadata only: README header, intro, compliance,
  trademarks and About sections; contact email is now hello@astermd.com;
  `homepage`, `repository` and `bugs` URLs point to `astermd/node-sdk`. No code
  or API changes.

## [0.0.4] - 2026-11-03

### Added

- `coupons().validate()` checks a coupon code against a cart
  (`POST /v1/sales/coupons/validate`) without redeeming it. New exported types
  `Coupons`, `CouponCartItem`, and `CouponValidateOptions`.

### Changed

- **BREAKING:** `treatments().sync()` payment `card` sub-object: `bin` is
  replaced by `last_4` (the card's last four digits, optional).

## [0.0.3] - 2026-09-21

### Changed

- **BREAKING:** `treatments().sync()` now requires `userAgent`; an empty or
  missing value throws `TypeError`. Adds optional `payment` and `verification`
  fields, with new exported types `TreatmentPaymentOptions`,
  `TreatmentCardOptions`, `TreatmentVerificationOptions`, and
  `TreatmentIdVerificationOptions`.
- Documented the optional `variant_id` cart-item field on `carts().create()`
  and `carts().update()`, the optional `payment` field on an `OrderPlaced`
  `checkoutEvents().update()` event, and the optional `verification` field on
  `sessions().create()` and `sessions().update()`. All three were already
  forwarded as pass-through payload; only the documentation changed.

## [0.0.2] - 2026-09-08

First public release of the Node.js SDK, at feature parity with the PHP SDK
v0.0.2.

### Added

- `AsterMDClient` entry point wrapping the AsterMD order-flow API, with
  seventeen memoized resource accessors: `sessions`, `intakeSubmissions`,
  `carts`, `checkoutEvents`, `teleforms`, `patients`, `opportunities`,
  `treatments`, `doctorsNetworks`, `channels`, `products`, `categories`,
  `labTests`, `medications`, `shippings`, `verification`, and `geo`.
- The full error hierarchy: `AsterMDError` (abstract base), `TransportError`,
  and `ApiError` with `statusCode()` and `envelope()`, specialised into
  `AuthenticationError` (401), `NotFoundError` (404), `ValidationError` (422,
  with `fieldErrors()`), and `RateLimitError` (429, with `retryAfter()`).
- A pluggable `HttpClient` seam, with `FetchHttpClient` - the platform `fetch`
  plus an `AbortSignal` timeout - as the default. Any implementation can be
  injected in its place.
- Automatic JWT acquisition, caching, and renewal via `TokenManager`, with
  pluggable `TokenStore` backends (`InMemoryTokenStore`, `FileTokenStore`) and
  in-flight de-duplication of concurrent acquisition.
- Redacted debug logging. `debug: true` renders every request as a
  copy-pasteable curl command with bearer tokens, the OAuth2 client secret,
  PHI verification tokens, `patients/*` bodies, and file-upload bytes masked
  or dropped. Pass `debugRedact: false` to log verbatim. `DailyFileLogSink`
  provides one debug log file per day, with serialized writes and pruning
  after `debugRetentionDays` (default 7); supply your own `debugSink` to route
  entries elsewhere instead.
- `intakeSubmissions().uploadFile()` for single-request uploads of `file`-type
  answers, and the four multipart-upload methods -
  `initiateMultipartUpload()`, `uploadMultipartPart()`,
  `finishMultipartUpload()`, `abortMultipartUpload()` - for files too large
  for one request, plus `uploadLargeFile()`, which drives the whole multipart
  flow by streaming the file from disk one part at a time.
- `FileUpload`, an immutable file value object built with
  `FileUpload.fromPath()` or `FileUpload.fromContents()`, accepted by every
  endpoint that takes bytes rather than JSON.
- `ChannelDetail.from()`, a read model that flattens the deeply nested
  `channels().details()` envelope into a shape a view can render directly.
- `QueryParamCipher`, an AES-128-CBC codec for encrypted URL query-param
  tokens, byte-compatible with the PHP SDK's wire format while exposing an
  object-shaped `encrypt()` / `decrypt()` API.

### Requirements

- Node.js 22 or newer.
