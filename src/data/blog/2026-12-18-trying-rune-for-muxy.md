---
author: Saeed Vaziry
pubDatetime: 2026-12-17T22:00:00Z
title: Trying Rune for Muxy's Desktop App
slug: trying-rune-for-muxys-desktop-app
cover:
  art: muxy-rune
  alt: A stopwatch between two windows displaying benchmark charts.
featured: true
draft: false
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

I rebuilt the whole desktop UI on Rune in a separate branch, [`rune`](https://github.com/muxy-app/muxy/tree/rune). The GPUI app is still there and nothing is merged. Rune needs half the code and is lighter on CPU and graphics memory, but typing on macOS is a few milliseconds slower. I haven't decided yet.

## What is Rune?

Rune is a GPU rendered Rust UI framework for macOS, Windows, Linux, iOS, Android and the web. It has its own renderer, text, layout and animations.

The part that got my attention: every Rune app can run headless. An agent can render any screen to a PNG, dump the element tree and drive the app with scripted input, without opening a window.

For a project where AI agents write most of the code, that's a big deal. The agent can actually see what it built.

## Why try it?

Three reasons:

- One consistent design language across the app.
- Less code to maintain. The GPUI app also depends on a local fork of GPUI.
- The same features on macOS, Linux and Windows.

## What changed in the app

The app state is a plain Rust struct. Every user action is a message, a single `update` function changes the state and returns the side effects to run, like saving a file or talking to the server. The view is built from the state.

This made the UI easy to test without a window. Most UI checks during the rewrite were headless screenshots, and VMs were only needed for real windows, keyboard input, IME and accessibility.

## The numbers so far

Same commit, release builds, measured in VMs:

| Metric                           |      GPUI |            Rune |
| -------------------------------- | --------: | --------------: |
| Rust lines (app and UI kit)      |   161,780 |          76,912 |
| Rust lines with the GPUI fork    |   246,138 |          76,912 |
| Packages                         |       476 |             320 |
| Launch to first frame (macOS)    |    165 ms |          112 ms |
| Graphics memory (macOS)          |    ~42 MB |          ~24 MB |
| Key to terminal p95 (macOS)      |   13.7 ms |         17.2 ms |
| Resident memory                  |           | 9 to 13% higher |
| Clean build                      |      85 s |           135 s |
| End-to-end tests passing (macOS) | 98 of 104 |       99 of 104 |

Rune uses less CPU in almost every case I measured. But typing on macOS is a few milliseconds slower, and for a terminal that matters. The delay happens before the key event even reaches the app, so it's something to fix inside Rune.

## What went wrong

At some point I ran the new app and it was looking worse then the old one. Missing details, different spacing, simpler popovers. So I made a rule: the GPUI app is the visual reference. Every screen now comes with a GPUI and Rune screenshot side by side, plus a difference image.

## Side note: how the work ran

One long running Claude session is the orchestrator. It has been running for about three days now and it never writes product code. The workers are Codex.

Codex is great at coding but not good at orchestrating a big scope, so it never gets a whole phase. Claude babysits it instead: one small and clear task, wait, review the commits, tests and screenshots, then write the next brief. Claude only asks me for things that are really mine to decide, like how the app looks. Later I also added Claude Sonnet for the simpler tasks like running the tests and writing reports.

The plan had 16 phases, but each phase turned into tasks, fix tasks and fix of fix tasks, each one running the full test suite. That burned a lot of tokens 😅 Now the full tests run once per phase and a phase has at most three tasks.

## Muxy helped build Muxy

Every worker runs in its own Muxy terminal, opened by the orchestrator with the `muxy` command:

- `muxy session create` starts a worker in a new terminal, as a background tab in the app.
- `muxy session read-screen` lets Claude check on a worker without interrupting it.
- `muxy session send` passes a note to a worker that is still running.
- `muxy session end` closes the terminal when the task is done.

Because the terminals live in the Muxy server, I could open any worker in the app and watch it, and nothing was lost when I closed the window. In the same time, the VMs did all the visual testing, so my Mac stayed free for my own work.

## So, Rune or GPUI?

I don't know yet. Half the code is a big deal. But the typing latency, the memory and a few macOS IME details need to be fixed first, some of them inside Rune itself.

I'll share the decision on [Twitter](https://x.com/saeed_vz) 📻
