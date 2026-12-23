"""Deploy one merged main commit to the WayMate EC2 instance through SSM."""

import json
import os
import re
import subprocess
import sys
import time
from urllib.request import urlopen


REPOSITORY = "huiwoo-jo/codyssey-b7-chatbot"
REGION = "ap-southeast-2"


def aws(*args: str) -> dict:
    result = subprocess.run(
        ["aws", *args, "--region", REGION, "--output", "json"],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode:
        raise RuntimeError(result.stderr.strip() or f"AWS CLI exited {result.returncode}")
    return json.loads(result.stdout)


def main() -> None:
    sha = os.environ["GITHUB_SHA"]
    instance_id = os.environ["WAYMATE_INSTANCE_ID"]
    public_url = os.environ["WAYMATE_PUBLIC_URL"].rstrip("/")
    if os.environ.get("GITHUB_REPOSITORY") != REPOSITORY:
        raise RuntimeError("Unexpected GitHub repository")
    if os.environ.get("GITHUB_REF") != "refs/heads/main":
        raise RuntimeError("Deployment is allowed only from main")
    if not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise RuntimeError("Invalid commit SHA")
    if not re.fullmatch(r"i-[0-9a-f]+", instance_id):
        raise RuntimeError("Invalid EC2 instance ID")
    if public_url != "https://codysseywaymate.duckdns.org":
        raise RuntimeError("Unexpected deployment URL")

    # A queued workflow can become stale when another PR reaches main first.
    remote = subprocess.run(
        ["git", "ls-remote", f"https://github.com/{REPOSITORY}.git", "refs/heads/main"],
        capture_output=True,
        text=True,
        check=True,
    )
    if remote.stdout.split()[0] != sha:
        print(f"Skipping superseded main commit {sha[:12]}")
        return

    script_url = (
        f"https://raw.githubusercontent.com/{REPOSITORY}/{sha}/back/deploy/deploy.sh"
    )
    remote_script = f"/tmp/waymate-deploy-{sha}.sh"
    command = (
        "set -eu\n"
        f"curl -fsSL --retry 3 '{script_url}' -o '{remote_script}'\n"
        f"bash '{remote_script}' '{sha}'\n"
    )
    response = aws(
        "ssm",
        "send-command",
        "--cli-input-json",
        json.dumps(
            {
                "InstanceIds": [instance_id],
                "DocumentName": "AWS-RunShellScript",
                "Parameters": {"commands": [command]},
                "Comment": f"Deploy WayMate main {sha[:12]}",
                "TimeoutSeconds": 900,
            }
        ),
    )
    command_id = response["Command"]["CommandId"]
    print(f"SSM command: {command_id}", flush=True)

    deadline = time.monotonic() + 900
    while time.monotonic() < deadline:
        try:
            invocation = aws(
                "ssm",
                "get-command-invocation",
                "--command-id",
                command_id,
                "--instance-id",
                instance_id,
            )
        except RuntimeError as exc:
            if "InvocationDoesNotExist" in str(exc):
                time.sleep(5)
                continue
            raise
        status = invocation["Status"]
        if status == "Success":
            print(invocation.get("StandardOutputContent", "")[-2000:])
            break
        if status not in {"Pending", "InProgress", "Delayed"}:
            print(invocation.get("StandardOutputContent", "")[-3000:], file=sys.stderr)
            print(invocation.get("StandardErrorContent", "")[-3000:], file=sys.stderr)
            raise RuntimeError(f"SSM deployment failed: {status}")
        time.sleep(5)
    else:
        raise RuntimeError("SSM deployment did not finish within 15 minutes")

    with urlopen(f"{public_url}/api/health", timeout=15) as response:
        if response.status != 200 or json.load(response) != {"status": "ok"}:
            raise RuntimeError("Public health check failed")
    with urlopen(f"{public_url}/docs", timeout=15) as response:
        if response.status != 200 or b"SwaggerUIBundle" not in response.read():
            raise RuntimeError("Public Swagger check failed")
    print(f"Deployed {sha[:12]}: {public_url}/docs")


if __name__ == "__main__":
    main()
