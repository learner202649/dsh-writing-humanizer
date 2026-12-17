#!/usr/bin/env python3
"""Refresh the two vendored MIT skills from pinned upstream commits.

This helper is for maintainers. It is not needed at plugin runtime.
Only the YAML front matter is replaced; the upstream body is kept verbatim.
Run from anywhere:  python scripts/update-upstream-skills.py
"""

from __future__ import annotations

import hashlib
import json
import sys
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
USER_AGENT = "dsh-writing-humanizer-upstream-sync"

UPSTREAMS = [
    {
        "dir": "writing-humanizer-zh",
        "repo": "op7418/Humanizer-zh",
        "commit": "f4518a8eab97b8bfebc66a89d34320a89bef6930",
        "name": "writing-humanizer-zh",
        "description": (
            "编辑中文文章、评论和文档中的空话、重复及模板化表达，让文字更自然，"
            "同时保留事实、确定程度和作者声音。适用于润色已有文本，"
            "不用于判断作者身份或保证通过 AI 检测器。"
        ),
    },
    {
        "dir": "writing-humanizer-en",
        "repo": "blader/humanizer",
        "commit": "a7d8ee075f06e624024beac0d4485b179a5e16ab",
        "name": "writing-humanizer-en",
        "description": (
            "Rewrite English prose so it reads like the writer without changing what it says. "
            "Use when editing or reviewing prose for AI tells such as stock phrases, formulaic "
            "contrasts, forced rhythm, inflated claims, or chatbot residue. "
            "For editing craft only, not for judging authorship or guaranteeing detector results."
        ),
    },
]


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()


def body_without_frontmatter(text: str) -> str:
    if not text.startswith("---\n"):
        return text
    end = text.find("\n---\n", 4)
    if end == -1:
        return text
    return text[end + len("\n---\n") :].lstrip("\n")


def main() -> int:
    for upstream in UPSTREAMS:
        repo = upstream["repo"]
        commit = upstream["commit"]
        base = f"https://raw.githubusercontent.com/{repo}/{commit}"
        skill_dir = ROOT / "skills" / upstream["dir"]
        skill_dir.mkdir(parents=True, exist_ok=True)

        raw_skill = fetch(f"{base}/SKILL.md").decode("utf-8")
        body = body_without_frontmatter(raw_skill)
        frontmatter = "\n".join(
            [
                "---",
                f"name: {json.dumps(upstream['name'], ensure_ascii=False)}",
                f"description: {json.dumps(upstream['description'], ensure_ascii=False)}",
                'license: "MIT"',
                "upstream:",
                f'  repository: "https://github.com/{repo}"',
                f'  commit: "{commit}"',
                '  modification: "Frontmatter replaced for DSH registration; body unchanged."',
                "---",
                "",
                "",
            ]
        )
        output = frontmatter + body
        (skill_dir / "SKILL.md").write_text(output, encoding="utf-8", newline="\n")

        license_text = fetch(f"{base}/LICENSE").decode("utf-8")
        (skill_dir / "LICENSE").write_text(license_text, encoding="utf-8", newline="\n")

        metadata = {
            "repository": f"https://github.com/{repo}",
            "commit": commit,
            "skillSha256": hashlib.sha256(output.encode("utf-8")).hexdigest(),
            "bodySha256": hashlib.sha256(body.encode("utf-8")).hexdigest(),
            "modification": "YAML frontmatter replaced for DSH registration; upstream body kept verbatim.",
        }
        (skill_dir / "UPSTREAM.json").write_text(
            json.dumps(metadata, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
            newline="\n",
        )
        print(f"synced {upstream['dir']} from {repo}@{commit[:12]} ({len(body)} body chars)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
