Gateway-API-Kubernetes (Envoy Gateway Demo)

Overview

- What: A compact, hands-on demo showing how to expose a Node/Express backend and an NGINX frontend through the Kubernetes Gateway API using Envoy Gateway.
- Why: Learn how to install the Envoy Gateway controller, create a `Gateway`, and use `HTTPRoute` path-based routing to split traffic (`/api` -> backend, `/` -> frontend).

Prerequisites

- Kubernetes: Basic familiarity with Pods, Services, Namespaces, Deployments.
- Docker: Know how container images and registries work (images in `charts/` are already referenced).

# Gateway-API-Kubernetes (Envoy Gateway Demo)

> Hands-on demo: expose an Express backend and an NGINX frontend via the Kubernetes Gateway API using Envoy Gateway.

---

## Table of contents

- [Quick start](#quick-start)
- [What you'll learn](#what-youll-learn)
- [How this repo is wired](#how-this-repo-is-wired)
- [Path-based routing (demo)](#path-based-routing-demo)
- [Try it — interactive steps](#try-it--interactive-steps)
- [Playground ideas](#playground-ideas)
- [Troubleshooting](#troubleshooting)
- [Author & contact](#author--contact)

---

## Quick start

<details>
<summary>Install Envoy Gateway controller and apply manifests</summary>

1. Install Envoy Gateway controller:

```bash
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.6.1 -n envoy-gateway-system --create-namespace
```

2. Apply infra manifests (namespace, GatewayClass, Gateway):

```bash
kubectl apply -f charts/infra/namespace.yaml
kubectl apply -f charts/infra/gateway-class.yaml
kubectl apply -f charts/infra/gateway.yaml
```

3. Apply app manifests (frontend & backend + httproute):

```bash
kubectl apply -f charts/templates/
```

</details>

## What you'll learn

- Install Envoy Gateway with Helm
- Create a `Gateway` and `HTTPRoute` that route traffic by path
- Route `/api` → backend (Express) and `/` → frontend (NGINX)

## How this repo is wired

- `charts/infra/namespace.yaml` — `learning` namespace
- `charts/infra/gateway-class.yaml` — `GatewayClass` `learning-class` (Envoy controller)
- `charts/infra/gateway.yaml` — `Gateway` `learning-class-gateway` (HTTP port 80)
- `charts/templates/backend-*` — backend deployment uses `aayush1916/gateway-demo:v1`, `backend-svc` proxies to targetPort 3000
- `charts/templates/frontend-*` — nginx frontend and `frontend-svc`
- `charts/templates/http-route.yaml` — `HTTPRoute` that maps paths to services

## Path-based routing (demo)

The included `HTTPRoute` (`charts/templates/http-route.yaml`) contains two rules:

```yaml
rules:
  - matches:
      - path:
          type: PathPrefix
          value: /api
    backendRefs:
      - name: backend-svc
        port: 80
  - matches:
      - path:
          type: PathPrefix
          value: /
    backendRefs:
      - name: frontend-svc
        port: 80
```

- Requests starting with `/api` are routed to `backend-svc` (Express app).
- All other requests are routed to `frontend-svc` (NGINX).

## Try it — interactive steps

Follow these step-by-step checks.

1. Verify the controller and services are running

```bash
kubectl get pods -n envoy-gateway-system
kubectl get svc -n envoy-gateway-system
```

2. Port-forward the Envoy Gateway service (use the service name from previous output):

```bash
kubectl port-forward svc/<envoy-gateway-svc-name> -n envoy-gateway-system 8080:80
```

3. In a new terminal, test routes:

```bash
curl -i http://localhost:8080/            # frontend (nginx HTML)
curl -i http://localhost:8080/api/health # backend health JSON
curl -i http://localhost:8080/api/info   # backend info JSON
```

4. Interactive checklist (mark locally when done):

- [ ] Helm controller installed
- [ ] Infra resources applied (`charts/infra`)
- [ ] App manifests applied (`charts/templates`)
- [ ] Port-forward active and routes responding

## Playground ideas

<details>
<summary>Expand for ideas</summary>

- Add a canary backend and use weighted `backendRefs` to shift traffic gradually.
- Add header-based matches (e.g. `X-Canary: true`) to route to canary targets.
- Try URL rewrites/filters supported by Envoy Gateway controller for path transforms.

Example weighted backend snippet:

```yaml
backendRefs:
  - name: backend-v1-svc
    port: 80
    weight: 90
  - name: backend-v2-svc
    port: 80
    weight: 10
```

</details>

## Troubleshooting

- Inspect Gateway and HTTPRoute status/conditions:

```bash
kubectl get gateway -n learning
kubectl describe gateway learning-class-gateway -n learning
kubectl get httproute -n learning
kubectl describe httproute app-routing -n learning
```

- Check backend logs:

```bash
kubectl logs deploy/backend -n learning
```

## Files of interest

- `charts/infra/gateway-class.yaml`
- `charts/infra/gateway.yaml`
- `charts/templates/http-route.yaml`
- `charts/templates/backend-*` and `charts/templates/frontend-*`

---

## Author & contact

- By — Your brother Aayush Chauhan
- LinkedIn: https://in.linkedin.com/in/aayush-chauhan1916

If this helped you learn, star the repo and share what you built ✨
