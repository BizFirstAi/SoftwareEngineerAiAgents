# Infrastructure Architecture

> **Correction 2026-12-21 (checked against the code).** In BizFirst the Server Registry stores named connection targets (SQL Server,
> Postgres, S3-compatible storage, email and so on): name, type, host, port, region, settings JSON and a `CredentialID` reference.
> The platform does **not** provision machines, install software, deploy apps or monitor hosts through these tools. Provisioning,
> SSH, deployment and monitoring content in this file is general background, not a BizFirst API.
> - MCP tools (server key `servers`): read `find_servers`, `get_server`; write `create_server`, `update_server`, `bind_server_credential`,
>   `set_server_enabled`, `delete_server`. None is human-only. The browser bridge blocks `delete_server` and `bind_server_credential`.
> - Real REST base: `api/v1/platform/servers` (also `server-categories`, `server-types`, `server-providers`), not `https://api.bizfirst.com/servers/v1`.
> - Never ask for or type a password or key: a server takes only a `CredentialID` (the person creates the credential in the UI).
> - Parameters and rules: [ServerAgent README](../../Agents/Builders/ServerAgent/README.md). Auth: [`MCP_SERVER_CONFIG.md`](../../MCP_SERVER_CONFIG.md).

How servers integrate with the BizFirst ecosystem.

## System Components

```
┌─────────────────────────────────────────────────┐
│         InstallHub (Provisioning)                │
│  - Server registration, lifecycle events        │
│  - Tenant assignment, quota management          │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────┴───────────────────────────────┐
│         Server Infrastructure                    │
│  ┌──────────┬──────────┬─────────┬────────┐    │
│  │ Physical │    VM    │Container│ Cloud  │    │
│  └──────────┴──────────┴─────────┴────────┘    │
└──────────────────┬────────────────────────────┘
                   │
┌──────────────────┴────────────────────────────┐
│     NodeHost (Deployment)                     │
│  - Package management, service installation  │
│  - Configuration push, auto-update            │
└──────────────────┬────────────────────────────┘
                   │
  ┌────────────────┼────────────────┐
  │                │                │
┌─┴────────┐  ┌───┴────────┐  ┌───┴────────┐
│IaaS/      │  │Observab.   │  │Credentials │
│Deployment │  │(Metrics)   │  │(Secrets)   │
└───────────┘  └────────────┘  └────────────┘
```

## Network Architecture

```
┌────────────────────────────────────────────────┐
│  Internet / Public Network                      │
└────────────────┬───────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
    ┌───┴────┐        ┌──┴────┐
    │ LoadBal│        │NAT GW │
    └───┬────┘        └──┬────┘
        │                │
  ┌─────┴────────────────┴─────┐
  │  VPC / Virtual Network      │
  │  ┌──────────────────────┐   │
  │  │ Public Subnet        │   │
  │  │ ┌──────┐ ┌──────┐   │   │
  │  │ │Web   │ │API   │   │   │
  │  │ └──────┘ └──────┘   │   │
  │  └──────────┬───────────┘   │
  │  ┌──────────┴───────────┐   │
  │  │ Private Subnet       │   │
  │  │ ┌──────┐ ┌──────┐   │   │
  │  │ │DB    │ │Cache│   │   │
  │  │ └──────┘ └──────┘   │   │
  │  └──────────────────────┘   │
  └─────────────────────────────┘

Security Groups / Firewall Rules:
- Inbound: HTTP (80), HTTPS (443), SSH (22)
- Outbound: DNS (53), NTP (123), Internet
- Inter-server: Custom rules per tier
```

## Multi-Tenancy Isolation

```
┌─────────────────────────────────────────┐
│  Single Physical / Cloud Infrastructure │
│                                         │
│  ┌──────────────┬──────────────┐       │
│  │  Tenant A    │  Tenant B    │       │
│  │  VPC/Network │  VPC/Network │       │
│  │              │              │       │
│  │ ┌──────────┐ │ ┌──────────┐ │       │
│  │ │ Servers  │ │ │ Servers  │ │       │
│  │ │ TenantID │ │ │TenantID  │ │       │
│  │ │ = A      │ │ │ = B      │ │       │
│  │ └──────────┘ │ └──────────┘ │       │
│  └──────────────┴──────────────┘       │
│                                         │
│  Isolation Mechanisms:                  │
│  - Network: VPC/Subnet per tenant       │
│  - Security Groups: Tenant-specific     │
│  - IAM: RBAC per tenant                 │
│  - Data: TenantID column in all tables  │
│  - Storage: Separate volumes/buckets    │
└─────────────────────────────────────────┘
```

## Monitoring and Observability

```
Servers
  └─→ Health Agent (logs, metrics, events)
      └─→ Observability Service
          ├─→ Metrics Store (Prometheus/InfluxDB)
          ├─→ Log Store (ELK / CloudWatch)
          ├─→ Trace Store (Jaeger / Application Insights)
          └─→ Dashboard + Alerting
              ├─→ CPU/Memory/Disk thresholds
              ├─→ Network latency
              ├─→ Service availability
              └─→ Custom business metrics
```

**Monitored Metrics:**
- **System** — CPU %, Memory %, Disk %, Network I/O
- **Process** — Service uptime, restart count, error rate
- **Application** — Request latency, throughput, error codes
- **Security** — Failed login attempts, privilege escalation, unusual activity

## Disaster Recovery

```
Primary Data Center         Secondary Data Center
┌──────────────────┐       ┌──────────────────┐
│  Servers         │       │  Servers         │
│  ├─ Active       │──────→│  ├─ Standby      │
│  └─ Services     │       │  └─ Services     │
└──────────────────┘       └──────────────────┘
     │                             ↓
     └─────────────────────────────┘
          Replication (RTO/RPO)
```

**Recovery Strategies:**
- **RTO (Recovery Time Objective)** — Target downtime (minutes to hours)
- **RPO (Recovery Point Objective)** — Data loss tolerance (seconds to hours)
- **Active-Active** — Both sites serve traffic (RTO: seconds, RPO: seconds)
- **Active-Passive** — Failover on demand (RTO: minutes, RPO: minutes)
- **Backup-Only** — Restore from backups (RTO: hours, RPO: hours)

## Security Hardening

**Server Hardening Checklist:**
- [ ] OS: Latest patches, minimal services, disabled unused ports
- [ ] Network: Firewall rules, NACLs, VPC isolation
- [ ] Auth: Disable default accounts, SSH key-based only (no passwords)
- [ ] Encryption: TLS/mTLS for service-to-service, encryption-at-rest
- [ ] Secrets: Use Credentials system (never hardcoded)
- [ ] Audit: Enable logging, monitor access, alert on anomalies

## Next Steps
- [Configuration Schema](03-configuration-schema.md)
- [Deployment Model](04-deployment-model.md)
- [API Reference](05-api-reference.md)
