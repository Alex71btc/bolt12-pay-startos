FROM alex71btc/bolt12-pay:0.4.6@sha256:178e5c71d3f8c535d13bcdd5aa53db82636dba9a77664ccba790703f9ada9eca

COPY --chmod=755 assets/docker_entrypoint.sh /usr/local/bin/docker_entrypoint.sh
COPY --chmod=755 assets/start.sh /usr/local/bin/start.sh
COPY assets/startos_config.py /app/startos_config.py

ENTRYPOINT ["/usr/local/bin/docker_entrypoint.sh"]
CMD []
