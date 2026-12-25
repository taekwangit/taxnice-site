#!/usr/bin/env bash
# 사이트 검사 전체 실행. 문제가 있으면 마지막에 FAIL 목록을 출력하고 1로 끝난다.
cd "$(dirname "$0")/checks" || exit 1
fail=()
for f in *.js; do
  out=$(timeout 300 node "$f" 2>&1); code=$?
  bad=$(printf '%s\n' "$out" | grep -v 'agent-proxy' | grep -c 'errors \[[^]]\|bad: \[[^]]\|NaN\|Error\|small:\|clip:\|overflow \[[^]]')
  if [ $code -ne 0 ] || [ "$bad" -ne 0 ]; then fail+=("$f"); printf '%s\n' "$out" | tail -15; fi
  echo "[$([ $code -eq 0 ] && [ "$bad" -eq 0 ] && echo OK || echo FAIL)] $f"
done
[ ${#fail[@]} -eq 0 ] && echo "모든 검사 통과" || { echo "FAIL: ${fail[*]}"; exit 1; }
