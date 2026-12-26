# Floating-Gate.com

個人ブログのソースコードです。

## 構成

- Astro 7
- Astro Content Collections
- Tailwind CSS 4（Viteプラグイン）
- Markdown / MDX
- クライアントJavaScriptなし (ブログ本体に限る、その他アプリはクライアントJSが必要な場合あり)

## 開発環境

Nix Flakes と nix-direnv を使用します。Nix で Flakes を有効化し、direnv と
nix-direnv のシェル連携を設定したうえで、初回のみ次を実行してください。

```sh
direnv allow
pnpm install --frozen-lockfile
```

以降は、このディレクトリに入ると Node.js 22 と pnpm を含む開発環境が自動で有効に
なります。direnv を使わずに `nix develop` で入ることもできます。

開発サーバーはバックグラウンドで起動します。

```sh
pnpm astro dev --background
```

## 寄稿記事

`src/content/authors.json` に著者IDと表示名を登録します。`url` には任意でプロフィールのURLを指定できます。

```json
{
  "guest-handle": {
    "name": "寄稿者の表示名",
    "url": "https://example.com/"
  }
}
```

寄稿記事の frontmatter に `author: guest-handle` を指定すると、記事ページと一覧に署名が表示されます。
`pnpm content:new` でも登録済みの寄稿者を選べます。通常の記事では `author` を省略します。

## Markdown alerts

Post と Project の本文で GitHub 風の alert 記法を使えます。

```md
> [!WARNING]
> この操作は元に戻せません。
```

`NOTE`、`TIP`、`IMPORTANT`、`WARNING`、`CAUTION` に対応しています。

## Markdown画像のキャプションとサイズ指定

画像を単独の段落に置くと、`[]` の代替テキストが画像の下にも表示されます。
画像の説明とキャプションを分けたいときは、画像パスの後に `"キャプション"` を指定します。

```md
![展示の様子](./image.png){align=center}

![机に並んだ自作のアンプ](./image.png "展示の様子"){align=center}
```

どちらの例も画像の下に「展示の様子」と表示されます。文章の途中にある画像や、代替テキストと
タイトルが両方とも空の画像にはキャプションが付きません。

画像記法の直後に `{width=300px}` のように記述すると、表示サイズを指定できます。

```md
![説明](./image.png){width=300px}
![説明](./image.png){height=200px}
![説明](./image.png){width=50% height=200px}
![説明](./image.png){width=300px align=center}
![説明](./image.png){align=right}
```

`width` と `height` は `px`、`%`、`em`、`rem`、`auto` に対応し、単位なしの数値は
`px` として扱います。片方だけ指定すると縦横比を維持します。
`align=left`・`align=center`・`align=right` で画像を左寄せ・中央寄せ・右寄せにできます。
画像は独立した行に配置され、文章は回り込みません。`align` 単独でも指定できます。
未対応の属性や不正な値を含む指定は、そのまま本文に表示されます。

## Markdownリンクを別タブで開く

リンク記法の直後に `{target=_blank}` を付けると、別タブで開きます。

```md
[Astro ドキュメント](https://docs.astro.build/){target=_blank}
```
