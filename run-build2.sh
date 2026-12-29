#!/bin/bash
cd /AI/agents/workspaces/_active/padezh-mishima-build
timeout 3600 hermes -z "Read BUILD-BRIEF-2.md and BUILD-BRIEF.md. Build as specified, incrementally. When completely done, print exactly: MISHIMA_BUILD_DONE" -m qwen4-uncensored --provider basalt --yolo > build2.log 2>&1
echo "EXIT=$?" >> build2.log
