# Conversion Plan: ERB to React

## Goal

Incrementally convert this Lobsters fork's ERB views to React, one page at a time, while the app keeps working at every step.

## Branch strategy

- `main` stays an untouched reference copy of upstream Lobsters.
- `conversion` holds all the swaps.
- One page per pull request into `conversion`.

## First target

The story list page, `home#index` (`app/views/home/index.html.erb`). Newest, tags, domains, and the other list actions render that same template, so they share this conversion. The site layout and header stay ERB.

## JavaScript tooling

jsbundling-rails with esbuild compiles `app/javascript/react` into `app/assets/builds/react.js`. Importmap still serves `application.js` and `user.js`. React pages that the test suite reads without JavaScript are also server-rendered from `app/assets/builds/react-server.cjs`.

## Agents

Start with a single Cursor agent. Add parallel agents only after the first page has been converted and proves the pattern.

## Status

- JavaScript build step added: jsbundling-rails with esbuild compiles `app/javascript/react` into `app/assets/builds/react.js` and the server renderer into `app/assets/builds/react-server.cjs`. Importmap still serves `application.js` and `user.js`.
- Story list page (`home#index`, including the other actions that render it) renders through React. `format.json` is `app/views/home/index.json.jbuilder` (via `_story_list.json.jbuilder`): current user, paging, above/below, and story domain data. Rails still chooses the stories, the page window, and visibility. React owns presentation. The site layout and header stay ERB. Search, mod, and cabinet still use the ERB `stories/_listdetail` partial.
- [x] Add a JavaScript build step
- [x] Convert the story list page (`home#index`)
