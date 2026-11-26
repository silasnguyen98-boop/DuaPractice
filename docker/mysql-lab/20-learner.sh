#!/bin/bash
# Sourced at first startup by the official MySQL entrypoint.
case "${MYSQL_LAB_PASSWORD:-}" in
  ''|*[!a-f0-9]*) mysql_error 'MYSQL_LAB_PASSWORD must be a nonempty hexadecimal value.' ;;
esac
docker_process_sql <<SQL
CREATE USER 'dua_learner'@'%' IDENTIFIED BY '${MYSQL_LAB_PASSWORD}' WITH MAX_USER_CONNECTIONS 3;
GRANT SELECT ON lab_sql_intro.* TO 'dua_learner'@'%';
GRANT SELECT ON lab_select.* TO 'dua_learner'@'%';
GRANT SELECT ON lab_sorting_limit.* TO 'dua_learner'@'%';
SQL
