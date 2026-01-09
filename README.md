# AJC defPack Decoder

A desktop application for decoding Animal Jam Classic defPack files with a modern Electron UI.

## Features

- Configurable client version selection
- Default downloads to Desktop
- Real-time progress tracking
- Dark theme UI
- Lightweight and fast

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the application:
```bash
npm run build
```

3. Run in development mode:
```bash
npm run dev
```

4. Build for distribution:
```bash
npm run dist
```

## Usage

1. Enter the Animal Jam version number (e.g., 1811)
2. Select or keep the default output directory (Desktop)
3. Click "Download All Defpacks" to start the download
4. Monitor progress in the log area

## Project Structure

```
src/
├── main/           # Electron main process
├── renderer/       # UI files (HTML, CSS, JS)
├── backend/        # Decoder logic and config
└── utils/          # Utility functions
```

## Legal Notice

**Disclaimer**: This software is provided "as-is" without warranty. The developer assumes no liability for any consequences arising from its use.

**Third-Party Affiliation**: This project is independent and not affiliated with WildWorks Inc. All game-related trademarks and assets belong to their respective owners.

**License**: Licensed under the PolyForm Noncommercial License 1.0.0. Noncommercial use, modification, and distribution are permitted. Commercial use is prohibited.

**Attribution**: Redistribution or use in public/commercial capacity must include attribution to glvckoma and a link to this repository.

**Usage Restrictions**: Educational and research purposes only. Must not be used for unauthorized access, credential validation, or any activity violating terms of service. Users are solely responsible for compliance with applicable laws and regulations.

**Rights Holder Requests**: Upon verified request from WildWorks Inc. or authorized representatives, this project may be removed at the developer's discretion.

## Credits

Made with 🤎 by glvckoma.
