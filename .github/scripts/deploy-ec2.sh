
#!/bin/bash
set -Eeuo pipefail

: "${AWS_REGION:?Missing AWS_REGION}"
: "${ECR_BACKEND:?Missing ECR_BACKEND}"
: "${ECR_FRONTEND:?Missing ECR_FRONTEND}"
: "${IMAGE_TAG:?Missing IMAGE_TAG}"

APP_DIR="/opt/nexus"
NETWORK="nexus-network"
BACKEND_VOLUME="nexus-uploads"
DB_VOLUME="nexus-postgres-data"

OLD_BACKEND_IMAGE=""
OLD_FRONTEND_IMAGE=""
DEPLOY_STARTED=false
ROLLING_BACK=false

rollback() {
    echo "Deployment failed. Attempting rollback..."

    set +e
    ROLLING_BACK=true

    if [ -n "$OLD_BACKEND_IMAGE" ] && [ -n "$OLD_FRONTEND_IMAGE" ]; then
        docker rm -f nexus-backend nexus-frontend

        docker run -d \
            --name nexus-backend \
            --network "$NETWORK" \
            --network-alias backend \
            --restart unless-stopped \
            --env-file "$APP_DIR/.env" \
            -v "$BACKEND_VOLUME:/app/uploads" \
            "$OLD_BACKEND_IMAGE"

        docker run -d \
            --name nexus-frontend \
            --network "$NETWORK" \
            --restart unless-stopped \
            -p 80:80 \
            "$OLD_FRONTEND_IMAGE"

        echo "Rollback attempted. Check application health."
    else
        echo "Previous images were not captured. No rollback performed."
    fi
}

on_error() {
    local exit_code=$?
    trap - ERR

    if [ "$DEPLOY_STARTED" = true ] && [ "$ROLLING_BACK" = false ]; then
        rollback
    fi

    exit "$exit_code"
}

trap on_error ERR

echo "Starting NEXUS deployment: $IMAGE_TAG"

# Verify existing infrastructure
test -f "$APP_DIR/.env"
docker network inspect "$NETWORK" >/dev/null
docker volume inspect "$BACKEND_VOLUME" >/dev/null
docker volume inspect "$DB_VOLUME" >/dev/null

docker inspect nexus-db >/dev/null

if [ "$(docker inspect -f '{{.State.Running}}' nexus-db)" != "true" ]; then
    echo "PostgreSQL is not running. Aborting."
    exit 1
fi

# Capture existing application images
OLD_BACKEND_IMAGE=$(docker inspect -f '{{.Image}}' nexus-backend)
OLD_FRONTEND_IMAGE=$(docker inspect -f '{{.Image}}' nexus-frontend)

# Authenticate with ECR
REGISTRY="${ECR_BACKEND%%/*}"

aws ecr get-login-password --region "$AWS_REGION" |
    docker login --username AWS --password-stdin "$REGISTRY"

# Pull both new images before changing containers
docker pull "$ECR_BACKEND:$IMAGE_TAG"
docker pull "$ECR_FRONTEND:$IMAGE_TAG"

DEPLOY_STARTED=true

# Replace backend only
docker rm -f nexus-backend

docker run -d \
    --name nexus-backend \
    --network "$NETWORK" \
    --network-alias backend \
    --restart unless-stopped \
    --env-file "$APP_DIR/.env" \
    -v "$BACKEND_VOLUME:/app/uploads" \
    "$ECR_BACKEND:$IMAGE_TAG"

sleep 10

if [ "$(docker inspect -f '{{.State.Running}}' nexus-backend)" != "true" ]; then
    docker logs --tail 50 nexus-backend || true
    false
fi

# Replace frontend only
docker rm -f nexus-frontend

docker run -d \
    --name nexus-frontend \
    --network "$NETWORK" \
    --restart unless-stopped \
    -p 80:80 \
    "$ECR_FRONTEND:$IMAGE_TAG"

sleep 5

# Frontend health check
curl -fsS --max-time 15 http://127.0.0.1/ >/dev/null

# Database safety check
test "$(docker inspect -f '{{.State.Running}}' nexus-db)" = "true"

echo "NEXUS deployment successful!"
echo "Image tag: $IMAGE_TAG"

docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
