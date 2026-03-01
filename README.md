# Personal Pod & Sovereign Data

A decentralized data platform built on the [Solid](https://solidproject.org/) protocol, featuring healthcare (FHIR) management and ethical AI licensing.

## Features

- **Decentralized Storage**: Powered by Community Solid Server (CSS).
- **FHIR Gallery**: View and manage your health records in a structured way.
- **AI Consent (CC for AI)**: Machine-readable permissions for AI training and generation.
- **Unified Identity**: Use your WebID for seamless, sovereign login.

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Quick Start

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-repo/solitude.git
    cd solitude
    ```

2.  Startup the environment:
    ```bash
    docker-compose up -d
    ```

3.  Access the dashboard:
    Navigate to `http://localhost:3000` to setup your pod.

## Documentation

- [Concept Document](concept.md)
- [Implementation Plan](.gemini/antigravity/brain/81ef2aa1-aeaa-49a4-ae47-e99db2e1344e/implementation_plan.md)

## Development

The frontend dashboard is built with React, Vite, and Tailwind CSS. See the `dashboard/` directory for more details.

## License

This project is open-source and available under the [MIT License](LICENSE.md).
