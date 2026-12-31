# Hardware Module (`hardware/`)

This module contains the IoT hardware architecture, microcontroller firmware, circuit schematics, GPS simulator, and communication contracts for the SmartBus tracking system.

> **Current Phase Status:** Documentation and integration contracts are prepared. Physical firmware implementation and field testing are scheduled for a later phase.

## Folder Structure

```text
hardware/
├── firmware/    # ESP32 / GSM / GPS microcontroller firmware (planned)
├── circuit/     # Schematics, wiring diagrams, BOM (planned)
├── simulator/   # Python/Node GPS telemetry simulator for testing (planned)
├── tests/       # Hardware-in-the-loop and payload validation tests
├── docs/        # Communication protocols and API integration contracts
└── README.md
```

## Integration Contract

Devices transmit telemetry via HTTPS `POST /api/gps/update` to the Next.js backend.
See [GPS Integration Contract](./docs/gps-integration-contract.md) for payload schemas, coordinate validation, authentication headers, and rate-limiting specifications.
