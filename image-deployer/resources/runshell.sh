#!/bin/bash

weston-terminal
electron /imagedeployer --ozone-platform=wayland --enable-features=UseOzonePlatform --no-sandbox --user-data-dir=/tmp/electron-data
