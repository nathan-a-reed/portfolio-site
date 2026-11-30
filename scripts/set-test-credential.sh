#!/usr/bin/env bash
# Sets the username for the test site and generates a new random password for it. The script
# stores only a SHA-256 hash, in the CloudFront KeyValueStore the test web stack creates, and the
# change applies without a deploy. Run with AWS credentials for the test account, such as an
# IAM Identity Center profile:
#   AWS_PROFILE=<test-profile> scripts/set-test-credential.sh
# Save the printed password in a password manager, and store the username and password as the
# SITE_USERNAME and SITE_PASSWORD secrets of the GitHub test environment.
set -euo pipefail

stack="PortfolioSite-Test-Web"
key="credential-hash"

store_arn="$(aws cloudformation describe-stacks --region us-east-1 --stack-name "$stack" \
  --query "Stacks[0].Outputs[?OutputKey=='CredentialStoreArn'].OutputValue" --output text)"
if [[ -z "$store_arn" || "$store_arn" == "None" ]]; then
  echo "No CredentialStoreArn output on $stack. Deploy the test stage first." >&2
  exit 1
fi

read -r -p 'Username: ' username
if [[ -z "$username" || "$username" == *:* ]]; then
  echo "Enter a username without a colon." >&2
  exit 1
fi

# The password is 256 random bits, never chosen by hand. CloudFront Functions offer only fast
# hashes, and a fast hash is safe only for a secret too random to guess. The viewer-request
# function hashes the base64 token from the Authorization header, so the stored value is the
# SHA-256 of base64("username:secret"). The username reaches Node.js on stdin.
read -r secret hash < <(printf '%s' "$username" | node -e '
  const { createHash, randomBytes } = require("node:crypto");
  const chunks = [];
  process.stdin.on("data", (chunk) => chunks.push(chunk));
  process.stdin.on("end", () => {
    const secret = randomBytes(32).toString("base64url");
    const token = Buffer.from(`${Buffer.concat(chunks).toString()}:${secret}`).toString("base64");
    process.stdout.write(`${secret} ${createHash("sha256").update(token).digest("hex")}\n`);
  });
')

etag="$(aws cloudfront-keyvaluestore describe-key-value-store --region us-east-1 \
  --kvs-arn "$store_arn" --query ETag --output text)"
aws cloudfront-keyvaluestore put-key --region us-east-1 --kvs-arn "$store_arn" \
  --key "$key" --value "$hash" --if-match "$etag" >/dev/null

echo "Credential updated. CloudFront applies it within a few seconds."
echo "Username: $username"
echo "Password: $secret"
echo "This password is not stored anywhere else and is not shown again."
