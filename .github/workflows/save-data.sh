#!/usr/bin/env bash
# market.yml から使う：指定したファイルに変化があれば、コミットして main に送る。
# 使い方: bash .github/workflows/save-data.sh "コミットの見出し" ファイル...
set -u
title="$1"; shift
git config user.name "github-actions[bot]"
git config user.email "41898283+github-actions[bot]@users.noreply.github.com"
git add "$@"
if git diff --cached --quiet; then
  echo "変更なし"
  exit 0
fi
git commit -m "${title}（$(TZ=Asia/Tokyo date +%Y-%m-%d)）"
# 取得中（数十分）に main へ別の変更が送られていると送信が拒否されるため、
# 最新を取り込んでから送る。ぶつかったときは間隔をあけて最大4回やり直す
for i in 1 2 3 4; do
  git pull --rebase origin main && git push origin HEAD:main && exit 0
  echo "送信できなかったため $((i * 10)) 秒後にやり直します"
  sleep $((i * 10))
done
exit 1
