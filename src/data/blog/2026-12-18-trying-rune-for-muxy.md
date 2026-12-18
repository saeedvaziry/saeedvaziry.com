---
author: Saeed Vaziry
pubDatetime: 2026-12-18T10:00:00Z
title: Trying Rune for Muxy's Desktop App
slug: trying-rune-for-muxys-desktop-app
featured: true
draft: true
tags:
  - muxy
  - rust
  - gpui
  - rune
  - ai
description: I rebuilt Muxy's desktop app on Rune instead of GPUI, on a separate branch, to see if it's worth switching. Here is how it went and what the numbers say.
---

In my [last post](/posts/rewriting-muxy-in-rust) I wrote that Muxy's Rust desktop app is built with GPUI. Now I am trying [Rune](https://github.com/anomalyco/rune) as a replacement, to see if it's worth switching.

## TL;DR

I rebuilt the whole desktop UI on Rune in a separate branch. The old GPUI app is still there and nothing is merged. I now have a side-by-side report and I haven't decided yet.

## Why try Rune?

Three reasons:

- One consistent design language across the app.
- Less code to maintain.
- The same features on macOS, Linux and Windows.

And honestly, I wanted to know if an AI agent can rewrite a UI layer this big without me writing the code :))

## How it runs

One long running Claude session is the orchestrator. It has been running for days now and it never writes product code. It splits each phase into small tasks, writes a short brief for each one, and opens a worker in a Muxy terminal. Yes, Muxy builds Muxy 😅

The workers are Codex. Codex is great at coding but not good at orchestrating a big scope, so I don't give it a whole phase. Claude babysits it instead:

- Give Codex one small and clear task.
- Wait until it finishes or gets blocked.
- Review the commits, the test results and the screenshots.
- Close the terminal, clean the build folder and write the next brief.

When Codex gets stuck, Claude decides what to do next and only asks me for things that are really mine to decide, like how the app looks. Later I also added Claude Sonnet as a second worker for the simpler tasks like running the tests and writing reports.

A few rules I set from the start:

- Never touch my Mac's mouse or open windows on it, I am working on it in the same time.
- Every visual test runs in a VM. I use SwiftVM with macOS, Linux Wayland, Linux X11 and Windows guests.
- Most UI checks are headless screenshots, so no VM is needed for them.
- Nothing is pushed without asking me.

## What went wrong

At some point I ran the new app and it was looking worse then the old one. Missing details, different spacing, simpler popovers. So I made a rule: the GPUI app is the visual reference. Every screen now comes with a GPUI and Rune screenshot side by side, plus a difference image.

The other problem was tokens. I planned 16 phases, but each phase turned into tasks, fix tasks and fix of fix tasks, each one running the full test suite. I lowered the reasoning level, run the full tests once per phase now, and allowed at most three tasks per phase.

## The numbers so far

About three days of running, 511 commits on the branch. Same commit, release builds, measured in the VMs:

| | GPUI | Rune |
|---|---:|---:|
| Rust lines (app and UI kit) | 161,780 | 76,912 |
| Packages | 476 | 320 |
| Launch to first frame (macOS) | 165 ms | 112 ms |
| Graphics memory (macOS) | ~42 MB | ~24 MB |
| Key to terminal p95 (macOS) | 13.7 ms | 17.2 ms |
| Resident memory | | 9 to 13% higher |
| Clean build | 85 s | 135 s |
| End-to-end tests passing (macOS) | 98 of 104 | 99 of 104 |

Rune uses less CPU in almost every case I measured. But typing on macOS is a few milliseconds slower, and for a terminal that matters.

## So, Rune or GPUI?

I don't know yet. Half the code is a big deal. But the typing latency, the memory and a few macOS IME details need to be fixed first, some of them inside Rune itself.

I'll share the decision on [Twitter](https://x.com/saeed_vz) 📻
