# Hardware GPS Integration Contract

## Endpoint

`POST /api/gps/update`

## Authentication & Security (Production)

- Devices must authenticate using a provisioned device token (`Authorization: Bearer <DEVICE_API_TOKEN>`) or signed HMAC header (`X-Device-Signature`).
- The backend verifies that `deviceId` is active and assigned to `busId` in `devices/` before accepting telemetry.
- Unauthenticated GPS updates are rejected with `401 Unauthorized` in production.
- Rate limiting: maximum 1 update per 2 seconds per `deviceId` (recommended interval: 5 seconds).

## Request Payload (`application/json`)

```json
{
  "deviceId": "DEV001",
  "busId": "BUS001",
  "latitude": 11.0168,
  "longitude": 76.9558,
  "speed": 35.5,
  "timestamp": 1798696980000
}
```

### Field Validation Rules

| Field | Type | Constraints |
|---|---|---|
| `deviceId` | `string` | Required, non-empty alphanumeric/hyphen ID |
| `busId` | `string` | Required, must match assigned bus in `devices/{deviceId}` |
| `latitude` | `number` | Required, `-90 <= latitude <= 90` |
| `longitude` | `number` | Required, `-180 <= longitude <= 180` |
| `speed` | `number` | Required, `0 <= speed <= 150` (km/h) |
| `timestamp` | `number` | Required, positive Unix epoch in milliseconds |

## Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "busId": "BUS001",
    "deviceId": "DEV001",
    "recordedAt": 1798696980000,
    "status": "online"
  }
}
```
