# Conversion Plan: ERB to React

## Goal

Incrementally convert this Lobsters fork's ERB views to React, one partial at a time, while the app keeps working at every step.

## Branch strategy

- `main` stays an untouched reference copy of upstream Lobsters.
- `conversion` holds all the swaps.
- One ERB partial per pull request into `conversion`.

## First target

`app/views/stories/_listdetail.html.erb` (about 130 lines), the partial that renders each story row in the story lists.

## JavaScript tooling

The project has no JavaScript build tooling (no package.json, esbuild, webpack, or vite). It uses Rails importmaps (`config/importmap.rb`). React with JSX needs a build step, so adding one (for example jsbundling-rails with esbuild) is the first piece of work before any partial is converted.

## Agents

Start with a single Cursor agent. Add parallel agents only after the first partial has been converted and proves the pattern.

## Status

- Planning only. No conversions started.
- [ ] Add a JavaScript build step
- [ ] Convert `app/views/stories/_listdetail.html.erb`
