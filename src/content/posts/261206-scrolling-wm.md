---
title: "2026年12月版スクロールタイル型WMの情勢【Niri】【Umbriel】"
publishedAt: 2026-12-06
updatedAt: 2026-12-06
type: Note
tags:
  - "linux"
  - "wm"
  - "niri"
  - "umbriel"
  - "noctalia"
draft: false
featured: true
---

## TL;DR

筆者はUmbriel推し、NixOSならUmbriel+Noctaliaが良さそう

筆者も最近NiriからUmbrielへ移行しました。

## スクロールタイル型WMとは

従来のタイル型WM

[hypr.land](https://hyprland.org/){target=_blank}（ホントはGifを貼りたかったが私は持ってないし著作権とかも怖いのでHyprland公式サイトの紹介にとどめておきます。少しスクロールするとデモ動画が出てくるよ）

一方のスクロールタイル型WM

![スクロールタイル型WMの例](../../assets/posts/261206/2026-12-06%2021-36-20.gif){align=center}

スクロールタイル型WMとは、ディスプレイをウィンドウの配置領域そのものではなく、より広い作業空間を参照するためのビューポートとして扱う考え方であるといえます（思想強め）。

GNOME Shellの拡張機能であるPaperWMは、この方式を採用した代表的なプロジェクトの一つであって、Niriはその影響を強く受けています。

## 各WMの比較

| WM | コンポジタ基盤 | スクロール方式の位置付け | 設定形式 |
|---|---|---|---|
| Niri | Rust / Smithay | 中心的な設計思想 | KDL |
| Umbriel | wlroots | 複数あるレイアウトのうちのデフォルト | TOML |
| MangoWM | dwl / wlroots | 複数あるレイアウトのうちの一つ | 独自形式 |
| Scroll | Sway / wlroots | 専用レイアウト | Sway互換形式 |
| Hyprland | Aquamarine等 | 複数あるレイアウトのうちの一つ | Lua等 |

~~Umbriel一択です~~。

Niriは成熟したWM、UmbrielはNoctaliaとの組み合わせで化ける可能性あり、MangoWMはタグベースの管理がおもしろそう、ScrollはSwayやi3から・Hyperlandは既存ユーザーが環境を変えずスクロール型へ移行するならおすすめという感じかと思います。

新規にWM環境へ移行する場合は、実質的にNiriかUmbrielのどちらかを選ぶことになると思います。

## デスクトップシェル

2026年のWaylandコンポジタを比較する上で無視できないのが、デスクトップシェルの存在です。

従来、タイル型WMでデスクトップ環境を構築する際には、ステータスバー、ランチャー、通知デーモン、ロック画面、壁紙管理などを個別のソフトウェアによって実現することが一般的でしたが、近年ではこれらの機能を統合的に提供するデスクトップシェルが発展しています。

### DMS

[DMS（Dux Modular Shell、旧DankMaterialShell）](https://github.com/duxlabs-dev/dux-shell){target=_blank}は、QuickshellとGoを用いて実装されたデスクトップシェルです。

Niriとの統合が進んでおり、シェルの設定画面からコンポジタ側の設定の一部を変更することもできます。

### Noctalia

[Noctalia](https://github.com/noctalia-dev/noctalia){target=_blank}もDMSと同様、デスクトップに必要となる各種機能を統合的に提供するシェルです。

従来はDMSと同じくQuickshellを基盤としていましたが、v5ではC++とOpenGL ESによる独自のネイティブランタイムへ移行しました。また、プラグインの実装にはLuauを採用しています。

さらに、開発チーム自身がUmbrielの開発を行っているほか、ログイン画面やファイルマネージャーの開発も進められているようです。単なるデスクトップシェルというよりも、独自のデスクトップエコシステムを構築する方向へ進んでいるように見えます。

## 2026年末時点での選択肢

重ねてにはなりますが、新規にWM環境へ移行する場合は実質的にNiriかUmbrielのどちらかを選ぶことになると思います。

中でもNiriはすでに実績もあり成熟したWM、Umbrielはまだ開発途上であるもののNoctaliaとの組み合わせが非常に強力、というように棲み分けできるでしょう。

ただしNiriを選ぶ場合にシェルをDMSにするかNoctaliaにするかは好みが分かれそうなところです。

~~シェルを使わずイチから構築するのも楽しいですよとだけ伝えておきます~~。

## NixOSの場合

DMSとNixOSが少々相性が悪いようなので、基本的にはNiri+NoctaliaもしくはUmbriel+Noctaliaの組み合わせをおすすめします。

## おわりに

偉そうに語りましたが、私はHyprlandやDMSなどは触ったことがありません。

こんな私の言うことはアテにしないように。
