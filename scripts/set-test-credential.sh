#!/usr/bin/env bash
# Sets the username and password for the test site. The script stores only a SHA-256 hash, in the
# CloudFront KeyValueStore the test web stack creates, and applies without a deploy.
# Run with AWS credentials for the test account, such as an IAM Identity Center profile:
#   AWS_PROFILE=<test-profile> scripts/set-test-credential.sh
# Use the same values for the SITE_USERNAME and SITE_PASSWORD secrets of the GitHub test environment.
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
read -r -s -p 'Password: ' password
echo
if [[ -z "$username" || -z "$password" || "$username" == *:* ]]; then
  echo "Enter a username without a colon, and a password." >&2
  exit 1
fi

# The viewer-request function hashes the base64 token from the Authorization header, so the
# stored value is the SHA-256 of base64("username:password"). Node.js computes it the same way on
# every platform, and the password reaches it on stdin rather than the command line.
hash="$(printf '%s:%s' "$username" "$password" | node -e '
  const { createHash } = require("node:crypto");
  const chunks = [];
  process.stdin.on("data", (chunk) => chunks.push(chunk));
  process.stdin.on("end", () => {
    const token = Buffer.concat(chunks).toString("base64");
    process.stdout.write(createHash("sha256").update(token).digest("hex"));
  });
')"

etag="$(aws cloudfront-keyvaluestore describe-key-value-store --region us-east-1 \
  --kvs-arn "$store_arn" --query ETag --output text)"
aws cloudfront-keyvaluestore put-key --region us-east-1 --kvs-arn "$store_arn" \
  --key "$key" --value "$hash" --if-match "$etag" >/dev/null
echo "Credential updated. CloudFront applies it within a few seconds."
