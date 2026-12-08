#!/bin/bash
set -euo pipefail
# Only the trusted runtime sees the accepted socket. The guest receives pipes.
cat | /opt/lc100-acm/runtime/runsc \
    --root="$RUNTIME_DIRECTORY" --ignore-cgroups --network=none --directfs=false \
    run --bundle=/opt/lc100-acm/sandbox job | cat
