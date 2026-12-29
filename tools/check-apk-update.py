"""Run before publishing a direct APK update. Requires Android SDK build-tools."""
import argparse
import re
import subprocess
from pathlib import Path


def inspect(folder, apk):
    if not re.fullmatch(r"[A-Za-z0-9_][A-Za-z0-9_.-]*\.apk", apk.name):
        raise ValueError("Use a simple APK filename without spaces")
    def run(name, *args):
        tool = next(folder.resolve() / (name + suffix) for suffix in ("", ".exe", ".bat")
                    if (folder / (name + suffix)).is_file())
        return subprocess.check_output([str(tool), *args, apk.name],
                                       cwd=apk.absolute().parent, encoding="utf-8", errors="replace")

    cert = run("apksigner", "verify", "--print-certs")
    manifest = run("aapt", "dump", "badging")
    fields = dict(re.findall(r"(\w+)='([^']*)'", manifest.splitlines()[0]))
    signatures = sorted(re.findall(r"^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]{64})$", cert, re.M))
    if not signatures:
        raise ValueError("Missing signer certificate")
    return fields["name"], int(fields["versionCode"]), signatures, (
        "CN=Android Debug" in cert or "application-debuggable" in manifest)


def problems(old, new):
    if old[0] != new[0]:
        yield "Package changed: separate install"
    if old[1] >= new[1]:
        yield "Version code must increase"
    if old[2] != new[2]:
        yield "Signer changed: stop and review migration or signing lineage"
    if new[3]:
        yield "Debug APK or debug certificate"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build_tools", type=Path)
    parser.add_argument("previous", type=Path)
    parser.add_argument("candidate", type=Path)
    args = parser.parse_args()
    errors = list(problems(inspect(args.build_tools, args.previous),
                           inspect(args.build_tools, args.candidate)))
    if errors:
        raise SystemExit("\n".join(errors))
    print("Static checks passed. Verify an in-place upgrade and saved records on Android.")
