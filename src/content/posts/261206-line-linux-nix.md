---
title: "line-linuxをflakeでパッケージングしました【NixOS】"
description: "LINEのフォントがおかしい問題への対処方法も含む"
publishedAt: 2026-12-06
updatedAt: 2026-12-06
type: Project
tags:
  - "line"
  - "linux"
  - "nixos"
  - "flake"
draft: false
featured: true
---

## クイックアクセス

[GitHubリポジトリ(https://github.com/canta-9142/line-linux-nix)](https://github.com/canta-9142/line-linux-nix){target=_blank}

## 近況？

NixOSを使い始めてから長らく最新リリースは`26.05`のままでしたが、11月の末に晴れて`26.11`がリリースされました。
メンテナーの皆様方には頭が上がりません。

次期リリース`27.05`のコードネームは "Axolotl" 、ウーパールーパーです。かわいいですね。（あとアルファベットが一周しましたね）

## line-linux-nix

前に試みたときは半ば諦めてしまったのですが、今回こそはと思いLINEにトライしてみました。

前回からは状況が変わっているようで、新しく GitHub にリポジトリ（[xullul/line-linux](https://github.com/xullul/line-linux){target=_blank}）ができていました。これについては[別の記事](../261213-line-linux/)で解説しています。

今回作成した [line-linux-nix](https://github.com/canta-9142/line-linux-nix){target=_blank} は、`xullul/line-linux` のforkで、flake のみを追加し Nix でパッケージングしたものです。

以下で試せます。

```bash
nix run github:canta-9142/line-linux-nix -- install
nix run github:canta-9142/line-linux-nix -- launch
```

永続的に追加したい場合は、`packages.x86_64-linux.default` を `environment.systemPackages` または `home.packages` に追加してください。これは LINE のデスクトップエントリーを含みます。

また他に特筆すべき点として、Wine は XWayland で動作するように設定してあります。これは Niri/Umbriel 環境での Wayland 版の動作が芳しくなかったからです。一度試されてみるのも面白いかと思います。

## LINEのフォントがおかしい

### 症状

英数字に関してはこんな感じ

![レースチームに所属してるわけではないです](../../assets/posts/261206/screenshot_20261206_001703-annotated.png){align=center}

なんか左に寄ってて見切れちゃってます。

日本語はこんな感じ

![思ってもないことを言わされています](../../assets/posts/261206/screenshot_20261206_005212-annotated.png){align=center}

明朝体というか宋体というかでキモイです。

（今思えば LINE の設定からフォントをいじってみればよかったと思うのだが、それは言わないお約束（気づきませんでした））

### 原因と対策

これらは Wine に同梱されているフォントが原因みたいです。

日本語の方は、すでに [記事](https://note.com/cammi_wart/n/nb04876c4ec64){target=_blank} などにもある通り、winetricks で cjkfonts をインストールすることで解決できます。

英数字の方は、こちらは同様の事例が見つからなかったのですが、winetricks で tahoma をインストールすることで解決できました。LINE で使われるデフォルトの英数字フォントが Tahoma なようです。

今回の line-linux-nix では、この winetricks のコマンドについても LINE の WINEPREFIX に対して実行するようにしています。

この問題が NixOS 固有のものであるのか、はたまた別の問題なのかはわかりませんが、同じ症状が出ている方にとっては参考になるかと思います。
