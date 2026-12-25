#!/bin/sh
# Takes a backup, restores it into an empty database, and compares the number of rows of every table.
# A backup that was never restored is only a hope.
set -eu
cd "$(dirname "$0")/.."
in_db() { docker compose exec -T db "$@"; }
count="SELECT relname, (xpath('/row/n/text()', query_to_xml('SELECT count(*) AS n FROM ' || oid::regclass, true, true, '')))[1]
       FROM pg_class WHERE relkind = 'r' AND relnamespace = 'public'::regnamespace ORDER BY 1"

mkdir -p backups
file="backups/raff-$(date -u +%Y%m%dT%H%M%SZ).dump"
in_db pg_dump -U raff --format=custom raff > "$file"
echo "backup: $file, $(wc -c < "$file") bytes"

in_db createdb -U raff restore_check
in_db pg_restore -U raff --exit-on-error -d restore_check < "$file"
before=$(in_db psql -U raff -qAt -F ' ' -d raff -c "$count")
after=$(in_db psql -U raff -qAt -F ' ' -d restore_check -c "$count")
in_db dropdb -U raff restore_check

echo "$after"
if [ "$before" != "$after" ]; then
  echo "DIFFERENT. The database has:"; echo "$before"
  exit 1
fi
echo "the restored database has the same rows"
