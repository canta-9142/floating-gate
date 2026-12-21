---
title: "パケット配送ゲーム（2026年度神戸高専高専祭・電子工学科展示）"
status: "Completed"
startedAt: 2026-10-13
updatedAt: 2026-12-22
technologies:
  - "golang"
  - "esp32"
repository: "https://github.com/canta-9142/D4_Exhi"
featured: false
---

## パケット配送ゲーム

2026年度の高専祭で、電子工学科の科展示の一つを担当させていただきました。

おかげさまで、ご来場いただいたみなさまにはご好評をいただきました。ありがとうございました。

## ゲーム概要

[HTMLでのデモ版](https://floating-gate.com/projects/denshi-exhibition/app){target=_blank}

上記のデモを実際のハードウェアで遊べるようにし、アーケードゲームのような形にまとめあげた展示です。

![展示の様子](../../assets/projects/Screenshot_20261222-004022.png){align=center}

TCP/IP のパケット配送から着想を得た展示用ゲームで、外周 8 台のプレイヤーノードと内側 3 台のボットノードが LED ストリップの「ルート」で結ばれていて、プレイヤーは自ノードに届いたパケットをボタンで隣接ノードへ振り分けます。振り分けたパケット数などでスコアが決まります。

## 技術的詳細

### 構成

| 構成要素 | 技術等 | 役割 |
|---|---|---|
| ゲームサーバー | Go、net/http、SQLite、Radxa ROCK 3B（使用機器） | パケット生成・転送、得点、ラウンド進行、機器割当、記録保存 |
| プレイヤー筐体 ×8 | ESP32-S3、ST7796S、Arduino C++、FreeRTOS、LovyanGFX、ArduinoJson 7 | 4ボタンの入力、ST7796S液晶へのキュー・残り時間・結果表示 |
| LED制御基板 ×7 | ESP32-C3、Arduino C++、Adafruit NeoPixel | WS2812Bテープ24経路の転送演出、Botの混雑表示 |
| Web管理画面 | HTML、CSS、JavaScript、Go embed | 運転開始・停止、筐体の受付切替、機器の割当・交換・確認、スコア閲覧 |
| ブラウザデモ | 単体HTML | 筐体なしで遊べるゲームシミュレーター |

### 構成図

```mermaid
flowchart TD
  Admin["管理者のブラウザ<br/>Web管理画面"]

  subgraph Server["サーバーホスト · Go"]
    direction TB
    Web["web<br/>管理画面の配信・HTTP API"]
    App["app<br/>ゲーム状態・パケット転送・得点"]
    Serial["serial<br/>USB CDC接続・機器識別"]
    Records["records<br/>記録の読み書き"]
    Bots["論理Botノード ×3<br/>自動転送・各4件のバッファ"]

    Web <-->|"管理操作・状態取得"| App
    App <-->|"入力イベント・機器への通知"| Serial
    App <-->|"ラウンド結果・集計用の記録"| Records
    App <-->|"Botキュー・自動転送"| Bots
  end

  subgraph Exhibit["展示機器"]
    direction TB
    Player["プレイヤー筐体 ×8<br/>ESP32-S3"]
    Buttons["各筐体の転送ボタン ×4"]
    LCD["各筐体の液晶<br/>キュー・タイマー・得点"]
    LED["LED制御基板 ×7<br/>ESP32-C3"]
    Strips["ノード間のLEDテープ ×24経路<br/>パケット転送を表示"]
    Towers["Botのシグナルタワー ×3<br/>バッファの混雑を表示"]

    Buttons --> Player
    Player --> LCD
    LED --> Strips
    LED --> Towers
  end

  Devices[("devices.json<br/>機器UIDとノードの割当")]
  DB[("records.sqlite3<br/>プレイ記録")]

  Admin <-->|"LAN上のHTTP"| Web
  Serial <-->|"USB CDC · JSON Lines"| Player
  Serial <-->|"USB CDC · テキスト命令"| LED
  App <--> Devices
  Records <--> DB
```

### ディスプレイの描画品質向上のための取り組み

プレイヤー側はESP32-S3の2コアに入力・通信処理とLCD描画を分けています。長さ1のFreeRTOSキューで最新の描画状態を渡すため、描画が遅れたときに古いフレームが溜まりません。480×320のRGB565バッファをPSRAMに2枚置き、変化した領域を列方向にDMA転送します。LCDの走査位相を推定して転送タイミングを合わせ、画面のちらつきやティアリングを抑える設計です。
