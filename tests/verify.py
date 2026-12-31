#!/usr/bin/env python3
"""验收入口：v2 扩展版已包含 v1 全部验收项与旧存档兼容测试，统一转发至 verify_v2.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_v2 import main

if __name__ == "__main__":
    sys.exit(main())
