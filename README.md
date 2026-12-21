# EagerTAP

A compile-time splitter for IFTTT filter code. Given a filter, it decides which
statements may run at the **service** and which must run at the **TAP**, and
prints the two slices.

The split is computed as a minimum cut on a flow network: each value is priced
by the shape analysis, structural constraints are drawn as uncuttable edges, and
the cheapest legal cut is the answer.

## Requirements

Node 18 or later. [Graphviz](https://graphviz.org/) is optional — without it the
`.dot` files are still written, only the `.svg` rendering is skipped.

## Install

```bash
npm install
```

## Run

```bash
npm run pipeline -- path/to/filter.js
```

Every stage prints its result. The run also writes `<name>.cfg.dot`,
`<name>.pdg.dot` and `<name>.network.dot` beside the input, with SVGs if
Graphviz is installed.

For example, given

```js
var title = GoogleCalendar.anyEventEnds.Title;
if (title.search("#silent") != -1) {
  AndroidDevice.muteDevice.setVibrate("true")
}
```

the final stage prints

```
--- the service slice ---          --- the platform code ---
$t1 = GoogleCalendar               $t6 = receive($t6)
$t2 = $t1.anyEventEnds             if ($t6) {
$t3 = $t2.Title                      AndroidDevice.muteDevice.setVibrate("true")
title$1 = $t3                      }
$t4 = title$1.search("#silent")
$t5 = -1
$t6 = $t4 != $t5
capture($t6)
```

## Layout

```
src/        one file per stage; no stage imports another
catalogs/   src.json, lib.json, act.json — the service, library and action catalogs
tools/      the CLI, the pipeline driver and the Graphviz emitters
Dataset.js    dataset of 330 applets (duplicated applets removed)
```
