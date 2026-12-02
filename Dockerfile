FROM alex71btc/lndk:bolt12-pay-0.3.16-multiarch@sha256:8fee8bd094d7a3e59f596ce978097655ef820a88971aad52d6aac931c1894fb6 AS lndkstage

FROM python:3.11-slim

USER root

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    wget \
    ca-certificates \
    bash \
    build-essential \
    automake \
    pkg-config \
    libtool \
    libffi-dev \
    libgmp-dev \
    && rm -rf /var/lib/apt/lists/*

# The upstream app lives in the app/ subdir of the lndk-pay monorepo (pinned
# as the ./upstream submodule). Copy requirements first so pip install stays cached.
COPY upstream/app/requirements.txt /app/requirements.txt

RUN if [ -f /app/requirements.txt ]; then \
      pip install --no-cache-dir -r /app/requirements.txt; \
    fi

# Copy only the application payload, including in local test builds.
COPY upstream/app/VERSION /app/VERSION
COPY upstream/app/backend /app/backend
COPY upstream/app/frontend /app/frontend
COPY upstream/app/assets /app/assets
COPY upstream/app/defaults /app/defaults
COPY upstream/app/entrypoint.sh /app/entrypoint.sh
COPY assets/docker_entrypoint.sh /usr/local/bin/docker_entrypoint.sh
COPY assets/start.sh /usr/local/bin/start.sh

COPY --from=lndkstage /usr/local/bin/lndk /usr/local/bin/lndk
COPY --from=lndkstage /usr/local/bin/lndk-cli /usr/local/bin/lndk-cli

RUN chmod +x \
    /usr/local/bin/docker_entrypoint.sh \
    /usr/local/bin/start.sh \
    /usr/local/bin/lndk \
    /usr/local/bin/lndk-cli

ENTRYPOINT ["/usr/local/bin/docker_entrypoint.sh"]
