#!/usr/bin/env bash
set -e

echo "========================================="
echo "  SlideCrew - Setup Script"
echo "========================================="
echo ""

# Check for system dependencies
echo "Checking system dependencies..."

# Check Node.js
if command -v node &> /dev/null; then
  echo "  ✓ Node.js $(node --version)"
else
  echo "  ✗ Node.js not found. Install from https://nodejs.org"
  exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
  echo "  ✓ npm $(npm --version)"
else
  echo "  ✗ npm not found"
  exit 1
fi

# Check Rust
if command -v rustc &> /dev/null; then
  echo "  ✓ Rust $(rustc --version)"
else
  echo "  Installing Rust..."
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  source "$HOME/.cargo/env"
  echo "  ✓ Rust $(rustc --version)"
fi

# Install Tauri system dependencies (Linux)
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
  echo ""
  echo "Installing Linux system dependencies..."
  echo "You may be prompted for sudo password."
  sudo apt-get update -qq
  sudo apt-get install -y \
    libwebkit2gtk-4.1-dev \
    build-essential \
    curl \
    wget \
    file \
    libxdo-dev \
    libssl-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    libgtk-3-dev \
    libgdk-pixbuf-2.0-dev \
    libglib2.0-dev \
    libjavascriptcoregtk-4.1-dev \
    libsoup-3.0-dev
fi

# Install npm dependencies
echo ""
echo "Installing npm dependencies..."
npm install

# Build frontend
echo ""
echo "Building frontend..."
npm run build

# Install Tauri CLI
echo ""
echo "Installing Tauri CLI..."
cargo install tauri-cli --version "^2.0"

echo ""
echo "========================================="
echo "  Setup complete!"
echo "========================================="
echo ""
echo "To start development:"
echo "  npm run tauri dev"
echo ""
echo "To build for production:"
echo "  npm run tauri build"
echo ""
echo "To run just the frontend (without Tauri):"
echo "  npm run dev"
echo ""
