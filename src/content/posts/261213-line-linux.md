---
title: "【chrome拡張サ終記念】LinuxでLINEを動かそう"
description: "サルでもわかる"
publishedAt: 2026-12-013
updatedAt: 2026-12-13
type: Project
tags:
  - "line"
  - "linux"
draft: false
featured: true
---

## Linuxユーザーの受難

**LINEが使えない。**

(LINEに限らずWindowsやMac向けでしかリリースされてないアプリ全てがそう)

LINEに関してはChrome拡張版もあったのだが、なんとサポート終了を迎えそうなので、何らかの代替策を考える必要がありました。

まあ順当にいけばWindows版をWineで動かす感じかなあ...(特大フラグ)

## LINEの仕様変更

26.1.x以降のLINEでは、なんとシステムDLLの電子署名をチェックするようになってしまいました。

Wine付属のDLLは署名がありません！！ピンチ！！！

## 救世主

[line-linux](https://github.com/xullul/line-linux){target=_blank}は、26.1.x以降のWindows版LINEをWineで動作させるための非公式プロジェクトです。

主な機能としては、

- システムDLLの電子署名に起因する起動エラーへの対処
- LINE専用のWine prefixの管理
- 絵文字フォントに起因するクラッシュへの対処
- Wayland環境でのスクリーンショット・クリップボード連携
- 画像表示や動画再生に関する互換性対策
- デスクトップ環境へのアプリケーション登録

などであるようです。

単にLINEを起動できるようにするだけでなく他にもいろいろやってくれているのがとても素晴らしいですね。

またDebian, Ubuntu, Fedora, Archlinux, OpenSUSEなどの主要なディストリビューションで動作確認が取れているのもよい点です。

なおNix flakeによるパッケージを自作しました。詳しくは[こちら](../261206-line-linux-nix/)。
