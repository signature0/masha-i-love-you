#!/bin/bash
cd /AI/agents/workspaces/_active/padezh-mishima-build
timeout 3600 hermes -z "Read BUILD-BRIEF.md and lane-mishima/*.md. Build your Gate 1 direction as specified. Work only in this directory. When completely done, print exactly: MISHIMA_BUILD_DONE" -m qwen4-uncensored --provider basalt --yolo > build.log 2>&1
echo "EXIT=$?" >> build.log
