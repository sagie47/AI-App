# AI Voice Configuration App

This project pairs a React + Vite front-end with an Express-based API server. The server proxies requests to Vapi and ElevenLabs so the browser never needs direct access to sensitive credentials.

## Getting Started

### Prerequisites
- Node.js 18 or newer
- npm 9 or newer

### Installation
1. Install front-end dependencies:
   ```bash
   npm install
   ```
2. Install server dependencies:
   ```bash
   cd server
   npm install
   ```

## Environment Variables

### Frontend (`.env`)
| Variable | Description | Required |
| --- | --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk publishable key used for authentication. | Yes |
| `VITE_API_BASE_URL` | Optional override for the API server origin. Defaults to `http://localhost:8787`. | No |

### Server (`server/.env`)
| Variable | Description | Required |
| --- | --- | --- |
| `PORT` | Port for the Express server. Defaults to `8787`. | No |
| `APP_URL` | Base URL used when validating proxy targets. | No |
| `VAPI_API_KEY` | Key used to communicate with the Vapi platform. | Yes |
| `VAPI_TELNYX_CREDENTIAL_ID` | Telnyx credential UUID from Vapi, used to register purchased numbers. | Yes (for Telnyx provisioning) |
| `ELEVENLABS_API_KEY` | ElevenLabs API key for text-to-speech. | Yes |
| `ELEVENLABS_MODEL_ID` | Optional ElevenLabs model identifier. Defaults to `eleven_monolingual_v1`. | No |
| `TTS_API_BASE_URL` | Optional override for the ElevenLabs API base URL. | No |
| `TELNYX_API_KEY` | Telnyx secret used to search and purchase numbers. | Yes (for Telnyx provisioning) |
| `TELNYX_CONNECTION_ID` | Telnyx connection ID to attach purchased numbers for voice. | Yes (for Telnyx routing) |
| `TELNYX_MESSAGING_PROFILE_ID` | Optional Telnyx messaging profile to associate with purchased numbers. | No |
| `GOOGLE_PLACES_API_KEY` | Google Places API key used for onboarding business search (falls back to `GOOGLE_API_KEY` or `VITE_GOOGLE_MAPS_API_KEY` if provided). | Yes (for Places search) |

> Update the existing `.env` files with the variables above (or copy them from these tables) and keep your real secrets out of version control.

## Running the App

Start the API server first:

```bash
cd server
npm run dev
```

Then, in a separate terminal, start the Vite dev server:

```bash
npm run dev
```

The front-end expects the API server at `http://localhost:8787` by default. Set `VITE_API_BASE_URL` if you need to proxy through a different origin.

## API Proxy

The Express server now exposes a secure proxy for ElevenLabs text-to-speech previews:

- `POST /api/voices/preview` – Streams an `audio/mpeg` response from ElevenLabs.
  ```json
  {
    "voiceId": "ELEVENLABS_VOICE_ID",
    "text": "Optional sample text",
    "provider": "elevenlabs"
  }
  ```

The existing `GET /api/voices` endpoint continues to proxy voice metadata from Vapi and falls back to a curated list when the upstream request fails.

## Development Notes

- Audio previews are streamed through the backend so the ElevenLabs API key never leaves the server.
- The front-end now surfaces loading and error states when playing previews.
- Rotate any ElevenLabs keys that may have been previously exposed.
