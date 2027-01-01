import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { portfolioPath, portfolioUrl, site } from '../site.mjs'
import { about, aboutSummary, expertise, profile, projectGroups, projects, researchImpact } from '../src/content.ts'
import { topics, groups as topicGroups } from '../src/sphere-topics.ts'
import { settled, inspectSphere, exerciseSphere, checkSphereGestures } from './verify-sphere.mjs'
import { bankScreens, checkBankGallery, checkBankInteraction, checkBankContent } from './verify-bankassist.mjs'

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const sizes = [[360, 800], [390, 844], [768, 1024], [1440, 900]]
const navigation = ['Home', 'About', 'Expertise', 'Projects', 'Research', 'Get in touch']
const expectedProjects = {
  'generative-ai': ['meditalk', 'bankassist-ai', 'smart-menu', 'smart-travel'],
  'machine-learning': ['marine', 'seagrass', 'atmosphere', 'digital-health', 'efficient-model'],
  'ai-assisted-development': ['personal-portfolio'],
}
const withoutDetailPage = new Set(['smart-travel', 'digital-health', 'efficient-model', 'personal-portfolio'])
const expectedHighlights = {
  meditalk: 17, 'bankassist-ai': 30, 'smart-menu': 12, 'smart-travel': 12,
  marine: 12, seagrass: 12, atmosphere: 12, 'digital-health': 12, 'efficient-model': 12,
  'personal-portfolio': 12,
}
const expectedMLTerms = {
  marine: ['Conditional diffusion', 'ControlNet++ fine-tuning', 'Mask-guided layout control', 'Data augmentation', 'Adaptive annealing', 'Obstacle detection'],
  seagrass: ['Sparse point annotations', 'coarse segmentation', 'Pseudo-mask generation', 'Foundation model fine-tuning', 'Domain shift', '2D segmentation', '3D habitat mapping'],
  atmosphere: ['Surface reflectance estimation', 'Knowledge distillation', 'Static quantisation', 'Raspberry Pi 4 CPU inference'],
  'digital-health': ['Binary segmentation', 'Multi-class segmentation', 'Class imbalance', 'Ambiguous wound edges', 'Contour overlays'],
  'efficient-model': ['DeepLabV3', 'Vision–language models', 'SAM-Adapter', 'Semantic segmentation',
    'Open-vocabulary recognition', 'PyTorch to ONNX', 'TensorRT', 'Triton', 'ROS 2', 'Data Distribution Service'],
}
const output = 'review/candidate'
const results = { started: new Date(), node: process.version, path: site.pathname, views: [], errors: [] }
await mkdir(output, { recursive: true })

async function captureSection(page, width, id, name = id) {
  // Full-page clipping uses document coordinates, even after following a fragment.
  const bounds = await page.locator('#' + id).evaluate(section => {
    const { top, height } = section.getBoundingClientRect()
    return { y: top + window.scrollY, height }
  })
  const clip = { ...bounds, x: 0, width }
  await page.screenshot({ path: output + '/' + name + '-' + width + '.png', clip, fullPage: true })
}

async function loadFigures(page) {
  for (const image of await page.locator('.project:visible img[src]:visible').all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(img => img.decode())
  }
}

async function measureContrast(page) {
  const values = await page.evaluate(() => {
    const luminance = colour => {
      const [r, g, b] = colour.match(/[\d.]+/g).slice(0, 3).map(channel => {
        const v = Number(channel) / 255
        return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
      })
      return .2126 * r + .7152 * g + .0722 * b
    }
    const pairs = new Map()
    for (const node of document.querySelectorAll('body *:not(script, style)')) {
      if (!node.getClientRects().length || ![...node.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim())) continue
      let background = 'rgb(255, 255, 255)'
      for (let parent = node; parent; parent = parent.parentElement) {
        const fill = getComputedStyle(parent).backgroundColor
        if (fill !== 'rgba(0, 0, 0, 0)') {
          background = fill
          break
        }
      }
      const foreground = getComputedStyle(node).color
      const a = luminance(foreground)
      const b = luminance(background)
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
      pairs.set(foreground + ' on ' + background, ratio)
    }
    return Object.fromEntries(pairs)
  })
  for (const [pair, ratio] of Object.entries(values)) assert.ok(ratio >= 4.5, pair)
  return values
}

async function verifyFiles(page, url) {
  const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
    .filter(file => file.isFile())
    .map(file => file.parentPath + '/' + file.name)
    .sort()
  const hash = createHash('sha256')
  for (const path of files) {
    const bytes = await readFile(path)
    hash.update(path).update('\0').update(bytes).update('\0')
    const response = await page.request.get(url + path.slice('dist/'.length))
    assert.equal(response.status(), 200, path)
    assert.ok((await response.body()).equals(bytes), 'Unexpected response for ' + path)
    assert.doesNotMatch(path, /resume|\bcv\b|\.pdf$|\.env|\.md$|\.map$|lena-zhang|portrait/i)
  }
  results.files = files
  results.digest = hash.digest('hex')
  results.missing = {}
  for (const missing of ['absent.html', 'images/missing.webp', 'images/lena-zhang.webp']) {
    const code = (await page.request.get(url + missing)).status()
    results.missing[missing] = code
    assert.equal(code, 404)
  }
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]), [portfolioUrl.href])
}

async function verifyStatic(browser, url) {
  const page = await browser.newPage({ javaScriptEnabled: false, hasTouch: true })
  await verifyFiles(page, new URL(site.pathname, url).href)
  assert.equal((await page.goto(url)).status(), 200)
  const title = await page.title()
  assert.match(title, /Dr Miaohua Zhang.*Applied AI Scientist/)
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), portfolioUrl.href)
  const font = page.locator('link[rel=preload][as=font][crossorigin]')
  assert.equal(await font.count(), 1)
  assert.deepEqual(results.files.filter(file => file.endsWith('.woff2')), [
    (await font.getAttribute('href')).replace(site.pathname, 'dist/'),
  ])
  const meta = async key => page.locator('meta[name="' + key + '"], meta[property="' + key + '"]').getAttribute('content')
  assert.equal(await meta('og:title'), title)
  assert.equal(await meta('og:url'), portfolioUrl.href)
  assert.equal(await meta('og:description'), await meta('description'))
  assert.match(await meta('description'), /Dr Miaohua Zhang/)
  assert.equal(await meta('robots'), 'index,follow')
  const shareImage = await meta('og:image')
  assert.equal(shareImage, new URL('images/portfolio-card.png', site).href)
  assert.ok(results.files.includes(shareImage.replace(site.href, 'dist/')))
  assert.equal(await meta('twitter:card'), 'summary_large_image')
  assert.match(await meta('og:image:alt'), /Dr Miaohua Zhang/)
  const card = await readFile('dist/images/portfolio-card.png')
  assert.deepEqual([card.readUInt32BE(16), card.readUInt32BE(20)], [1200, 630])
  const visuals = results.files.filter(file => file.startsWith('dist/images/')).sort()
  const projectImages = projects.filter(p => p.image).flatMap(p => (p.views ?? [p]).map(view => 'images/' + view.image))
  assert.deepEqual(visuals, ['images/portfolio-card.png', ...projectImages, ...bankScreens].map(file => 'dist/' + file).sort())
  assert.doesNotMatch(await page.content(), /Lena Zhang|lena-zhang\.webp|portrait|bioinformatics architecture/i)
  assert.equal(await page.locator('.hero img, .portrait').count(), 0)
  assert.equal(await page.locator('.monogram').innerText(), 'MZ.')
  assert.equal(await page.locator('h1').count(), 1)
  assert.equal(await page.locator('h1').innerText(), 'Dr Miaohua Zhang')
  assert.equal(await page.locator('.degree').innerText(), 'PhD in Artificial Intelligence')
  const roles = await page.locator('.roles li').allTextContents()
  assert.deepEqual(roles, ['Applied AI Scientist', 'Data Scientist', 'AI Engineer', 'Full Stack Developer'])
  const introduction = await page.locator('.intro').innerText()
  assert.equal(introduction, 'I design and deliver end-to-end AI systems, combining backend architecture, scalable data platforms and machine learning models into production-ready applications.')
  assert.equal(await page.locator('nav a[href="#about"]').count(), 1)
  assert.equal(await page.locator('#home + #about h2').innerText(), 'About Me')
  assert.equal(await page.locator('#about + #expertise h2').innerText(), 'How I Apply AI')
  const { headline, strengths } = aboutSummary
  assert.deepEqual(await page.locator('.about-intro p').allTextContents(), [headline, aboutSummary.introduction])
  assert.deepEqual(await page.locator('.about-strengths h3').allTextContents(), strengths.map(item => item.title))
  assert.deepEqual(await page.locator('.about-strengths p').allTextContents(), strengths.map(item => item.text))
  assert.deepEqual(await page.locator('.about-summary strong').allTextContents(), ['over 10 years', '30+ peer-reviewed publications'])
  await checkFullBio(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  assert.equal(await page.locator('#about dl, #about .highlights').count(), 0)
  assert.equal(await page.locator('#expertise + #projects h2').innerText(), 'Featured Projects')
  assert.equal(await page.locator('#projects + #research h2').innerText(), 'Research and Innovations')
  const sections = await page.locator('main > section').evaluateAll(nodes => nodes.map(el => '#' + el.id))
  assert.deepEqual(sections, ['#home', '#about', '#expertise', '#projects', '#research'])
  assert.equal(await page.locator('main > #research:last-child').count(), 1)
  assert.equal(await page.locator('main + footer#contact h2').innerText(), 'Get in touch')
  assert.deepEqual(await page.locator('nav a').evaluateAll(nodes => nodes.map(el => el.hash)), [...sections, '#contact'])
  assert.deepEqual((await page.locator('nav > *').allTextContents()).map(s => s.trim()), navigation)
  assert.equal(await page.locator('#experience, #publications, .cv-slot, a[href="#experience"], a[href="#publications"]').count(), 0)
  assert.doesNotMatch(await page.locator('body').textContent(), /\bCV\b|Selected Publications/i)
  const research = page.locator('#research')
  const metrics = await research.locator('dl > div').evaluateAll(items => items.map(item => [
    item.querySelector('dt').textContent, item.querySelector('dd').textContent,
  ]))
  assert.deepEqual(metrics, [
    ['Citations', String(researchImpact.citations)], ['Peer-reviewed papers', researchImpact.papers],
    ['h-index', String(researchImpact.hIndex)],
  ])
  const paragraphs = await research.locator('p.research-copy').allTextContents()
  assert.equal(await research.locator('.research-subtitle, hgroup').count(), 0)
  assert.equal(await research.locator('#research-title + .research-body .research-intro > p:first-child').textContent(), paragraphs[0])
  assert.equal(paragraphs.length, 3)
  assert.ok(paragraphs[0].includes(profile.degree))
  assert.equal((await research.textContent()).split(profile.degree).length - 1, 1)
  assert.match(paragraphs[1], /^Demonstrated ability to /)
  assert.match(paragraphs[2], /^Proven track record in leading end-to-end model development/)
  assert.deepEqual(paragraphs, researchImpact.paragraphs)
  assert.equal(researchImpact.citations, 501)
  assert.equal(await research.locator('time').getAttribute('datetime'), researchImpact.updated)
  assert.equal(await research.locator('.research-source a').getAttribute('href'), profile.scholar)
  assert.equal(await research.locator('a').count(), 1)
  assert.equal((await research.locator('.research-source a').innerText()).trim(), 'Google Scholar')
  assert.equal(await page.locator('#home a[aria-label="Google Scholar"]').getAttribute('href'), profile.scholar)
  assert.equal(await research.locator('h3').innerText(), 'Machine Learning in Practice')
  assert.doesNotMatch(await research.textContent(), /citations by year|research topics|WVAQ|view selected publications/i)
  assert.equal(await research.locator('.topic-map, .topic-study, .citation-chart, .citation-bars, figure a').count(), 0)
  assert.equal(await research.locator('.ml-orb canvas[aria-hidden=true]').count(), 1)
  assert.equal(await research.locator('.orb-tools:visible, .orb-body:visible').count(), 0)
  assert.equal(new Set(topics.map(t => t.id)).size, 19)
  assert.equal(new Set(topics.map(t => t.name)).size, 19)
  assert.equal(topics.length, 19)
  for (const t of topics) {
    assert.equal(t.related.length, 3)
    assert.equal(new Set(t.related).size, 3)
    assert.ok(t.related.every(id => id !== t.id && topics.some(other => other.id === id)))
    assert.ok(t.detail.trim() && topicGroups[t.group] && t.position.length === 3)
  }
  const names = topics.map(t => t.name)
  assert.deepEqual(await research.locator('.orb-plain dt:visible').allTextContents(), names)
  assert.deepEqual(await research.locator('.orb-plain dd:visible').allTextContents(), topics.map(t => t.detail))
  assert.deepEqual(await research.locator('[data-find]').allTextContents(), names)
  assert.deepEqual(await research.locator('[data-topic]').allTextContents(), names)
  assert.deepEqual(await research.locator('.orb-index h4').allTextContents(), topicGroups.map(g => g.name))
  results.research = { paragraphs, metrics, topics, updated: researchImpact.updated, noScriptDefinitions: names.length }
  const areas = page.locator('#expertise .expertise-area')
  assert.deepEqual(await areas.locator('h3').allTextContents(), [
    'Generative AI & Agentic Systems', 'Applied Machine Learning',
  ])
  assert.equal(await areas.first().locator('.area-intro').textContent(),
    'I build production-grade generative AI applications, including RAG pipelines and multi-agent systems. For me, responsible AI starts with safety and reliability, and success means delivering measurable business impact.')
  assert.equal(await areas.last().locator('.area-intro').textContent(),
    'Building reliable and efficient machine learning solutions for real-world applications, with a focus on data quality, model robustness, rigorous evaluation and deployment efficiency.')
  const expectedTopics = [
    ['Agentic AI', 'LLM Engineering', 'Knowledge & Retrieval', 'NLP & Speech AI', 'AI Safety & Reliability', 'Evaluation & LLMOps'],
    ['Computer Vision & Multimodal AI', 'Robust Modelling & Evaluation', 'ML Engineering & Deployment'],
  ]
  results.expertise = []
  for (const [index, area] of expertise.entries()) {
    const section = areas.nth(index)
    assert.equal(await section.getAttribute('id'), area.id)
    assert.equal(await section.locator('h3').textContent(), area.title)
    assert.equal(await section.locator('.area-intro').textContent(), area.description)
    assert.deepEqual(await section.evaluate(el => [...el.children].map(child => child.tagName)), ['H3', 'P', 'DIV'])
    assert.deepEqual(area.topics.map(t => t.title), expectedTopics[index])
    const topics = await section.locator('.topic-grid > .topic').evaluateAll(items => items.map(item => ({
      title: item.querySelector('h4').textContent,
      description: item.querySelector('p')?.textContent ?? null,
      points: [...item.querySelectorAll('li')].map(li => li.textContent),
    })))
    assert.deepEqual(topics, area.topics.map(({ title, description, points }, i) => ({
      title: String(i + 1).padStart(2, '0') + ' — ' + title, description: description ?? null, points,
    })))
    assert.deepEqual(topics.map(t => t.points.length), index === 0 ? [6, 6, 6, 6, 6, 6] : [7, 8, 8])
    assert.ok(topics.every(t => index === 0 ? t.description === null : t.description?.trim()))
    assert.ok(topics.every(({ points }) => new Set(points).size === points.length && points.every(p => p.trim())))
    results.expertise.push({ title: area.title, description: area.description, topics })
  }
  assert.equal(await page.locator('#expertise > .capabilities:last-child > #applied-ml:last-child').count(), 1)
  assert.equal(await page.locator('#expertise :is(.expertise-tools, .project-examples, .development)').count(), 0)
  assert.deepEqual(results.expertise[0].topics[5].points.slice(0, 2), [
    'Spec-Driven Development', 'LLM Evaluation & Error Analysis',
  ])
  const expertiseText = await page.locator('#expertise').innerText()
  assert.equal(expertiseText.match(/Spec-Driven Development/g)?.length, 1)
  assert.doesNotMatch(expertiseText, /AI-assisted development|I start with a written spec|I guide OpenAI Codex/i)
  assert.doesNotMatch(expertiseText, /tools (?:&|and) technologies|MediTalk|Smart Menu|Marine obstacle|Atmospheric correction/i)
  assert.doesNotMatch(expertiseText, /data engineer|cloud architecture|Claude Code|PandaDoc/i)
  results.profile = { name: profile.name, degree: profile.degree, roles, introduction, aboutParagraphs: about.length, portrait: false }
  assert.equal(await page.locator('.hero .primary').getAttribute('href'), '#projects')
  assert.equal(await page.locator('footer .primary').getAttribute('href'), profile.linkedin)
  assert.equal(await page.locator('img[src]:not([alt]), img[src][alt=""], [download]').count(), 0)
  const headings = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll(nodes => nodes.map(n => n.tagName))
  assert.equal(headings[0], 'H1')
  for (let i = 1; i < headings.length; i++) assert.ok(Number(headings[i][1]) <= Number(headings[i - 1][1]) + 1)
  const text = await page.locator('main').innerText()
  assert.doesNotMatch(text, /lorem ipsum|coming soon|\bTODO\b|\bTBD\b/i)
  const anchors = await page.locator('a').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))
  assert.ok(anchors.every(href => href && href !== '#' && !/\/cv\b|resume|\.pdf\b/i.test(href)))
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id))
  assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs')
  for (const href of anchors) {
    if (href.startsWith('#')) assert.ok(ids.includes(href.slice(1)), 'Missing ' + href)
    else if (href.startsWith(site.pathname)) assert.ok(results.files.includes(href.replace(site.pathname, 'dist/')), href)
    else assert.ok(href.startsWith('https://'), href)
  }
  const external = [...new Set(anchors.filter(href => href.startsWith('https://')))]
  const projectLinks = projects.map(project => project.link).filter(link => link?.startsWith('https://'))
  assert.equal(projectLinks.length, 6)
  const sourceLinks = projects.filter(project => project.sourceLink).map(project => project.sourceLink)
  assert.deepEqual(sourceLinks, ['https://github.com/Miaohua9/BankAssist-AI-Assistant'])
  assert.deepEqual(new Set(external), new Set([profile.linkedin, profile.scholar, profile.github, ...projectLinks, ...sourceLinks]))
  assert.equal(anchors.filter(href => href === profile.scholar).length, 2)
  results.externalDestinations = external
  results.staticHtml = {
    title, description: await meta('description'), canonical: portfolioUrl.href, shareImage,
    robots: await meta('robots'), jsEnabled: false, sections, navigation, headings,
  }
  assert.equal(projects.length, 10, 'Four AI applications, five ML projects and one portfolio')
  assert.equal(await page.locator('.project-copy a.text-link').count(), projectLinks.length + sourceLinks.length)
  assert.equal(await page.locator('article.project').count(), projects.length)
  assert.deepEqual(projectGroups.map(group => group.id), Object.keys(expectedProjects))
  assert.deepEqual(projectGroups.map(group => group.label), ['Generative AI & Agentic AI', 'Machine Learning', 'AI-Assisted Development'])
  assert.equal(await page.locator('.project-tabs').isVisible(), false)
  assert.deepEqual(await page.locator('.project-group-name:visible').allTextContents(), projectGroups.map(group => group.label))
  for (const group of projectGroups) {
    const ids = await page.locator('#' + group.id + ' .project:visible').evaluateAll(rows => rows.map(row => row.id))
    assert.deepEqual(ids, expectedProjects[group.id])
  }
  results.technicalHighlights = {}
  for (const project of projects) {
    const row = page.locator('#' + project.id)
    const heading = [project.title, project.subtitle].filter(Boolean).join(' ')
    assert.equal((await row.locator('h3').innerText()).replace(/\s+/g, ' '), heading)
    const label = await row.locator('.eyebrow').innerText()
    assert.equal(label, [project.category, project.status].filter(Boolean).join(' · '))
    const introduction = await row.locator('.project-copy > p').allTextContents()
    assert.deepEqual(introduction, [project.summary, project.implementation, project.finding].filter(Boolean))
    if (project.slides) await checkBankContent(row, results.files)
    else assert.equal(await row.locator('figcaption').textContent(), project.caption)
    assert.equal(await row.locator('.pilot-result').count(), 0)
    const highlights = row.locator('.technical-highlights')
    assert.equal(await highlights.count(), project.id in expectedHighlights ? 1 : 0)
    if (project.id in expectedHighlights) {
      assert.equal(await highlights.locator('h4').innerText(), 'Technical Highlights')
      assert.equal(await highlights.locator('.tech-stack strong').innerText(), project.technology.stackLabel)
      const stack = await highlights.locator('.tech-stack li').allTextContents()
      const groups = await highlights.locator('.technical-groups > *').evaluateAll(items => items.map(group => ({
        title: group.querySelector('h5').textContent,
        points: [...group.querySelectorAll('li')].map(li => li.textContent),
      })))
      assert.deepEqual(stack, project.technology.stack)
      assert.deepEqual(groups, project.technology.groups.map(({ title, points }) => ({ title, points })))
      assert.equal(groups.length, project.id === 'bankassist-ai' ? 6 : 4)
      const points = groups.flatMap(group => group.points)
      assert.equal(points.length, expectedHighlights[project.id])
      assert.equal(new Set(points).size, points.length)
      assert.ok(points.every(point => point.trim()))
      results.technicalHighlights[project.id] = { stack, groups }
    }
    if (project.id === 'meditalk') {
      assert.equal(heading, 'MediTalk A Multi-Agent Speech-to-Note Assistant for Clinical Documentation')
      assert.deepEqual(introduction, [project.summary, project.implementation])
      assert.match(introduction[0], /spoken case summaries into structured clinical notes for clinician review/)
      assert.match(introduction[1], /homophone disambiguation and dosage normalisation/)
      assert.doesNotMatch(await row.textContent(), /53\.70%|18\.38%|character error rate|offline pilot|25 recordings/i)
      const links = await row.locator('.project-copy a').allTextContents()
      assert.deepEqual(links.map(text => text.trim()), ['View project'])
      assert.equal(project.caption, 'Overview of the Multi-Agent Architecture')
      results.mediTalk = { heading, introduction, ...results.technicalHighlights.meditalk, pilotDisplayed: false }
    } else {
      assert.ok((await row.innerText()).includes(project.finding))
    }
    if (withoutDetailPage.has(project.id)) {
      assert.equal(project.link, undefined)
      assert.equal(project.linkLabel, undefined)
      assert.equal(await row.locator('a:not(.diagram), button:not(.project-views button), [role="link"], [tabindex], .text-link').count(), 0)
      if (project.views) {
        assert.equal(await row.locator('button:visible').count(), 0)
        assert.match(heading, /Spec-Driven Software Development with OpenAI Codex/)
        assert.equal(label, 'Software Engineering · Independent Project')
        assert.equal(await row.locator('a.diagram').getAttribute('href'), site.pathname + 'images/portfolio/desktop.png')
      }
      assert.doesNotMatch(await row.textContent(), /View project|Coming soon/i)
      assert.equal(await row.locator('a.diagram').count(), 1)
    } else {
      const links = await row.locator('a.text-link').evaluateAll(items => items.map(a => a.getAttribute('href')))
      assert.deepEqual(links, project.sourceLink ? [project.link, project.sourceLink] : [project.link])
    }
    if (project.id === 'smart-menu') {
      assert.equal(heading, 'Smart Menu')
      assert.equal(label, 'RAG')
      assert.equal(introduction.length, 3)
      assert.match(introduction[0], /decide what to cook/)
      assert.match(introduction[1], /FAISS-based RAG pipeline.*integrated a knowledge graph.*recipes, ingredients, categories and cooking steps/)
      assert.match(introduction[2], /adaptive query routing.*query intent and complexity.*responses tailored to users’ needs/)
      assert.doesNotMatch(await row.innerText(), /prototype|retrieval quality|in production/i)
      assert.equal(await row.locator('.chart').count(), 0)
      assert.equal(project.link, 'https://github.com/Miaohua9/smart-menu-assistant')
      const asset = site.pathname + 'images/smart-menu-workflow.svg'
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.match(await row.locator('img').getAttribute('alt'), /avocado and lime.*Milvus.*Neo4j.*Angry Guacamole/)
      const graphic = await readFile('dist/images/smart-menu-workflow.svg', 'utf8')
      assert.doesNotMatch(graphic, /<script|<foreignObject|href="(?!#)/i)
      for (const term of ['avocado and lime?', 'Milvus', 'Neo4j', 'LLM + recipe context', 'Angry Guacamole']) {
        assert.ok(graphic.includes(term), term)
      }
      const text = await highlights.innerText()
      for (const term of ['FAISS similarity search', 'Entity and relationship extraction', 'Hybrid vector and graph retrieval', 'Docker Compose', '0.678 to 0.739']) {
        assert.ok(text.includes(term), term)
      }
      results.smartMenu = { heading, label, introduction, asset }
    }
    if (project.id === 'smart-travel') {
      assert.equal(heading, 'Multi-Agent Smart Travel Planner')
      assert.equal(label, 'Agentic AI · Full-Stack Application')
      assert.equal(await row.locator('figure + .project-copy > .project-heading').count(), 1)
      assert.match(introduction[0], /I built.*switching between.*apps/i)
      assert.match(introduction[1], /preferences.*coordinator.*four specialist agents.*attractions.*weather.*hotels.*restaurants/i)
      assert.match(introduction[2], /day-by-day itinerary.*map/i)
      assert.equal(project.caption, 'Multi-agent travel planning architecture')
      const asset = site.pathname + 'images/smart-travel.png'
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.alt, /Vue 3.*FastAPI.*agent.*Google Maps.*Unsplash.*language model/i)
      const { stack, groups } = results.technicalHighlights[project.id]
      assert.deepEqual(stack, ['Python', 'FastAPI', 'Pydantic', 'Vue 3', 'Google Maps', 'Unsplash'])
      assert.deepEqual(groups.map(group => group.points.length), [3, 3, 3, 3])
      const diagram = await readFile('dist/images/smart-travel.png')
      const sha256 = createHash('sha256').update(diagram).digest('hex')
      assert.equal(sha256, 'b82d4358ae09c1fadc3edf501a62c6ffb6737b91bd1d7c1e6e735f6b6116e38b')
      results.smartTravel = { heading, label, introduction, asset, sha256, destination: null, caption: project.caption }
    }
    if (project.group === 'machine-learning') {
      assert.equal(await row.locator('.project-heading + figure + .project-copy').count(), 1)
      const actions = await row.locator('.project-copy a').allTextContents()
      assert.deepEqual(actions.map(action => action.trim()), withoutDetailPage.has(project.id) ? [] : ['View project'])
      const text = await highlights.innerText()
      for (const term of expectedMLTerms[project.id]) assert.ok(text.includes(term), term)
    }
    if (project.id === 'marine') {
      assert.equal(heading, 'Generative AI: Deep Scene Understanding for Robotics Navigation')
      assert.equal(await row.locator('.eyebrow').innerText(), 'Multimodal Learning · CSIRO Project')
      assert.deepEqual(introduction, [project.summary, project.implementation, project.finding])
      assert.equal(project.link, 'https://miaohua9.github.io/Generative-AI-Deep-Scene-Understanding-for-Robotics-Navigation-via-Mask-Conditioned-Generative-AI/')
      assert.equal(await row.locator('.diagram').getAttribute('href'), site.pathname + 'images/navigation.png')
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.caption, /synthetic/i)
    }
    if (project.id === 'seagrass') {
      assert.equal(heading, 'Reef Intelligence Project: Point-Supervised Seagrass Segmentation')
      assert.equal(label, 'Foundation Models · CSIRO Project')
      assert.match(introduction[0], /Great Barrier Reef.*seagrass/i)
      assert.match(introduction[1], /irregular.*fine-tuned the Segment Anything Model.*points/i)
      assert.match(introduction[2], /2D.*3D.*seagrass cover/i)
      assert.doesNotMatch(introduction.join(' '), /\d%|state.of.the.art/i)
      const asset = site.pathname + 'images/point-seagrass.png'
      const destination = 'https://miaohua9.github.io/Point-Supervised-Seagrass-Segmentation/'
      assert.equal(await row.locator('.project-copy a').getAttribute('href'), destination)
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.alt, /SegFormer.*Point labels.*SAM.*seagrass/i)
      results.seagrass = { heading, label, introduction, asset, destination, caption: project.caption }
    }
    if (project.id === 'atmosphere') {
      assert.equal(heading, 'AI for Mission: Efficient Atmospheric Correction for Onboard Processing')
      assert.equal(await row.locator('.eyebrow').innerText(), 'Edge AI · CSIRO Project')
      assert.deepEqual(introduction, [project.summary, project.implementation, project.finding])
      assert.match(introduction[0], /^Satellite images help monitor crops, track climate change and assess damage after natural disasters\./)
      assert.match(introduction[1], /I trained a smaller AI model to learn from a larger one and compressed it further/)
      assert.equal(introduction[2], 'The compressed model reduced in size from 1.7 MB to 233 KB and achieved six times faster processing on a Raspberry Pi 4.')
      results.atmosphericCorrection = { heading, introduction }
      assert.equal(project.link, 'https://miaohua9.github.io/Atmospheric-Correction-with-Knowledge-Distillation/')
      const asset = site.pathname + 'images/atmospheric-correction-workflow.png'
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.alt, /simulated satellite images.*knowledge distillation.*Raspberry Pi 4/i)
      assert.equal(project.caption, 'Atmospheric correction workflow')
    }
    if (project.id === 'digital-health') {
      assert.equal(heading, 'Digital Health: Diabetic Foot Ulcer Segmentation')
      assert.equal(label, 'Medical Imaging · CSIRO Project')
      assert.match(introduction[0], /aged care.*I led the development.*diabetic foot ulcers/i)
      assert.match(introduction[1], /edges.*surrounding skin.*tissue types/i)
      assert.match(introduction[2], /binary mask.*colour-coded map/i)
      assert.doesNotMatch(introduction.join(' '), /\d%|clinically validated|diagnoses|deployed/i)
      const asset = site.pathname + 'images/health.png'
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.alt, /wound photographs.*binary.*multi-class.*boundaries/i)
      assert.match(project.caption, /public dataset/i)
      assert.equal(project.technology.stackLabel, 'Tissue labels')
      assert.deepEqual(project.technology.stack, ['Callus', 'Granulation', 'Fibrin'])
      results.digitalHealth = { heading, label, introduction, asset, destination: null, caption: project.caption }
    }
    if (project.id === 'efficient-model') {
      assert.equal(heading, 'Efficient Model for Navigation')
      assert.equal(label, 'Robotic Vision · CSIRO Project')
      assert.match(introduction[0], /autonomous robots.*outdoor/i)
      assert.match(introduction[1], /DeepLabV3.*vision–language.*SAM-Adapter/i)
      assert.match(introduction[2], /PyTorch-to-ONNX.*team.*NVIDIA Triton Inference Server/i)
      const asset = site.pathname + 'images/efficient-model.png'
      assert.equal(await row.locator('.diagram').getAttribute('href'), asset)
      assert.equal(await row.locator('img').getAttribute('src'), asset)
      assert.equal(await row.locator('img').getAttribute('alt'), project.alt)
      assert.match(project.alt, /ROS 2.*camera.*Triton.*trees.*rocks/i)
      assert.deepEqual(project.technology.stack, ['PyTorch', 'ONNX', 'TensorRT', 'Triton', 'ROS 2'])
      results.efficientModel = { heading, label, introduction, asset, destination: null, caption: project.caption }
    }
    assert.equal(await row.locator('img[alt]:not([alt=""])').count(), project.slides ? project.slides.length * 2 : 1)
    assert.equal(await row.locator('img:visible').count(), 1, project.id + ' should show one figure without scripts')
  }
  const capabilities = await page.locator('.capabilities li a').evaluateAll(links =>
    links.map(link => [link.textContent, link.hash.slice(1)]))
  assert.deepEqual(capabilities, [
    ['Knowledge-Augmented Generation', 'smart-menu'],
    ['Evidence-Based Validation', 'meditalk'],
    ['Spec-Driven Development', 'personal-portfolio'],
    ['diffusion-based data augmentation', 'marine'],
    ['Model compression', 'atmosphere'],
  ])
  for (const [, id] of capabilities) assert.ok(projects.some(project => project.id === id))
  results.capabilityTargets = Object.fromEntries(capabilities)
  await page.evaluate(() => document.fonts.ready)
  await loadFigures(page)
  const smartMenuWorkflow = await page.locator('#smart-menu img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(smartMenuWorkflow, [1200, 936, '1200', '936'])
  const smartTravelWorkflow = await page.locator('#smart-travel img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(smartTravelWorkflow, [3800, 2720, '3800', '2720'])
  const navigationFigure = await page.locator('#marine img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(navigationFigure, [1910, 1002, '1910', '1002'])
  const seagrassWorkflow = await page.locator('#seagrass img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(seagrassWorkflow, [1100, 489, '1100', '489'])
  const atmosphericWorkflow = await page.locator('#atmosphere img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(atmosphericWorkflow, [850, 421, '850', '421'])
  const healthFigure = await page.locator('#digital-health img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(healthFigure, [1642, 698, '1642', '698'])
  const efficientFigure = await page.locator('#efficient-model img').evaluate(img =>
    [img.naturalWidth, img.naturalHeight, img.getAttribute('width'), img.getAttribute('height')])
  assert.deepEqual(efficientFigure, [3579, 2259, '3579', '2259'])
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    await captureSection(page, width, 'projects', 'all-projects')
    if (width === 390) {
      assert.equal(await page.locator('.orb-plain dt:visible').count(), 19)
      await captureSection(page, width, 'research', 'research-static')
    }
  }
  await page.close()
}

async function scanAccessibility(page, view, state) {
  const scan = await page.evaluate(async () => {
    const { violations, incomplete } = await window.axe.run(document)
    return {
      tool: window.axe.version,
      violations: violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) })),
      manual: incomplete.map(item => item.id),
    }
  })
  view.accessibility[state] = scan
  for (const item of scan.violations) {
    if (['critical', 'serious'].includes(item.impact)) results.errors.push({ width: view.width, state, ...item })
  }
}

async function checkKeyboard(page) {
  // The rotation field and each visible topic label are separate keyboard stops.
  const controls = await page.locator('a:visible, .orb-field:visible, summary:visible, button:visible:not([role="tab"][tabindex="-1"])').all()
  for (const control of controls) {
    await page.keyboard.press('Tab')
    const result = await control.evaluate(element => ({
      label: element.getAttribute('aria-label') || element.textContent.trim(),
      focused: element === document.activeElement && element.matches(':focus-visible'),
      outline: getComputedStyle(element).outlineStyle,
    }))
    assert.ok(result.focused && result.outline !== 'none', 'Keyboard focus: ' + result.label)
  }
  return controls.length
}

async function visitAnchor(page, link, view) {
  const hash = await link.getAttribute('href')
  await link.press('Enter')
  await page.waitForURL('**/' + hash)
  const heading = page.locator(hash).locator('h1, h2, h3').first()
  await heading.waitFor({ state: 'visible' })
  const box = await heading.boundingBox()
  const header = await page.locator('header').boundingBox()
  assert.ok(box.y >= header.height - 1 && box.y < view.height, hash + ' heading at ' + box.y)
  view.anchors[hash] = Math.round(box.y)
}

async function checkFullBio(page, view) {
  const toggle = page.locator('#about summary')
  const bio = page.locator('#about .biography')
  const check = async open => {
    assert.equal(await toggle.innerText(), open ? 'Hide full bio' : 'Read full bio')
    assert.equal(await bio.isVisible(), open)
    assert.equal(await page.locator('#about .biography p:visible').count(), open ? 4 : 0)
  }
  await check(false)
  await toggle.press('Enter')
  await check(true)
  assert.deepEqual(await bio.locator('p').allTextContents(), about)
  const fits = await bio.evaluate(el => {
    const box = el.getBoundingClientRect()
    const paragraphs = [...el.children].map(p => p.getBoundingClientRect())
    return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1 &&
      paragraphs.every((p, i) => Math.abs(p.width - box.width) < 1 && (!i || p.top > paragraphs[i - 1].bottom))
  })
  assert.ok(fits, 'Full biography should fit its column in reading order')
  if (view) {
    await scanAccessibility(page, view, 'fullBio')
    await page.evaluate(() => window.scrollTo(0, 0))
    await captureSection(page, view.width, 'about', 'about-open')
  }
  await toggle.press('Space')
  await check(false)
  assert.ok(await toggle.evaluate(el => document.activeElement === el && el.matches(':focus-visible')))
  await toggle.click()
  await check(true)
  await toggle.click()
  await check(false)
}

async function checkAboutLayout(page, width) {
  const layout = await page.locator('#about').evaluate(section => {
    const heading = section.querySelector('h2')
    const intro = section.querySelector('.about-intro').getBoundingClientRect()
    const rows = [...section.querySelectorAll('li')].map(el => el.getBoundingClientRect())
    const toggle = section.querySelector('summary').getBoundingClientRect()
    const paragraphs = [...section.querySelectorAll('.about-summary p')]
    const bounds = section.getBoundingClientRect()
    const title = heading.getBoundingClientRect()
    const boxes = paragraphs.map(p => p.getBoundingClientRect())
    const actions = document.querySelector('.hero-actions').getBoundingClientRect()
    const lineHeight = parseFloat(getComputedStyle(paragraphs[0]).lineHeight)
    return {
      viewportHeight: innerHeight,
      headingTop: title.top + scrollY,
      actionGap: title.top - actions.bottom,
      firstLineBottom: boxes[0].top + scrollY + lineHeight,
      firstParagraphBottom: boxes[0].bottom + scrollY,
      centred: getComputedStyle(heading).textAlign === 'center' && Math.abs(title.left + title.right - innerWidth) < 2,
      stacked: rows[0].top > intro.bottom,
      inOrder: intro.top > title.bottom && boxes[1].top > boxes[0].bottom &&
        (innerWidth <= 700 ? rows[0].top > intro.bottom : rows[0].left > intro.right) &&
        rows.every((row, i) => !i || row.top >= rows[i - 1].bottom) &&
        toggle.top > Math.max(intro.bottom, rows.at(-1).bottom),
      fits: [heading, ...paragraphs, ...section.querySelectorAll('h3, summary')].every(el => {
        const box = el.getBoundingClientRect()
        return el.clientWidth > 0 && el.scrollWidth <= el.clientWidth + 1 &&
          box.left >= bounds.left - 1 && box.right <= bounds.right + 1
      }),
      paragraphWidth: boxes[0].width,
      headingGap: boxes[0].top - title.bottom,
    }
  })
  assert.ok(layout.centred && layout.stacked === (width <= 700) && layout.inOrder && layout.fits, 'About Me at ' + width + 'px ' + JSON.stringify(layout))
  assert.ok(layout.actionGap > 0 && layout.firstLineBottom <= layout.viewportHeight,
    'Keep the action row, About Me and its first line on screen at ' + width + 'px ' + JSON.stringify(layout))
  return layout
}

async function checkExpertiseLayout(page, width) {
  const areas = await page.locator('.expertise-area').evaluateAll(sections => sections.map(section => {
    const rect = el => el.getBoundingClientRect()
    const topics = [...section.querySelectorAll('.topic')]
    const rows = Map.groupBy(topics, topic => Math.round(rect(topic).top))
    const intro = section.querySelector('.area-intro')
    const links = [...section.querySelectorAll('li a')]
    const elements = section.querySelectorAll('h3, h4, li, p')
    const alignedElements = section.id === 'applied-ml' ? 'h4, p, ul' : 'h4, li'
    const columns = topic => [...topic.querySelectorAll(alignedElements)].map(el => Math.round(rect(el).top))
    return {
      id: section.id,
      introLines: Math.round(rect(intro).height / parseFloat(getComputedStyle(intro).lineHeight)),
      rows: [...rows.values()].map(row => row.length),
      aligned: [...rows.values()].every(row => new Set(row.map(t => columns(t).join(','))).size === 1),
      fit: [...elements].every(el => el.clientWidth > 0 && el.scrollWidth <= el.clientWidth + 1
        && el.scrollHeight <= el.clientHeight + 1 && rect(el).left >= rect(section).left && rect(el).right <= rect(section).right),
      start: Math.round(rect(section).top),
      end: Math.round(rect(section).bottom),
      inlineLinks: links.length === (section.id === 'applied-ml' ? 2 : 3) && links.every(link => {
        const item = rect(link.closest('li'))
        const lines = [...link.getClientRects()]
        return getComputedStyle(link).textDecorationLine === 'underline' && lines.length > 0
          && lines.every(line => line.width > 0 && line.height > 0 && line.left >= item.left - 1 && line.right <= item.right + 1)
      }),
    }
  }))
  const expected = width <= 700 ? [[1, 1, 1, 1, 1, 1], [1, 1, 1]]
    : width <= 1024 ? [[2, 2, 2], [1, 1, 1]] : [[3, 3], [3]]
  assert.deepEqual(areas.map(area => area.rows), expected, 'Topic order at ' + width)
  assert.ok(areas[0].end < areas[1].start, 'Expertise sections must stack')
  if (width >= 1025) assert.equal(areas[1].introLines, 2, 'ML introduction at ' + width)
  for (const area of areas) {
    assert.ok(area.fit && area.aligned && area.inlineLinks, width + 'px ' + JSON.stringify(area))
  }
  return areas
}

async function checkResearchLayout(page) {
  const geometry = await page.locator('#research').evaluate(section => {
    const rect = el => el.getBoundingClientRect()
    const map = rect(section.querySelector('figure'))
    const labels = section.querySelectorAll('h2, .research-copy, .research-metrics dt, .research-metrics dd, .research-source, figcaption')
    const paragraphs = [...section.querySelectorAll('p.research-copy')]
    const lines = el => Math.round(rect(el).height / parseFloat(getComputedStyle(el).lineHeight))
    const heading = section.querySelector('h2')
    const boxes = paragraphs.map(rect)
    const stacked = map.top >= boxes[0].bottom
    const index = section.querySelector('.research-metrics > div:last-child dt')
    const stats = rect(section.querySelector('.research-metrics'))
    const scholar = section.querySelector('.research-source a')
    const date = rect(section.querySelector('.research-source span'))
    const centre = box => (box.left + box.right) / 2
    const centred = (box, parent = rect(section)) => Math.abs(centre(box) - centre(parent)) <= 1
    return {
      overflow: [...labels].filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        .map(el => [el.tagName, el.textContent.slice(0, 30), el.scrollWidth, el.clientWidth, el.scrollHeight, el.clientHeight]),
      indexOnOneLine: rect(index).height <= parseFloat(getComputedStyle(index).lineHeight) + 1,
      headingLines: lines(heading),
      headingCentred: centred(rect(heading)) && getComputedStyle(heading).textAlign === 'center' && rect(heading).bottom < map.top,
      columnShare: stacked ? null : boxes[0].width / (boxes[0].width + map.width),
      edgeOffsets: stacked ? null : [boxes[0].top - map.top, boxes.at(-1).bottom - map.bottom],
      paragraphLines: paragraphs.map(lines),
      copyInPlace: paragraphs.every((p, i) =>
        rect(p).top >= rect(i ? paragraphs[i - 1] : heading).bottom &&
        (stacked ? (i === 0 ? rect(p).bottom <= map.top : rect(p).top >= map.bottom) : rect(p).right <= map.left)),
      metricsInPlace: stats.top >= Math.max(map.bottom, boxes.at(-1).bottom) && centred(stats) &&
        [...section.querySelectorAll('.research-metrics > div')].every(cell =>
          ['dt', 'dd'].every(tag => centred(rect(cell.querySelector(tag)), rect(cell)))),
      sourceCentred: rect(scholar).top >= stats.bottom && centred({ left: rect(scholar).left, right: date.right }),
      sourceColour: getComputedStyle(scholar).color,
      stacked,
    }
  })
  const width = page.viewportSize().width
  assert.deepEqual(geometry.overflow, [], 'Research copy, metrics, attribution and heading fit at ' + width)
  assert.equal(geometry.stacked, width <= 700, 'Research columns at ' + width)
  assert.ok(geometry.headingCentred && geometry.sourceCentred, 'Centred research heading and source at ' + width)
  assert.equal(geometry.sourceColour, 'rgb(22, 89, 214)', 'Google Scholar link colour at ' + width)
  if (!geometry.stacked) {
    assert.equal(geometry.headingLines, 1, 'Desktop research heading at ' + width)
    assert.ok(Math.abs(geometry.columnShare - .48) < .001, 'Research column proportions at ' + width)
    assert.ok(geometry.edgeOffsets.every(n => Math.abs(n) < 1), 'Research column alignment at ' + width)
  }
  assert.equal(geometry.paragraphLines.length, 3, 'Three research paragraphs at ' + width)
  assert.ok(geometry.copyInPlace, 'Research copy must clear the heading and sphere at ' + width)
  assert.ok(geometry.paragraphLines.every(n => n > 0) && geometry.metricsInPlace, 'Research layout at ' + width)
  assert.ok(geometry.indexOnOneLine, 'The h-index label must stay on one line')
  const initial = await inspectSphere(page, width + ' layout')
  const labels = await page.locator('.orb-label:visible').evaluateAll(items => items.map(el => el.dataset.topic))
  assert.ok(labels.includes('vision') && labels.includes('multimodal'), 'Both vision topics at ' + width)
  return { ...geometry, initial }
}

async function checkProjectsHeading(page, width) {
  const layout = await page.locator('#projects-title').evaluate(title => {
    const section = title.closest('section').getBoundingClientRect()
    const heading = title.getBoundingClientRect()
    const tabs = title.parentElement.querySelector('.project-tabs').getBoundingClientRect()
    const card = title.closest('section').querySelector('.project-panel:not([hidden]) .project').getBoundingClientRect()
    const text = document.createRange()
    text.selectNodeContents(title)
    const lines = [...text.getClientRects()].filter(line => line.width > 0)
    return {
      centred: lines.length > 0 && lines.every(line => Math.abs(line.left + line.right - section.left - section.right) < 2),
      below: tabs.top >= heading.bottom,
      aboveCard: tabs.bottom <= card.top,
      tabsLeft: tabs.left,
      cardLeft: card.left,
      leftAligned: Math.abs(tabs.left - card.left) < 1 && Math.abs(tabs.left - heading.left) < 1,
      fullWidth: Math.abs(tabs.width - card.width) < 1 && Math.abs(tabs.width - heading.width) < 1,
    }
  })
  assert.ok(layout.centred && layout.below && layout.aboveCard && layout.leftAligned && (width > 700 || layout.fullWidth),
    'Featured Projects at ' + width + 'px ' + JSON.stringify(layout))
  return layout
}

async function checkHighlightLayout(page, width, id) {
  const layout = await page.locator('#' + id).evaluate(project => {
    const bounds = selector => project.querySelector(selector).getBoundingClientRect()
    const card = project.getBoundingClientRect()
    const overview = bounds('.project-overview')
    const figure = bounds('figure')
    const copy = bounds('.project-copy > p')
    const outcome = bounds('.project-copy > p:last-of-type')
    const link = project.querySelector('.project-copy a')?.getBoundingClientRect()
    const copyBottom = link?.bottom ?? outcome.bottom
    const image = [...project.querySelectorAll('.diagram img')].find(img => img.getClientRects().length)
    // HTMLImageElement.width and height round independently. Measure the actual CSS box.
    const rendered = image.getBoundingClientRect()
    const source = image.parentElement.querySelector('source')
    const size = source && matchMedia(source.media).matches ? source : image
    const highlights = bounds('.technical-highlights')
    const rects = [...project.querySelectorAll('.technical-groups > *')].map(group => group.getBoundingClientRect())
    // On narrow screens the gallery controls sit on their own line below the caption.
    const caption = bounds(project.querySelector('.bank-controls') ? '.bank-controls' : 'figcaption')
    const icon = bounds('figcaption > svg, .bank-expand svg')
    const stackRows = [...project.querySelectorAll('.tech-stack li')].map(li => Math.round(li.getBoundingClientRect().top))
    const next = project.nextElementSibling?.getBoundingClientRect()
    const gap = next ? next.top - card.bottom : null
    return {
      gap,
      aligned: Math.abs(figure.top - copy.top) < 1 && Math.abs(figure.bottom - copyBottom) < 6,
      outcomeBelowColumns: outcome.top >= figure.bottom && Math.abs(outcome.left - figure.left) < 1
        && Math.abs(outcome.right - copy.right) < 1 && (!link || link.top >= outcome.bottom),
      imageSize: [rendered.width, rendered.height],
      undistorted: Math.abs(rendered.width * Number(size.getAttribute('height')) / Number(size.getAttribute('width')) - rendered.height) < 1,
      captionAligned: Math.abs(icon.top + icon.height / 2 - (caption.top + caption.height / 2)) < 1,
      stackRows: [...new Set(stackRows)].map(top => stackRows.filter(value => value === top).length),
      columns: new Set(rects.map(rect => Math.round(rect.left))).size,
      fullWidth: Math.abs(highlights.left - overview.left) < 1 && Math.abs(highlights.right - overview.right) < 1,
      inOrder: highlights.top >= overview.bottom && highlights.top > Math.max(copyBottom, figure.bottom)
        && highlights.bottom <= card.bottom && (gap === null || gap >= 24),
      fits: [...project.querySelectorAll('.project-overview, h3, .project-subtitle, .project-copy > p, .technical-highlights, .tech-stack, h5, li')]
        .every(el => el.clientWidth > 0 && el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1),
    }
  })
  assert.ok(layout.captionAligned && layout.undistorted, id + ' figure and caption at ' + width + 'px ' + JSON.stringify(layout))
  if (['marine', 'seagrass', 'digital-health', 'efficient-model'].includes(id) && width > 1100) assert.ok(layout.aligned, id + ' overview at ' + width)
  if (id === 'seagrass') {
    const term = page.locator('#seagrass-title span')
    assert.equal(await term.textContent(), 'Point-Supervised')
    assert.equal(await term.evaluate(el => el.getClientRects().length), 1, 'Keep Point-Supervised together at ' + width)
    assert.deepEqual(layout.stackRows, [3], 'Model tags at ' + width)
  }
  if (['smart-menu', 'smart-travel'].includes(id) && width > 700 && width <= 960) {
    assert.ok(layout.outcomeBelowColumns, id + ' result below both columns at ' + width)
  }
  if (expectedProjects['machine-learning'].includes(id) && width > 700 && width <= 1100) {
    assert.ok(layout.outcomeBelowColumns, id + ' result below both columns at ' + width)
  }
  if (id === 'meditalk' && width <= 500) assert.deepEqual(layout.stackRows, [3, 2], 'Tech stack at ' + width)
  const wide = id === 'bankassist-ai' ? 3 : 4
  const breakpoint = id === 'bankassist-ai' ? 1024 : 1150
  assert.equal(layout.columns, width <= 700 ? 1 : width <= breakpoint ? 2 : wide, id + ' columns at ' + width)
  assert.ok(layout.fullWidth && layout.inOrder && layout.fits, id + ' at ' + width + 'px ' + JSON.stringify(layout))
  return layout
}

async function checkLayoutTransitions(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  results.shortScreens = []
  for (const [width, height] of [[360, 640], [375, 667], [1280, 720], [1440, 720]]) {
    await page.setViewportSize({ width, height })
    await settled(page)
    const about = await checkAboutLayout(page, width)
    results.shortScreens.push({ width, height, about })
    await page.screenshot({ path: output + '/hero-' + width + 'x' + height + '.png' })
  }
  results.layoutWidths = []
  results.research.sphereLayouts = {}
  for (const width of [320, 355, 356, 375, 414, 426, 440, 441, 500, 501, 525, 550, 551, 600, 700, 701, 820, 960, 961, 1024, 1025, 1100, 1101, 1150, 1151, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await settled(page)
    const layout = await page.evaluate(() => {
      const nav = document.querySelector('nav')
      const header = document.querySelector('header')
      const brand = header.querySelector('.monogram').getBoundingClientRect()
      const navBox = nav.getBoundingClientRect()
      return {
        width: document.documentElement.scrollWidth,
        fits: !navBox.width || (navBox.left > brand.right && navBox.right <= innerWidth && navBox.height <= header.offsetHeight),
      }
    })
    assert.equal(layout.width, width, 'Overflow at ' + width)
    assert.ok(layout.fits, 'Navigation at ' + width)
    await checkAboutLayout(page, width)
    await checkExpertiseLayout(page, width)
    results.research.sphereLayouts[width] = (await checkResearchLayout(page)).initial
    await checkProjectsHeading(page, width)
    await checkHighlightLayout(page, width, 'meditalk')
    const banking = await checkHighlightLayout(page, width, 'bankassist-ai')
    if (width === 356) results.bankAssist.narrowFigure = banking.imageSize
    await checkHighlightLayout(page, width, 'smart-menu')
    await checkHighlightLayout(page, width, 'smart-travel')
    if (width === 320 || width === 1151) {
      await loadFigures(page)
      await page.evaluate(() => window.scrollTo(0, 0))
      await captureSection(page, width, 'meditalk')
    }
    await page.getByRole('tab', { name: 'Machine Learning' }).click()
    await checkProjectsHeading(page, width)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'ML overflow at ' + width)
    for (const id of expectedProjects['machine-learning']) await checkHighlightLayout(page, width, id)
    await page.getByRole('tab', { name: 'AI-Assisted Development' }).click()
    await checkProjectsHeading(page, width)
    await checkHighlightLayout(page, width, 'personal-portfolio')
    if (width === 320) {
      await loadFigures(page)
      await captureSection(page, width, 'projects', 'ai-assisted-development')
      await captureSection(page, width, 'research')
    }
    assert.ok(await page.locator('.project-tabs button, .project-views button').evaluateAll(buttons =>
      buttons.every(b => b.scrollWidth <= b.clientWidth + 1 && b.offsetHeight >= 44 && b.getBoundingClientRect().right <= innerWidth)),
    'Portfolio and category controls at ' + width)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'Portfolio overflow at ' + width)
    await page.getByRole('tab', { name: 'Generative AI & Agentic AI' }).click()
    results.layoutWidths.push(width)
  }
  // The last section and the footer fit together on a portrait tablet.
  await page.setViewportSize({ width: 1024, height: 1366 })
  await page.goto('about:blank')
  await page.goto(url + '#research', { waitUntil: 'networkidle' })
  results.tallNavigation = []
  for (const id of ['research', 'contact', 'research']) {
    const link = page.locator('nav a[href="#' + id + '"]')
    if (results.tallNavigation.length) await link.click()
    await page.waitForURL('**/#' + id)
    await page.waitForSelector('nav a[href="#' + id + '"][aria-current="location"]', { timeout: 5000 })
    const state = await page.evaluate(() => ({
      target: location.hash,
      current: document.querySelector('nav a[aria-current]').hash,
      scrollY,
      bothVisible: document.querySelector('#research').getBoundingClientRect().top >= document.querySelector('header').offsetHeight
        && document.querySelector('footer').getBoundingClientRect().bottom <= innerHeight + 1,
    }))
    assert.equal(state.current, state.target)
    assert.ok(state.bothVisible, 'Research and contact must share this viewport')
    results.tallNavigation.push(state)
    await page.screenshot({ path: output + '/navigation-' + id + '-1024.png' })
  }
  assert.equal(new Set(results.tallNavigation.map(item => item.scrollY)).size, 1)
  await page.close()
}

async function inspectFigures(page, view) {
  for (const link of await page.locator('.diagram:visible').all()) {
    await link.press('Enter')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    const original = await link.locator('img').evaluate(image => image.currentSrc || image.src)
    assert.equal(await link.evaluate(anchor => anchor.href), original)
    assert.equal(await dialog.locator('img').evaluate(image => image.src), original)
    await dialog.locator('img').evaluate(image => image.decode())
    if (view.figures.length === 0) {
      await scanAccessibility(page, view, 'figure')
      Object.assign(view.contrast, await measureContrast(page))
      await page.screenshot({ path: output + '/figure-' + view.width + '.png' })
    }
    if (new URL(original).pathname === results.smartMenu.asset) {
      assert.equal(await dialog.locator('#figure-title').innerText(), 'GraphRAG workflow example')
      await scanAccessibility(page, view, 'smartMenuFigure')
      await page.screenshot({ path: output + '/smart-menu-figure-' + view.width + '.png' })
    }
    if (new URL(original).pathname === results.smartTravel.asset) {
      assert.equal(await dialog.locator('#figure-title').innerText(), results.smartTravel.caption)
      await scanAccessibility(page, view, 'smartTravelFigure')
      await page.screenshot({ path: output + '/smart-travel-figure-' + view.width + '.png' })
    }
    if (new URL(original).pathname === results.seagrass.asset) {
      assert.equal(await dialog.locator('#figure-title').innerText(), results.seagrass.caption)
      await scanAccessibility(page, view, 'seagrassFigure')
      await page.screenshot({ path: output + '/seagrass-figure-' + view.width + '.png' })
    }
    if (new URL(original).pathname === results.digitalHealth.asset) {
      assert.equal(await dialog.locator('#figure-title').innerText(), results.digitalHealth.caption)
      await scanAccessibility(page, view, 'digitalHealthFigure')
      await page.screenshot({ path: output + '/digital-health-figure-' + view.width + '.png' })
    }
    if (new URL(original).pathname === results.efficientModel.asset) {
      assert.equal(await dialog.locator('#figure-title').innerText(), results.efficientModel.caption)
      await scanAccessibility(page, view, 'efficientModelFigure')
      await page.screenshot({ path: output + '/efficient-model-figure-' + view.width + '.png' })
    }
    const close = dialog.locator('.close-figure')
    assert.ok(await close.evaluate(el => el === document.activeElement))
    await page.keyboard.press('Tab')
    const panel = dialog.locator('.figure-view')
    assert.ok(await panel.evaluate(el => el === document.activeElement))
    await page.keyboard.press('Tab')
    const zoom = dialog.getByRole('button', { name: 'Zoom in' })
    assert.ok(await zoom.evaluate(el => el === document.activeElement && el.matches(':focus-visible')))
    await zoom.press('Enter')
    assert.ok(await panel.evaluate(el => el.scrollWidth > el.clientWidth), original)
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(() => document.querySelector('.figure-view').scrollLeft > 0)
    await dialog.getByRole('button', { name: 'Fit to screen' }).press('Enter')
    if (view.figures.length === 1) await close.press('Enter')
    else await page.keyboard.press('Escape')
    assert.equal(await dialog.isVisible(), false)
    assert.ok(await link.evaluate(el => el === document.activeElement), 'Focus must return to the figure')
    view.figures.push(new URL(original).pathname)
  }
}

async function assertGroup(page, id) {
  const selected = page.getByRole('tab', { selected: true })
  const panel = page.getByRole('tabpanel')
  await page.locator('#' + id).waitFor({ state: 'visible' })
  assert.equal(await selected.getAttribute('aria-controls'), id)
  assert.equal(await selected.getAttribute('tabindex'), '0')
  assert.deepEqual(await page.getByRole('tab', { selected: false }).evaluateAll(tabs => tabs.map(tab => tab.tabIndex)), [-1, -1])
  assert.equal(await panel.getAttribute('id'), id)
  assert.equal(await panel.getAttribute('aria-labelledby'), await selected.getAttribute('id'))
  const visible = await page.locator('.project:visible').evaluateAll(rows => rows.map(row => row.id))
  assert.deepEqual(visible, expectedProjects[id])
  for (const project of withoutDetailPage) {
    assert.equal(await page.locator('#' + project + ' .project-copy a').count(), 0)
  }
}

async function inspectGroup(page, view, id) {
  await assertGroup(page, id)
  await loadFigures(page)
  await page.locator('#projects').evaluate(el => el.scrollIntoView())
  const { width } = view
  const flow = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect()
    return {
      expertiseToProjects: rect('#projects').top - rect('#expertise').bottom,
      projectsToResearch: rect('#research').top - rect('#projects').bottom,
      researchToContact: rect('#contact').top - rect('#research').bottom,
      headingGap: rect('#projects-title').top - rect('#applied-ml').bottom,
    }
  })
  assert.ok(Math.abs(flow.expertiseToProjects) < 1, 'Projects directly follow expertise')
  assert.ok(Math.abs(flow.projectsToResearch) < 1, 'Research directly follows ' + id)
  assert.ok(Math.abs(flow.researchToContact) < 1, 'Contact directly follows research')
  assert.ok(flow.headingGap > 0 && flow.headingGap < 140, 'One gap between expertise and projects')
  view.sectionFlow[id] = flow
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  const rows = await page.locator('.project:visible').evaluateAll(items => items.map(row => {
    const visual = row.querySelector('figure').getBoundingClientRect()
    const text = row.querySelector('.project-copy > p').getBoundingClientRect()
    return { id: row.id, ratio: visual.width / row.clientWidth, left: visual.right <= text.left, above: visual.bottom <= text.top }
  }))
  for (const row of rows) {
    if (width <= 390) assert.ok(row.above)
    else assert.ok(row.left && row.ratio >= 0.40 && row.ratio <= 0.48)
  }
  view.geometry.rows.push(...rows)
  assert.equal(await page.locator('.technical-highlights:visible').count(), expectedProjects[id].length)
  if (id === 'generative-ai') {
    view.geometry.mediTalk = await checkHighlightLayout(page, width, 'meditalk')
    view.geometry.bankAssist = await checkHighlightLayout(page, width, 'bankassist-ai')
    await captureSection(page, width, 'bankassist-ai')
    view.bankAssist = await checkBankGallery(page, width, captureSection)
    await scanAccessibility(page, view, 'bankAssist')
    view.geometry.smartMenu = await checkHighlightLayout(page, width, 'smart-menu')
    await captureSection(page, width, 'smart-menu')
    view.geometry.smartTravel = await checkHighlightLayout(page, width, 'smart-travel')
    await captureSection(page, width, 'smart-travel')
    await captureSection(page, width, 'meditalk')
    const expand = page.locator('#meditalk figcaption svg')
    await expand.scrollIntoViewIfNeeded()
    const icon = await expand.boundingBox()
    await page.mouse.click(icon.x + icon.width / 2, icon.y + icon.height / 2)
    const dialog = page.getByRole('dialog', { name: 'Overview of the Multi-Agent Architecture' })
    await dialog.waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    view.geometry.mediTalk.expandIcon = true
  }
  if (id === 'machine-learning') {
    for (const project of expectedProjects[id]) {
      view.geometry[project] = await checkHighlightLayout(page, width, project)
      await captureSection(page, width, project)
    }
    await scanAccessibility(page, view, 'machineLearning')
    Object.assign(view.contrast, await measureContrast(page))
  }
  if (id === 'ai-assisted-development') {
    view.geometry.portfolio = await checkHighlightLayout(page, width, 'personal-portfolio')
    await scanAccessibility(page, view, 'development')
    Object.assign(view.contrast, await measureContrast(page))
    await captureSection(page, width, 'personal-portfolio')
    view.portfolioViews = await checkPortfolioGallery(page, width)
    await page.locator('#projects-title').click()
  }
  await captureSection(page, width, 'projects', id)
  const active = page.getByRole('tab', { selected: true })
  await active.focus()
  for (const link of await page.getByRole('tabpanel').locator('a:visible, button:visible, summary:visible').all()) {
    await page.keyboard.press('Tab')
    assert.ok(await link.evaluate(el => el === document.activeElement && el.matches(':focus-visible')))
  }
  await page.keyboard.press('Tab')
  assert.ok(await page.locator('#research .orb-browse').evaluate(el => el.matches(':focus-visible')),
    'The final control in ' + id + ' should lead to the research topic browser on Tab')
  await page.locator('#research .research-source a').press('Tab')
  assert.ok(await page.locator('#contact .primary').evaluate(el => el.matches(':focus-visible')),
    'Google Scholar should lead directly to the contact link on Tab')
  await inspectFigures(page, view)
}

async function checkPortfolioGallery(page, width) {
  const { views } = projects.find(project => project.id === 'personal-portfolio')
  const gallery = page.locator('#personal-portfolio figure')
  const link = gallery.locator('a')
  const buttons = gallery.getByRole('button')
  const labels = await buttons.allTextContents()
  assert.deepEqual(labels, ['Desktop', 'Mobile', 'Research', 'Workflow'])
  const height = (await gallery.boundingBox()).height
  const selected = gallery.getByRole('button', { pressed: true })
  assert.equal(await selected.innerText(), 'Desktop')
  for (const item of [...views.slice(1), views[0]]) {
    await buttons.filter({ hasText: item.label }).press('Enter')
    assert.equal(await selected.innerText(), item.label)
    assert.equal(await gallery.locator('figcaption').innerText(), item.caption)
    assert.equal(await link.getAttribute('href'), site.pathname + 'images/' + item.image)
    const img = link.locator('img')
    await img.evaluate(image => image.decode())
    assert.equal(await img.getAttribute('alt'), item.alt)
    assert.deepEqual(await img.evaluate(i => [i.naturalWidth, i.naturalHeight]), [item.width, item.height])
    const box = await img.boundingBox()
    assert.ok(Math.abs(box.width * item.height / item.width - box.height) < 1, item.label)
    assert.ok(Math.abs((await gallery.boundingBox()).height - height) < 1, 'Stable gallery height at ' + width)
    if (item.label === 'Workflow') {
      await page.locator('#personal-portfolio-title').click()
      await captureSection(page, width, 'personal-portfolio', 'portfolio-workflow')
    }
    await link.press('Enter')
    const dialog = page.getByRole('dialog')
    assert.equal(await dialog.locator('#figure-title').innerText(), item.caption)
    assert.equal(await dialog.locator('img').evaluate(i => i.src), await link.evaluate(a => a.href))
    await page.keyboard.press('Escape')
    assert.ok(await link.evaluate(el => el === document.activeElement))
  }
  return labels
}

async function verifyProjectTabs(page, view) {
  const [ai, ml, development] = await page.getByRole('tab').all()
  const tabs = await page.getByRole('tab').evaluateAll(items => items.map(item => {
    const box = item.getBoundingClientRect()
    return { label: item.textContent, height: box.height, fits: item.scrollWidth <= item.clientWidth && box.right <= innerWidth }
  }))
  assert.deepEqual(tabs.map(tab => tab.label), projectGroups.map(group => group.label))
  assert.ok(tabs.every(tab => tab.height >= 44 && tab.fits))
  await assertGroup(page, 'generative-ai')
  const top = (await ml.boundingBox()).y
  await ml.click()
  assert.ok(Math.abs((await ml.boundingBox()).y - top) < 1, 'Tab switch moved the controls')
  await assertGroup(page, 'machine-learning')
  view.geometry.machineLearningHeading = await checkProjectsHeading(page, view.width)
  assert.equal(view.geometry.machineLearningHeading.tabsLeft, view.geometry.projectsHeading.tabsLeft)
  await page.waitForURL('**/#machine-learning')
  await page.goBack()
  await page.waitForURL('**/#projects')
  await assertGroup(page, 'generative-ai')
  await page.goForward()
  await assertGroup(page, 'machine-learning')
  await ai.click()
  await page.waitForURL('**/#generative-ai')
  await assertGroup(page, 'generative-ai')
  for (const [key, target] of [['ArrowLeft', development], ['ArrowRight', ai], ['ArrowRight', ml], ['End', development], ['Home', ai]]) {
    await page.getByRole('tab', { selected: true }).press(key)
    assert.ok(await target.evaluate(el => el === document.activeElement && el.matches(':focus-visible')), key)
    await assertGroup(page, await target.getAttribute('aria-controls'))
  }
  await inspectGroup(page, view, 'generative-ai')
  await ml.click()
  await inspectGroup(page, view, 'machine-learning')
  await development.click()
  await page.waitForURL('**/#ai-assisted-development')
  await page.goBack()
  await assertGroup(page, 'machine-learning')
  await page.goForward()
  await inspectGroup(page, view, 'ai-assisted-development')
  assert.equal(view.geometry.rows.length, projects.length)
  assert.equal(view.figures.length, projects.length)
  view.projectTabs = { tabs, visibleProjects: expectedProjects, keyboard: true, history: true }
}

function trackRequests(page, width, url) {
  page.setDefaultTimeout(5000)
  page.on('pageerror', error => results.errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') results.errors.push({ width, error: message.text() })
  })
  const pending = new Set()
  page.on('request', request => {
    pending.add(request)
    if (!request.url().startsWith(new URL(site.pathname, url).href)) results.errors.push({ width, unexpectedRequest: request.url() })
  })
  page.on('requestfinished', request => pending.delete(request))
  page.on('response', res => {
    if (!res.ok() && res.status() !== 304) results.errors.push(res.url() + ' ' + res.status())
  })
  page.on('requestfailed', req => {
    pending.delete(req)
    results.errors.push({ width, page: page.url(), url: req.url(), error: req.failure()?.errorText })
  })
  return pending
}

async function verifyView(browser, url, width, height) {
  const view = { width, height, anchors: {}, figures: [], accessibility: {}, sectionFlow: {} }
  results.views.push(view)
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  const pending = trackRequests(page, width, url)
  const capture = (name, fullPage = false) => page.screenshot({ path: output + '/' + name + '-' + width + '.png', fullPage })
  const settled = { waitUntil: 'networkidle' }
  assert.equal((await page.goto(url, settled)).status(), 200)
  view.homeReload = (await page.reload(settled)).status()
  assert.equal(view.homeReload, 200)
  await page.evaluate(() => document.fonts.ready)
  await loadFigures(page)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.addScriptTag({ path: axePath })
  const geometry = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    behaviour: getComputedStyle(document.documentElement).scrollBehavior,
    hero: [...document.querySelectorAll('h1, .degree, .roles li, .intro, .hero .primary')].map(el => el.getBoundingClientRect().bottom),
    roleRows: [...document.querySelectorAll('.roles li')].map(el => Math.round(el.getBoundingClientRect().top)),
    headerHeight: document.querySelector('header').offsetHeight,
    rows: [],
  }))
  view.geometry = geometry
  assert.equal(geometry.width, width, 'Horizontal overflow')
  assert.equal(geometry.behaviour, 'auto')
  assert.equal(geometry.hero.length, 8)
  assert.ok(geometry.hero.every(bottom => bottom > 0 && bottom <= height))
  assert.equal(new Set(geometry.roleRows).size, width < 700 ? 2 : 1)
  geometry.about = await checkAboutLayout(page, width)
  geometry.expertise = await checkExpertiseLayout(page, width)
  geometry.research = await checkResearchLayout(page)
  geometry.projectsHeading = await checkProjectsHeading(page, width)
  await capture('hero')
  await capture('page', true)
  for (const id of ['about', 'expertise', 'research']) await captureSection(page, width, id)
  for (const area of expertise) await captureSection(page, width, area.id)
  for (const [before, after] of [['expertise', 'projects'], ['projects', 'research'], ['research', 'contact']]) {
    const boundary = await page.locator('#' + after).evaluate(el => el.getBoundingClientRect().top + window.scrollY)
    await page.screenshot({
      path: output + '/' + before + '-' + after + '-' + width + '.png', fullPage: true,
      clip: { x: 0, y: Math.round(boundary) - 295, width, height: 620 },
    })
  }
  await scanAccessibility(page, view, 'home')
  view.contrast = await measureContrast(page)
  view.tabStops = await checkKeyboard(page)
  await page.locator('.footer-line a').press('Enter')
  await visitAnchor(page, page.locator('.monogram'), view)
  await visitAnchor(page, page.locator('.skip'), view)
  assert.ok(await page.locator('#main').evaluate(el => el === document.activeElement))
  const menu = page.locator('.menu-toggle')
  const compact = await menu.isVisible()
  if (compact) {
    await menu.press('Enter')
    await capture('menu')
  }
  view.navigation = (await page.locator('nav > :visible').allTextContents()).map(s => s.trim())
  assert.deepEqual(view.navigation, navigation)
  if (compact) {
    await scanAccessibility(page, view, 'menu')
    Object.assign(view.contrast, await measureContrast(page))
    for (const link of await page.locator('nav a').all()) {
      await page.keyboard.press('Tab')
      assert.ok(await link.evaluate(el => el === document.activeElement && el.matches(':focus-visible')))
    }
    await page.keyboard.press('Escape')
    assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    assert.ok(await menu.evaluate(el => el === document.activeElement))
  }
  for (const link of await page.locator('nav a').all()) {
    if (compact) await menu.press('Space')
    await visitAnchor(page, link, view)
    if (compact) assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    if (await link.getAttribute('href') === '#about') await checkFullBio(page, view)
    if (await link.getAttribute('href') === '#projects') {
      await page.waitForSelector('nav a[href="#projects"][aria-current="location"]', { state: 'attached' })
    }
    if (await link.getAttribute('href') === '#research') {
      await page.waitForSelector('nav a[href="#research"][aria-current="location"]', { state: 'attached' })
      await capture('research-arrival')
      const figure = await page.locator('.ml-orb').boundingBox()
      view.researchBottom = Math.round(figure.y + figure.height)
      const source = await page.locator('.research-source').boundingBox()
      view.researchSourceBottom = Math.round(source.y + source.height)
      if (!geometry.research.stacked) {
        assert.ok(view.researchSourceBottom <= height, 'Research statistics and attribution visible on arrival at ' + width)
      }
      await scanAccessibility(page, view, 'research')
      view.topicSelection = await exerciseSphere(page, output, state => scanAccessibility(page, view, state))
    }
  }
  await page.locator('nav a[href="#contact"][aria-current="location"]').waitFor({ state: 'attached' })
  const footer = await page.locator('#contact').boundingBox()
  assert.ok(footer.y >= geometry.headerHeight && footer.y + footer.height <= height + 1, 'Contact fits on arrival')
  assert.equal(await page.locator('.footer-line > span').innerText(), '© 2026 Miaohua Zhang')
  await capture('contact')
  await visitAnchor(page, page.locator('.hero .primary'), view)
  await capture('projects')
  await verifyProjectTabs(page, view)
  for (const link of await page.locator('.capabilities a').all()) {
    await visitAnchor(page, link, view)
    const hash = await link.getAttribute('href')
    await assertGroup(page, projects.find(project => '#' + project.id === hash).group)
    await page.keyboard.press('Tab')
    const firstLink = page.locator(hash).locator('a:visible, button:visible').first()
    assert.ok(await firstLink.evaluate(el => el === document.activeElement), 'Keyboard entry into ' + hash)
    await capture('skill-' + hash.slice(1))
  }
  // Fragment navigation can start a new icon request after the document has reached networkidle.
  for (const request of [...pending]) {
    const response = await request.response()
    if (response) await response.finished()
  }
  await page.waitForLoadState('networkidle')
  view.destinations = {}
  const sections = ['about', 'expertise', ...expertise.map(area => area.id), 'projects', 'research']
    .map(id => ({ id, heading: '#' + id + '-title' }))
  sections.push({ id: 'contact', heading: '#contact h2' })
  for (const item of [...sections, ...projectGroups, ...projects]) {
    // A new document prevents a prior scroll position from masking a broken link.
    await page.goto('about:blank')
    const direct = url + '#' + item.id
    const selector = item.heading ?? (item.group ? '#' + item.id + ' h3' : '#projects-title')
    const checks = {}
    for (const action of ['open', 'reload']) {
      const response = action === 'open' ? await page.goto(direct, settled) : await page.reload(settled)
      assert.equal(response.status(), 200)
      await page.waitForURL(direct)
      await page.evaluate(() => document.fonts.ready)
      await assertGroup(page, item.heading ? 'generative-ai' : item.group ?? item.id)
      await page.waitForFunction(selector => {
        const box = document.querySelector(selector).getBoundingClientRect()
        return box.top >= document.querySelector('header').offsetHeight && box.bottom < innerHeight
      }, selector).catch(async error => {
        const bounds = await page.locator(selector).boundingBox()
        throw new Error(action + ' #' + item.id + ' at ' + width + 'px, heading ' + JSON.stringify(bounds) + ' below header ' + geometry.headerHeight + 'px. ' + error.message)
      })
      checks[action] = { status: response.status(), headingTop: (await page.locator(selector).boundingBox()).y }
    }
    view.destinations[item.id] = checks
  }
  view.direct = view.destinations.meditalk
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('about:blank')
  await page.goto(url, settled)
  await page.evaluate(() => document.fonts.ready)
  await page.locator('.hero .primary').click()
  await page.waitForURL('**/#projects')
  await page.waitForFunction(() => {
    const section = document.querySelector('#projects')
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    return Math.abs(section.getBoundingClientRect().top - padding) <= 1
  })
  view.defaultMotion = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
  assert.equal(view.defaultMotion, 'smooth')
  await page.locator('.capabilities a[href="#marine"]').click()
  await page.waitForURL('**/#marine')
  await assertGroup(page, 'machine-learning')
  await page.waitForFunction(() => {
    const target = document.querySelector('#marine')
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop)
    return Math.abs(target.getBoundingClientRect().top - padding - margin) <= 1
  })
  await page.close()
  console.log(width, height, 'checked')
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  results.browser = 'Chrome ' + browser.version()
  console.log(results.browser)
  const url = await verifyEntryPoints(browser, server.resolvedUrls.local[0])
  await verifyStatic(browser, url)
  assert.deepEqual(await readFile('dist/license.txt'), await readFile('LICENSE'))
  results.bankAssist = await checkBankInteraction(browser, url, trackRequests, axePath)
  await checkLayoutTransitions(browser, url)
  for (const [width, height] of sizes) {
    try {
      await verifyView(browser, url, width, height)
    } catch (error) {
      results.errors.push({ width, message: error.message, stack: error.stack.split('\n').find(s => s.includes('verify.mjs')) })
    }
  }
  results.research.gestures = await checkSphereGestures(browser, url, output, (page, width) => trackRequests(page, width, url))
  assert.deepEqual(results.errors, [])
  results.status = 'passed'
  console.log('Automated checks passed for', results.digest)
} catch (error) {
  results.status = 'failed'
  results.failure = error.message
  throw error
} finally {
  results.finished = new Date()
  await writeFile(output + '/checks.json', JSON.stringify(results, null, 2) + '\n')
  await browser?.close()
  await server.close()
}

async function verifyEntryPoints(browser, base) {
  const named = new URL(portfolioPath, base)
  assert.equal(named.pathname, portfolioUrl.pathname)
  assert.equal(named.pathname, '/ai-portfolio/miaohua-zhang/')
  const html = await readFile('dist/index.html')
  assert.deepEqual(await readFile('dist/' + portfolioPath + 'index.html'), html)
  const page = await browser.newPage({ javaScriptEnabled: false })
  for (const address of [base, named.href]) {
    const target = address + '#personal-portfolio'
    for (const step of ['open', 'reload']) {
      const response = step === 'open' ? await page.goto(target) : await page.reload()
      assert.equal(response.status(), 200)
      assert.equal(page.url(), target)
      assert.ok((await response.body()).equals(html))
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), portfolioUrl.href)
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), portfolioUrl.href)
      assert.equal(await page.locator('#personal-portfolio').count(), 1)
    }
  }
  await page.close()
  results.entryPaths = [new URL(base).pathname, named.pathname]
  return named.href
}
