#!/usr/bin/env bash
# main을 올리고, 사이트에 실리는 gh-pages 브랜치를 main에서 .claude 폴더만 뺀 내용으로 맞춘다.
# 사용: 커밋을 끝낸 뒤 저장소 안에서 실행.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || { echo "커밋하지 않은 변경이 있습니다. 먼저 커밋하세요."; exit 1; }
grep -q 'naver-site-verification' index.html && grep -q 'google-site-verification' index.html || { echo "index.html에 검색 확인 코드가 없습니다. 지우면 안 됩니다."; exit 1; }
[ "$(cat CNAME)" = "taxnice.com" ] && [ -f .nojekyll ] || { echo "CNAME 또는 .nojekyll이 없습니다."; exit 1; }
git push -u origin main
git fetch origin gh-pages
tree=$(git ls-tree main | grep -v $'\t\\.claude$' | git mktree)
if [ "$tree" = "$(git rev-parse origin/gh-pages^{tree})" ]; then echo "사이트 내용 변경 없음 (gh-pages 그대로)"; exit 0; fi
commit=$(git -c user.name="${GIT_AUTHOR_NAME:-Claude}" -c user.email="${GIT_AUTHOR_EMAIL:-noreply@anthropic.com}" commit-tree "$tree" -p origin/gh-pages -m "사이트 반영: $(git log -1 --format=%s main)")
git push origin "$commit:refs/heads/gh-pages"
echo "올렸습니다. 1~2분 뒤 https://taxnice.com 에 반영됩니다."
