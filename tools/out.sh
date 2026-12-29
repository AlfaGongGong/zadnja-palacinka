#!/usr/bin/env bash
C=$(command -v termux-clipboard-set || echo /data/data/com.termux/files/usr/bin/termux-clipboard-set)
[ -x "$C" ] && timeout 5 "$C" < "$1" && echo "Kopirano u međuspremnik." || echo "Međuspremnik nedostupan."
