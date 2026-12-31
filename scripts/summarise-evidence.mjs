import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Keep only measurements. Raw logs, page text, selectors and paths stay local.
const run = JSON.parse(readFileSync('review/candidate/checks.json', 'utf8'))
assert.equal(run.status, 'passed', 'A complete passing verification run is required')
assert.deepEqual(run.errors, [])
assert.match(run.digest, /^[a-f0-9]{64}$/)
const scans = run.views.flatMap(view => Object.values(view.accessibility))
const widths = new Set([...run.layoutWidths, ...run.views.map(view => view.width)])
const summary = {
  completedUtc: run.finished,
  node: run.node,
  browser: run.browser,
  buildSha256: run.digest,
  entryPaths: run.entryPaths,
  filesChecked: run.files.length,
  missingPathsReturning404: Object.values(run.missing).filter(code => code === 404).length,
  browserErrors: run.errors.length,
  layoutWidths: [...widths].sort((a, b) => a - b),
  shortViewports: run.shortScreens.map(({ width, height }) => [width, height]),
  externalDestinations: run.externalDestinations.length,
  skillLinks: Object.keys(run.capabilityTargets).length,
  researchMetrics: Object.fromEntries(run.research.metrics),
  topicDefinitionsWithoutScripts: run.research.noScriptDefinitions,
  axe: {
    version: scans[0].tool,
    pageScans: scans.length,
    violations: scans.reduce((n, scan) => n + scan.violations.length, 0),
    scansRequiringContrastReview: scans.filter(scan => scan.manual.includes('color-contrast')).length,
    separateBankAssistSeriousOrCritical: run.bankAssist.cardIssues.length,
  },
  views: run.views.map(view => {
    const { width, height, geometry, projectTabs, destinations, bankAssist } = view
    return {
      width, height,
      projectsPerTab: Object.values(projectTabs.visibleProjects).map(ids => ids.length),
      portfolioViews: view.portfolioViews,
      keyboardSwitching: projectTabs.keyboard,
      historyNavigation: projectTabs.history,
      headerHeight: geometry.headerHeight,
      marineOpenTop: destinations.marine.open.headingTop,
      marineReloadTop: destinations.marine.reload.headingTop,
      researchReloadTop: destinations.research.reload.headingTop,
      destinationsOpenedAndReloaded: Object.values(destinations)
        .filter(item => item.open.status === 200 && item.reload.status === 200).length,
      bankAssistScreens: bankAssist.sources.length,
      bankAssistGroups: bankAssist.visibleGroups,
      bankAssistPoints: bankAssist.visiblePoints,
      bankAssistIcons: bankAssist.matchingIcons,
      topicsInspected: view.topicSelection.inspected.length,
      minimumMeasuredContrast: Math.min(...Object.values(view.contrast)),
      pageScans: Object.keys(view.accessibility).length,
    }
  }),
}

console.log(JSON.stringify(summary, null, 2))
