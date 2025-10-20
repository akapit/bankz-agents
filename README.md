# Conference Messaging Agent Dashboard

A modern, minimal React dashboard for running and monitoring a messaging agent for conference attendees.

## Features

- **Agent Runner**: Configure and launch messaging campaigns with:
  - Conference selection
  - Customizable message templates with variable substitution
  - Dry run mode for testing
  - Configurable rate limiting
  - Form state persistence via localStorage

- **Real-time Status Monitoring**:
  - Live progress tracking with visual progress bars
  - Detailed count breakdowns (queued, processing, sent, failed)
  - Live log streaming with auto-scroll
  - Run cancellation support
  - Automatic polling with smart backoff and retry logic

- **Run History**:
  - View last 10 runs in a sortable table
  - Detailed side panel for viewing past runs
  - Persistent history stored in localStorage

- **Modern UX**:
  - Toast notifications for all user actions
  - Accessible, keyboard-friendly interface
  - Responsive design for all screen sizes
  - Environment badge showing current environment (Dev, Staging, Prod)
  - Mock mode badge when using simulated APIs

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Vitest** for testing
- No heavy UI libraries - lightweight and performant

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd bankz-agents
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` with your configuration:
```env
# Environment (Dev, Staging, or Prod)
VITE_ENV=Dev

# API Endpoints
VITE_RUN_WEBHOOK=https://api.example.com/run
VITE_STATUS_WEBHOOK=https://api.example.com/status
VITE_CANCEL_WEBHOOK=https://api.example.com/cancel

# Mock mode (set to "1" to enable in-app mocking)
VITE_MOCK=0
```

### Running in Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Running in Mock Mode

Mock mode allows you to explore the full UI without a backend. It simulates:
- Job creation with realistic delays
- Progress updates with live status changes
- Success and failure scenarios
- Log generation

To enable mock mode, set in your `.env`:
```env
VITE_MOCK=1
```

Then start the dev server:
```bash
npm run dev
```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

### Running Tests

```bash
npm test
```

For watch mode:
```bash
npm test -- --watch
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.tsx           # App header with env badge
│   ├── AgentForm.tsx        # Form for configuring runs
│   ├── StatusCard.tsx       # Live status display
│   ├── HistoryTable.tsx     # Run history table
│   ├── RunSidePanel.tsx     # Detailed run view panel
│   └── ToastContainer.tsx   # Toast notifications
├── contexts/           # React contexts
│   └── ToastContext.tsx     # Toast notification system
├── hooks/              # Custom React hooks
│   ├── useAgentRun.ts       # Run management hook
│   └── useStatus.ts         # Status polling hook
├── services/           # API services
│   ├── api.ts               # API client
│   └── mockApi.ts           # Mock API for dev/testing
├── types/              # TypeScript types
│   └── agent.ts             # Type definitions
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## API Integration

The dashboard expects three API endpoints:

### Start Run
**POST** `VITE_RUN_WEBHOOK`

Request:
```json
{
  "conferenceId": "string",
  "messageTemplate": "string",
  "dryRun": boolean,
  "rateLimitPerMinute": number
}
```

Response:
```json
{
  "jobId": "string"
}
```

### Get Status
**GET** `VITE_STATUS_WEBHOOK?jobId=<string>`

Response:
```json
{
  "jobId": "string",
  "status": "queued" | "running" | "succeeded" | "failed" | "cancelled",
  "counts": {
    "total": number,
    "queued": number,
    "processing": number,
    "sent": number,
    "failed": number
  },
  "logs": ["string"],
  "startedAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "error": "string | null"
}
```

### Cancel Run
**POST** `VITE_CANCEL_WEBHOOK`

Request:
```json
{
  "jobId": "string"
}
```

## Features in Detail

### Message Templates

Message templates support variable substitution. Available variables:
- `{firstName}` - Recipient's first name
- `{company}` - Recipient's company
- `{conference}` - Conference name

Example:
```
Hi {firstName},

Thanks for attending {conference}! We hope you enjoyed the sessions.

Best regards,
The {company} Team
```

### Status Polling

The dashboard automatically polls for status updates:
- Polls every 2 seconds while a run is active
- Includes exponential backoff on network errors (429, timeouts)
- Stops polling when status is terminal (succeeded, failed, cancelled)
- Maximum poll duration of 2 minutes with timeout and retry option
- Displays helpful error messages for transient issues

### Accessibility

- Semantic HTML with proper ARIA labels
- Full keyboard navigation support
- Focus management in modals and side panels
- Screen reader friendly
- Large hit areas for buttons and interactive elements

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
