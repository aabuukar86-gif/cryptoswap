# CryptoSwap

A simple, fast token swap interface for Solana, powered by live CoinGecko prices.

**Live demo:** https://cryptoswap-op78.vercel.app

## What it does
- Shows live prices for SOL, USDC, JUP and BONK using the CoinGecko API (refreshed every 60 seconds)
- Calculates swap amounts using the live rate and a 0.3% fee
- Connects to a Phantom wallet on Solana and shows the connected address
- Reads the wallet's SOL balance from the Solana network

## How CoinGecko is used
The app calls the CoinGecko `simple/price` endpoint for solana, usd-coin, jupiter-exchange-solana and bonk. All rates and swap estimates come from this live data, and the timestamp of the last update is shown in the UI.

## How Solana is used
- Phantom wallet connection (`window.phantom.solana`)
- SOL balance via Solana JSON-RPC (`getBalance`)
- Swap tokens are Solana-native (SOL, USDC, JUP, BONK)

## Tech stack
React (Create React App), CoinGecko API, Solana JSON-RPC, Phantom wallet, deployed on Vercel.

## Run locally
npm install
npm start

## Status and roadmap
The swap currently shows a live-price estimate. Next step: execute real swaps through the Jupiter aggregator API.
