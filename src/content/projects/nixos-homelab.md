---
title: "自宅サーバーをNixOSで構築する"
description: "Homelab"
status: Completed
updatedAt: 2026-12-21
technologies:
  - "NixOS"
  - "Homelab"
repository: "https://git.floating-gate.com/jinji/nixos-config"
featured: true
---

自身のNixOS構成のリポジトリである[nixos-config](https://git.floating-gate.com/jinji/nixos-config){target=_blank} における、サーバー周りの構成について解説します。

## ホスト

- `ryzen`
  - M/B: MSI MPG X570 Gaming Plus
  - CPU: AMD Ryzen 7 3700X
  - RAM: 16GB
  - Storage: NVMe SSD 500GB x2 (ソフトウェア RAID 1)
  - GPU: NVIDIA QUADRO K600 (こいつは古すぎてNouveau無効化しないと画面映らないぞ)
- `rock3b`
  - ボード: Radxa ROCK 3B
  - SoC: Rockchip RK3568
  - RAM: 8GB
  - Storage: NVMe SSD 256GB
- `cubiea5e`
  - ボード: Radxa Cubie A5E
  - SoC: Allwinner A527
  - RAM: 2GB
  - Storage: NVMe SSD 256GB

## 機能・サービス一覧

- Forgejo (Git サーバー) および Forgejo Runner
- Blog (これ)
- Grafana (監視ダッシュボード)
- Nix キャッシュサーバー
- Immich (写真管理サーバー)
- 高可用性 (HA):
  - Corosync / Pacemaker による 3 投票ノード構成
  - Diskless SBD (STONITH Block Device) によるフェイルオーバー制御
  - DRBD による Forgejo データの同期
- デプロイと検証: [deploy-rs](https://github.com/serokell/deploy-rs){target=_blank} および当構成専用スクリプト `ha-deploy`
- ARM64 ボード対応
  - aarch64カーネルをRyzenからクロスビルド
  - ファン制御・RJ45ポートのLED制御などのボード固有機能

## 構成図

```mermaid
flowchart TD
  Laptop["Dell Inspiron 5425<br/>x86_64"]
  Internet["インターネット"]
  Tunnel["Cloudflare Tunnel"]

  Internet --> Tunnel
  Laptop -->|"Nix キャッシュ取得"| Tunnel
  Laptop -->|"Nix リモートビルド · SSH"| Ryzen

  subgraph HA["Corosync / Pacemaker · 3 投票ノード · Diskless SBD"]
      Rock["rock3b · ARM64<br/>192.168.11.101<br/>Forgejo 用 DRBD ディスク"]
      Cubie["cubiea5e · ARM64<br/>192.168.11.103<br/>Forgejo 用 DRBD ディスク"]
      Ryzen["ryzen · x86_64<br/>192.168.11.201<br/>Nix / Web CI Runner · Nix Builder · Immich"]

      Rock <-->|"Forgejo データを DRBD で同期"| Cubie
      Ryzen -.->|"Forgejo DRBD のディスクレス票"| Rock
      Ryzen -.->|"Forgejo DRBD のディスクレス票"| Cubie
      Ryzen -->|"Blog と Nix キャッシュの複製"| Cubie
  end

  Tunnel --> Forgejo["git.floating-gate.com<br/>Forgejo VIP · 192.168.11.231"]
  Tunnel --> Blog["floating-gate.com<br/>Blog VIP · 192.168.11.232"]
  Tunnel --> Grafana["telem.floating-gate.com<br/>Grafana VIP · 192.168.11.233"]
  Tunnel --> Cache["cache.floating-gate.com<br/>Nix Cache VIP · 192.168.11.234"]

  Forgejo -->|"優先"| Rock
  Forgejo -.->|"切替先"| Cubie
  Blog -->|"優先"| Ryzen
  Blog -.->|"切替先"| Cubie
  Grafana -->|"優先"| Rock
  Grafana -.->|"切替先"| Ryzen
  Cache -->|"優先"| Ryzen
  Cache -.->|"切替先"| Cubie

  Ryzen -->|"CI Runner 接続"| Forgejo
```
