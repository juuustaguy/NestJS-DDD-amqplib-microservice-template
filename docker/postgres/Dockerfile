FROM postgres:17
LABEL maintainers="Karachev Egor <karachevegor26@gmail.com>"

COPY init /docker-entrypoint-initdb.d
COPY sql_init.sh /sql_init.sh
