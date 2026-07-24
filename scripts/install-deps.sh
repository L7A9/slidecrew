#!/usr/bin/env bash
set -e

echo "=============================================="
echo "  SlideCrew - System Dependencies Installer"
echo "=============================================="
echo ""
echo "This script requires sudo to install system"
echo "development libraries for Tauri."
echo ""

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
  echo "Installing Linux system libraries..."
  echo ""

  sudo apt-get update -qq

  sudo apt-get install -y \
    libwebkit2gtk-4.1-dev \
    libgtk-3-dev \
    libsoup-3.0-dev \
    libjavascriptcoregtk-4.1-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    libssl-dev \
    build-essential \
    pkg-config \
    libglib2.0-dev \
    libgdk-pixbuf-2.0-dev

  echo ""
  echo "System dependencies installed successfully!"
  echo ""
  echo "Now you can run: npm run tauri dev"
elif [[ "$OSTYPE" == "darwin"* ]]; then
  echo "macOS detected."
  echo "Make sure Xcode Command Line Tools are installed:"
  echo "  xcode-select --install"
  echo ""
  echo "Then run: npm run tauri dev"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
  echo "Windows detected."
  echo "Make sure you have Visual Studio Build Tools and WebView2 installed."
  echo ""
  echo "Then run: npm run tauri dev"
else
  echo "Unknown OS: $OSTYPE"
  echo "Please install Tauri dependencies manually:"
  echo "https://v2.tauri.app/start/prerequisites/"
fi
