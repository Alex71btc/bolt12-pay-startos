FROM alex71btc/lndk:bolt12-pay-0.4.3-multiarch@sha256:d6d032f646ed3296017b1456dba121017fbff61168c64e4ced2d894c1ed463aa AS lndkstage

FROM python:3.11-slim

USER root

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update -o Acquire::Retries=2 -o APT::Update::Error-Mode=any && \
    DEBIAN_FRONTEND=noninteractive apt-get upgrade -y && \
    apt-get install -y --no-install-recommends \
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
    libunbound8 \
    dns-root-data \
    && rm -rf /var/lib/apt/lists/*


# Require the audited minimum glibc security revision or newer.
RUN dpkg --compare-versions "$(dpkg-query -W -f='${Version}' libc6)" ge '2.41-12+deb13u6'

# The upstream app lives in the app/ subdir of the lndk-pay monorepo (pinned
# as the ./upstream submodule). Copy requirements first so pip install stays cached.
COPY upstream/app/requirements.txt /app/requirements.txt

RUN if [ -f /app/requirements.txt ]; then \
      pip install --no-cache-dir -r /app/requirements.txt; \
    fi

# Copy only the application payload, including in local test builds.
COPY upstream/app/VERSION /app/VERSION
COPY upstream/app/backend /app/backend
# Fail the package build if native BIP353 validation cannot initialize.
RUN BOLT12_PAY_DNSSEC_TRANSPORT=dot \
    BOLT12_PAY_DNSSEC_DOT_ADDRESS=1.1.1.1 \
    BOLT12_PAY_DNSSEC_DOT_HOSTNAME=cloudflare-dns.com \
    python -c "from backend.bip353_dnssec import _resolver_for_deployment, ROOT_ANCHOR; _resolver_for_deployment(ROOT_ANCHOR).close()"
COPY upstream/app/frontend /app/frontend
COPY upstream/app/assets /app/assets
COPY upstream/app/defaults /app/defaults
COPY upstream/app/entrypoint.sh /app/entrypoint.sh
COPY assets/docker_entrypoint.sh /usr/local/bin/docker_entrypoint.sh
COPY assets/start.sh /usr/local/bin/start.sh
COPY assets/startos_config.py /app/startos_config.py

COPY --from=lndkstage /usr/local/bin/lndk /usr/local/bin/lndk
COPY --from=lndkstage /usr/local/bin/lndk-cli /usr/local/bin/lndk-cli

RUN chmod +x \
    /usr/local/bin/docker_entrypoint.sh \
    /usr/local/bin/start.sh \
    /usr/local/bin/lndk \
    /usr/local/bin/lndk-cli

# Build-only Python packaging tools are not needed at runtime.
# Remove setuptools and its vulnerable vendored dependencies.
RUN python -m pip uninstall -y setuptools wheel \
    && python -m pip check \
    && python -c "import importlib.util; assert all(importlib.util.find_spec(m) is None for m in ('setuptools', 'wheel', 'pkg_resources'))"

ENTRYPOINT ["/usr/local/bin/docker_entrypoint.sh"]
