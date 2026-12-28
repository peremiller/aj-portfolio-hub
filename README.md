# SIBYL · The Witness Line

A short interactive audio mystery for Track 2 of the Twilio Voice AI Hackathon. The caller becomes a witness to an AI keeper’s decision to seal an airlock. Question the sensor, listen to a recording, or invent a test. Whether you prove someone is alive changes how SIBYL responds to your final order.

[Play the browser edition](https://sibyl-witness-line.ajmillertperez562.chatgpt.site/) · [MIT](LICENSE-MIT) OR [Apache 2.0](LICENSE-APACHE)

## License

Copyright 2026 AJ Miller T. Perez. You may use this project under either the MIT License or the Apache License, Version 2.0, at your option. This grant covers the project files here. Separate SolveVerse works and third-party services are outside its scope.

## What changed

The original SolveVerse SIBYL was a browser thinking companion with spoken replies and evidence receipts. This standalone adaptation adds an original branching case, four endings, a speech intent classifier, per-call state, an inbound TwiML webhook and a ConversationRelay WebSocket handler. It does not use the original service or any saved conversations.

## Run

Use Node 24. The Worker and browser game have no runtime dependencies. Miniflare is a development dependency for local WebSocket tests.

```sh
npm ci
npm test
npm run relay
npm run dev
```

The first suite checks all four endings and webhook signatures. The relay suite runs the Worker locally with two simulated sessions and a temporary signing key. It exercises real WebSocket upgrades inside Miniflare. Telephone audio, latency and real Twilio credentials require a live test.

 Open http://localhost:3000 for browser play. Speech input depends on browser support and may send audio to the browser provider. The local preview serves only the browser game.

## Connect a phone

Hosted webhook for this deployment (HTTP POST)

```text
https://sibyl-witness-line.ajmillertperez562.chatgpt.site/voice
```

Use a dedicated number. Save any previous routing configuration before changing it. Confirm ConversationRelay availability and rates in your Twilio account.

1. Deploy the generated dist/server/index.js as a Cloudflare module Worker with WebSocket support, or use the hosted Site. Store TWILIO_AUTH_TOKEN in the server secret settings for the account that owns the number. Never commit the value.
2. Enable ConversationRelay and accept the applicable Twilio speech service terms. Configure a voice-capable number's incoming webhook to HTTPS POST at the public origin plus /voice. Use the exact origin without redirects. Twilio charges may apply.
3. Call the number. Check that the signed webhook returns TwiML, the short-lived /relay/ WebSocket upgrades successfully and the opening plays. Interrupt with “check the sensor.” Confirm playback stops and the stale timestamp is revealed. Follow with “play the recording,” “knock back,” and “open the door.” Test restart and an alternate ending. If the host blocks WebSocket upgrades use the standalone Worker origin for the webhook.
4. Test from an independent phone before listing the number. No live telephone test was performed during development.

## Architecture

Twilio Voice sends a signed POST. The Worker validates the signature and returns Connect / ConversationRelay with an expiring signed URL. Twilio handles recognition, speech and barge-in. Each socket holds a separate story session. Final prompts are classified using a small in-process multinomial naive Bayes model with curated English examples and explicit negation and knock-back rules. Responses are authored lines selected by intent and evidence state. This is a limited vocabulary prototype. It does not use an LLM. No transcripts are persisted by the application. Review the speech providers’ retention settings before use.
