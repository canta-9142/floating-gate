---
title: "Linuxカーネルへ貢献しました"
publishedAt: 2026-12-26
updatedAt: 2026-12-26
type: Log
tags:
  - "linux"
  - "foss"
draft: false
featured: true
---

## OpenAIやるやん

クリプレは〜？？？と嘆いていましたが([記事](../261226-diary))、26日にリセットしてくれました

27日にもまたリセット来るらしい

~~やっぱり無能かも~~

あとは Skydive 使ってみたいけどそれだけのために Windows 環境整えないといけないのか〜という気持ち

## Linux カーネルへの貢献

### TLDR

私が自宅で運用しているサーバーの HA クラスタの一つ Radxa Cubie A5E で、12/23 にリリースされた Linux カーネル 7.3.11 へのアップデートにより起動しなくなるという問題が発生しました。

これは Linux stable への不完全なバックポートにより発生したリグレッションでした。

最終的には vanilla カーネルによる再現試験を行い、その結果を Linux stable メーリングリストへ報告した結果、7.3.y および 6.18.y の両方の LTS カーネルに対する revert パッチが stable queue へ追加されました（2026年12月26日現在）。

### 前提

Radxa Cubie A5E は、Radxa 社により開発・販売されている Allwinner A527 SoC (8コア) を搭載したコンパクトな SBC です。

![ボードというよりケースが秀逸](../../assets/posts/261226/screenshot_20261226_211128-annotated.png){align=center}

Cubie A5E は、mainline Linux でのサポートが進んできていますが、まだ全てのハードウェアが利用できるわけではないため、私の環境では以下の機能に関するパッチを追加したカーネルを使用しています。

- PCIe・NVMe
- USB 3.0・Combo PHY
- 温度センサー
- CPUクロック・電源管理

Nixpkgs 標準のパッチも含め計21件のパッチが適用されています。

これらを使って NVMe から起動する NixOS の環境を構築し、最近は比較的安定して運用できておりました。また 7.3 系がちょうど LTS になったタイミングでもあり、ちょうどCubieにおいてはバージョンを 7.3 へ固定するなどしておりました([88ac5d9](https://github.com/canta-9142/nixos-config/commit/88ac5d956ffd4c9ea46d319ab7a4653c9c6d6dff))。

### 原因

カーネルを 7.3.10 から 7.3.11 へアップデートしたところで、Cubie が起動しなくなるという問題が発生しました（12月24日）。

その後 LLM (Codex, gpt-6.2-sol) との調査で以下のコミットが問題を引き起こしているとわかりました。

[e7876aaca263 ─ arm64: dts: allwinner: a523: drop the PA GPIO interrupt](https://github.com/gregkh/linux/commit/e7876aaca263bc59982821b2c60f5239976888e5){target=_blank}

このコミットの変更内容は非常に小さく、A523 の Device Tree から PA GPIO に対応する割り込みエントリを削除するというだけのものです。

```patch
- interrupts = <GIC_SPI 67 IRQ_TYPE_LEVEL_HIGH>,
-              <GIC_SPI 69 IRQ_TYPE_LEVEL_HIGH>,
+ interrupts = <GIC_SPI 69 IRQ_TYPE_LEVEL_HIGH>,
```

なお A527 は A523 と同じダイを使用した SoC であり、A523に比べて I/O が拡張された製品です。Linux カーネルでは Device Tree の定義や各種ドライバが共通となっています。

**GPIOバンクとIRQバンクについて**

Allwinner A523 では、PA GPIO が実装されておらず、実際に利用できる GPIO バンクは PB から PK 間での 10 バンクです。

しかし、ハードウェア上の IRQ レジスタ領域には PA に対応する枠 (GIC_SPI 67) が存在します。

従来の pinctrl ドライバには、GPIO バンクの列挙時に PA が存在することを前提として IRQ バンク番号を割り当ててしまう問題がありました。

そのため、PA が存在しない A523 では PB の IRQ バンク番号が 1 から始まり、最後の PK では配列の範囲外へのアクセスも発生する状態でした。

以前は Device Tree に未実装の PA に対応する IRQ エントリを追加することで、割り込みの対応関係のずれを回避していました。

これをドライバ側から修正するのが、以下の upstream コミットです。

[c91d61f68440 ─ pinctrl: sunxi: dt: number ther IRQ banks from the first one that has IRQs](https://linux.googlesource.com/linux/kernel/git/torvalds/linux/+/c91d61f68440579b3cf7d802e939217c336ac938){target=_blank}

この修正では、IRQ バンク番号を最初に実装されているバンクから数え、論理的な IRQ バンク番号とハードウェア上のレジスタ位置の対応を別途定義するようにしています。

A523 の場合、PB から PK には論理番号 0 〜 9 が割り当てられ、ハードウェア上のバンク番号 1 〜 10 にマッピングされます。

ところが、Linux 7.3.11 には Device Tree 側の修正だけがバックポートされ、ドライバ側の修正が取り込まれていませんでした。（ドライバ側の修正は Linux 7.4 以降で起こった変更との互換性問題があったため stable へのバックポートが見送られたようです）

この結果、Device Tree の IRQ エントリとドライバが想定する番号との間に不整合が生じます。

なお、この問題は元のパッチのレビュー段階で既に指摘されていました。

[元のパッチとレビュー ─ Patchwork](https://patchwork.armbian.eu/project/patchwork/patch/20261210152926.355111-4-pmazzini@gmail.com/){target=_blank}

Linux カーネルの AI レビューボットである Sashiko は、Device Tree 側のパッチだけが stable に取り込まれた場合、GPIO 割り込みの対応関係がずれてリグレッションが発生する可能性を指摘していました。

また、メンテナからも、Device Tree ABI を変更するパッチシリーズであるため、関連する 3 つのパッチを同じリリースに含める必要があるという指摘がありました。

まさにその懸念が現実になった形でした。

### 検証・再現試験

問題のコミットを [revert](https://github.com/canta-9142/nixos-config/blob/main/hosts/cubiea5e/patches/a523-restore-pa-gpio-interrupt.patch){target=_blank} したところ、私の運用環境では 7.3.11 でも正常に起動するようになりました。

Linux カーネルのリグレッションとして報告するため、独自パッチを適用していない vanilla カーネルでも再現試験をおこなうことにしました。

検証用の NixOS 構成を、普段使用している構成とは独立した[リポジトリ](https://github.com/canta-9142/cubie-a5e_7-3-11_regression-test){target=_blank}に作成しました。

用意したカーネルは以下の3種類：

- Vanilla Linux 7.3.10
- Vanilla Linux 7.3.11
- Linux 7.3.11 + 問題のコミットのrevertのみ

また、以下の条件も統一しています。

- kernel.orgの公式ソースを使用
- カーネルソースのSHA-256を固定
- 同一のカーネルコンフィグ
- 各カーネルから生成したDTBを使用
- 同一のブートローダーとユーザーランド
- 外部カーネルモジュールを使用しない

Nixの宣言的な構成管理は、このように実験条件を統一した環境を複数用意する用途とも相性が良いと感じます。

（なおこの Cubie A5E ボードは原因不明ですが UART が利用できないため、正確な停止箇所や IRQ storm の発生については確認できていませんが）結果としては当初の予想通り Vanilla Linux 7.3.11 のみで起動できませんでした。

### 報告と回答

今回はLinux stableブランチで発生したリグレッションなので、stableメーリングリスト宛てに、関連するメンテナやregressionsメーリングリストなどをCCに入れて報告しました。

報告した内容は主に以下のとおりです。

- 問題が発生したハードウェアとカーネルバージョン
- vanillaカーネルでの実機検証結果
- 原因となるstableコミット
- 不足しているupstreamコミット
- 再現環境と検証エビデンス
- 問題のコミットをrevertしてほしいという提案

12月25日に報告を行いましたが、同日元のパッチの作者であるPablo Mazzini氏から、3つのパッチを一緒に適用する必要があり、今回のケースではrevertするのが適切だという回答をいただきました。

さらに、Linux 6.18.yにも同じ問題が存在することを指摘していただきました。

その後、日本時間の12月26日午前7時25分、stableメンテナのSasha Levin氏から以下の返信がありました。

> Queued the revert for 7.3 and 6.18, thanks.

7.3.yと6.18.yの両方について、問題のコミットをrevertする修正がstable queueに追加されました。

[メーリングリストのスレッド](https://lore-kernel.gnuweeb.org/all/2026-12-25-1-daily-reply-r2-0005%40kernel.org/t/){target=_blank}

## まとめ

クリスマスにSBCのカーネルを何度もビルドすることになるとは思っていませんでしたが、結果的には良い経験になりました。

めちゃくちゃ理想を言えばサーバーなどで利用しているソフトウェアにどんなコミットが入ってきているかは日頃から追いかけておくべきなんですけどね〜

あと自分の名前が入るというのはなかなか感慨深い...

[該当パッチ](https://kernel.googlesource.com/pub/scm/linux/kernel/git/stable/stable-queue/+/refs/heads/master/queue-7.3/revert-arm64-dts-allwinner-a523-drop-the-pa-gpio-int.patch?fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAac4YQ7KlguLN9TSeQzK0E8tfIcx1a6T0O7YuIcWiFCRuWbm4u66LPqGfqWGLA_aem_XabkcsqU4AF7fyvwuyg9uw){target=_blank}

![にこにこ](../../assets/posts/261226/screenshot_20261226_212809-region.png){align=center}
