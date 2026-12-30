## ADR-001 | 2026-12-29 | Manage timeleft through Z-Platform

Keep the LAN origin stable. Use a loopback preview for development and
synthetic model fixtures for testing.

Keep app.toml as the primary declaration. Run just test for the local
checks and zp doctor timeleft before delivery. Clean preserves generated
platform files in a dated backup.
