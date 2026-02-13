export const ACCESSIBILITY_BEST_PRACTICES = `# Accessibility Best Practices (WCAG 2.1)

## Why Accessibility Matters for SEO

1. **Better User Experience** → Higher engagement → Better rankings
2. **Semantic HTML** → Search engines understand content better
3. **Google considers accessibility** in Page Experience ranking signals
4. **Accessible sites reach more users** → More traffic and conversions
5. **Legal compliance** - ADA, Section 508, WCAG requirements

---

## WCAG Conformance Levels

- **Level A**: Basic accessibility (minimum)
- **Level AA**: Recommended standard for most websites
- **Level AAA**: Enhanced accessibility (ideal but often impractical)

**Target**: WCAG 2.1 Level AA compliance

---

## 1. Semantic HTML

### Proper Heading Hierarchy

\`\`\`html
<!-- Good: Logical hierarchy -->
<h1>Page Title</h1>
  <h2>Section 1</h2>
    <h3>Subsection 1.1</h3>
    <h3>Subsection 1.2</h3>
  <h2>Section 2</h2>
    <h3>Subsection 2.1</h3>

<!-- Bad: Skipping levels -->
<h1>Title</h1>
<h3>Skipped H2</h3>
<h5>Skipped H4</h5>
\`\`\`

**Rules:**
- ✅ One H1 per page (page title)
- ✅ Don't skip heading levels
- ✅ Use headings in logical order (H1 → H2 → H3)
- ❌ Don't use headings for styling (use CSS instead)

### Semantic Elements

\`\`\`html
<!-- Good: Semantic landmarks -->
<header>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h1>Article Title</h1>
    <section>
      <h2>Section Title</h2>
      <p>Content...</p>
    </section>
  </article>
  
  <aside>
    <h2>Related Content</h2>
  </aside>
</main>

<footer>
  <p>&copy; 2026 Company</p>
</footer>

<!-- Bad: Divs everywhere -->
<div class="header">
  <div class="nav">...</div>
</div>
<div class="content">...</div>
<div class="sidebar">...</div>
<div class="footer">...</div>
\`\`\`

**Semantic Elements:**
- \`<header>\` - Page or section header
- \`<nav>\` - Navigation links
- \`<main>\` - Main content (one per page)
- \`<article>\` - Self-contained content
- \`<section>\` - Thematic grouping
- \`<aside>\` - Tangentially related content
- \`<footer>\` - Page or section footer

---

## 2. ARIA (Accessible Rich Internet Applications)

### Landmark Roles

\`\`\`html
<!-- When semantic HTML isn't enough -->
<div role="banner">Header</div>
<div role="navigation">Nav</div>
<div role="main">Main content</div>
<div role="complementary">Sidebar</div>
<div role="contentinfo">Footer</div>
<div role="search">Search form</div>
\`\`\`

**Prefer semantic HTML over ARIA roles when possible:**
\`\`\`html
<!-- Better: Use semantic element -->
<main>Content</main>

<!-- Instead of: -->
<div role="main">Content</div>
\`\`\`

### ARIA Labels

\`\`\`html
<!-- Button with icon only -->
<button aria-label="Close dialog">
  <svg>...</svg>
</button>

<!-- Link with generic text -->
<a href="/pricing" aria-label="View pricing plans">
  Learn more
</a>

<!-- Form input -->
<input 
  type="email" 
  id="email"
  aria-label="Email address"
  aria-required="true"
  aria-describedby="email-hint"
/>
<span id="email-hint">We'll never share your email</span>
\`\`\`

### ARIA Live Regions

\`\`\`html
<!-- Announce dynamic content to screen readers -->
<div aria-live="polite" aria-atomic="true">
  <p>3 new messages</p>
</div>

<!-- Urgent announcements -->
<div aria-live="assertive" role="alert">
  <p>Error: Please fix the form errors below</p>
</div>
\`\`\`

**aria-live values:**
- \`off\` - No announcements (default)
- \`polite\` - Announce when convenient
- \`assertive\` - Announce immediately

---

## 3. Images and Alt Text

### Alt Text Best Practices

\`\`\`html
<!-- Good: Descriptive alt text -->
<img src="golden-retriever.jpg" alt="Golden retriever playing fetch in a park">

<!-- Good: Decorative image -->
<img src="decorative-line.svg" alt="">

<!-- Bad: Missing alt -->
<img src="photo.jpg">

<!-- Bad: Redundant alt -->
<img src="photo.jpg" alt="Image of: Photo of a dog">

<!-- Bad: "Image" or "Photo" prefix -->
<img src="photo.jpg" alt="Image: A dog">
\`\`\`

**Guidelines:**
- ✅ Describe what's in the image (not "image of")
- ✅ Empty alt (\`alt=""\`) for decorative images
- ✅ Keep under 125 characters
- ✅ Context matters (same image, different alt in different contexts)
- ❌ Don't use "image", "photo", "picture" (screen reader says "image")
- ❌ Don't repeat surrounding text

### Complex Images

\`\`\`html
<!-- Charts, diagrams, infographics -->
<figure>
  <img 
    src="chart.jpg" 
    alt="Bar chart showing sales growth"
    aria-describedby="chart-desc"
  />
  <figcaption id="chart-desc">
    Detailed description: Sales increased from $50k in Q1 to $120k in Q4, 
    showing consistent 20% quarterly growth.
  </figcaption>
</figure>
\`\`\`

### Background Images

If background images contain important content, provide text alternative:
\`\`\`html
<div 
  class="hero" 
  style="background-image: url('hero.jpg')"
  role="img"
  aria-label="Team collaborating in modern office space"
>
  <!-- Content -->
</div>
\`\`\`

---

## 4. Form Accessibility

### Labels (Required)

\`\`\`html
<!-- Good: Explicit label -->
<label for="email">Email</label>
<input type="email" id="email" name="email">

<!-- Good: Implicit label -->
<label>
  Email
  <input type="email" name="email">
</label>

<!-- Bad: No label -->
<input type="email" placeholder="Email">
\`\`\`

### Form Validation

\`\`\`html
<form>
  <label for="email">Email *</label>
  <input 
    type="email" 
    id="email"
    required
    aria-required="true"
    aria-invalid="false"
    aria-describedby="email-error"
  />
  <span id="email-error" role="alert" aria-live="polite">
    <!-- Error message appears here -->
  </span>
</form>
\`\`\`

### Fieldsets for Radio/Checkbox Groups

\`\`\`html
<fieldset>
  <legend>Choose your plan</legend>
  
  <input type="radio" id="free" name="plan" value="free">
  <label for="free">Free</label>
  
  <input type="radio" id="pro" name="plan" value="pro">
  <label for="pro">Pro</label>
  
  <input type="radio" id="enterprise" name="plan" value="enterprise">
  <label for="enterprise">Enterprise</label>
</fieldset>
\`\`\`

---

## 5. Color Contrast

### WCAG Requirements

**Level AA (Recommended):**
- Normal text (< 24px): **4.5:1** contrast ratio
- Large text (≥ 24px or 19px bold): **3:1** contrast ratio

**Level AAA (Ideal):**
- Normal text: **7:1** contrast ratio
- Large text: **4.5:1** contrast ratio

### Examples

\`\`\`css
/* Good: Sufficient contrast */
.text-aa {
  color: #595959; /* 7:1 ratio on white */
  background: #ffffff;
}

.text-aa-large {
  color: #767676; /* 4.6:1 ratio on white */
  background: #ffffff;
  font-size: 24px;
}

/* Bad: Insufficient contrast */
.text-poor {
  color: #cccccc; /* 1.6:1 ratio on white - fails */
  background: #ffffff;
}
\`\`\`

### Testing Tools
- **WebAIM Contrast Checker**: https://webaim.org/resources/contrastchecker/
- **Chrome DevTools**: Inspect element → Accessibility pane
- **Stark plugin**: For Figma/Sketch

### Non-Text Contrast

UI components and graphics also need contrast:
- Buttons, form inputs: 3:1 against background
- Icons (functional): 3:1 against background
- Focus indicators: 3:1 against background

---

## 6. Keyboard Navigation

### Requirements

- ✅ All interactive elements keyboard accessible
- ✅ Visible focus indicators
- ✅ Logical tab order
- ✅ Skip to main content link
- ✅ No keyboard traps

### Focus Indicators

\`\`\`css
/* Bad: Removing outline completely */
:focus {
  outline: none; /* Never do this without replacement */
}

/* Good: Custom focus indicator */
:focus {
  outline: 3px solid #0066cc;
  outline-offset: 2px;
}

/* Better: Modern focus-visible */
:focus-visible {
  outline: 3px solid #0066cc;
  outline-offset: 2px;
}
\`\`\`

### Skip to Main Content

\`\`\`html
<body>
  <a href="#main" class="skip-link">Skip to main content</a>
  
  <header>
    <nav>...</nav>
  </header>
  
  <main id="main" tabindex="-1">
    <h1>Page Title</h1>
    <!-- Content -->
  </main>
</body>

<style>
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: #000;
  color: #fff;
  padding: 8px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
</style>
\`\`\`

### Tab Order

\`\`\`html
<!-- Good: Natural tab order -->
<form>
  <input type="text"> <!-- tabindex 1 (implicit) -->
  <input type="email"> <!-- tabindex 2 (implicit) -->
  <button>Submit</button> <!-- tabindex 3 (implicit) -->
</form>

<!-- Bad: Explicit tabindex (avoid unless necessary) -->
<input tabindex="3">
<input tabindex="1">
<input tabindex="2">
\`\`\`

**Tab index guidelines:**
- \`tabindex="0"\` - Natural tab order (keyboard accessible)
- \`tabindex="-1"\` - Not in tab order, but focusable via JS
- \`tabindex="1+"\` - Custom tab order (avoid, breaks natural flow)

---

## 7. Link Text

### Best Practices

\`\`\`html
<!-- Good: Descriptive link text -->
<a href="/pricing">View pricing plans</a>
<a href="/guide.pdf">Download the SEO guide (PDF, 2MB)</a>

<!-- Bad: Generic link text -->
<a href="/pricing">Click here</a>
<a href="/guide.pdf">Read more</a>
<a href="#" onclick="...">Link</a>

<!-- Bad: URL as link text -->
<a href="https://example.com/very-long-url?param=value">
  https://example.com/very-long-url?param=value
</a>
\`\`\`

### Link Purpose

Users should understand where a link goes from the text alone:

**Do:**
- ✅ "Browse our product catalog"
- ✅ "Read our accessibility guide"
- ✅ "Schedule a demo"

**Don't:**
- ❌ "Click here"
- ❌ "Read more"
- ❌ "Learn more" (unless context is clear)

### External Links

\`\`\`html
<a href="https://external.com" target="_blank" rel="noopener">
  Visit External Site
  <span class="sr-only">(opens in new tab)</span>
</a>

<style>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  border: 0;
}
</style>
\`\`\`

---

## 8. Language Attributes

### Page Language

\`\`\`html
<html lang="en">
\`\`\`

### Language Changes Within Page

\`\`\`html
<p>The French word for hello is <span lang="fr">bonjour</span>.</p>

<blockquote lang="es">
  <p>Hola, ¿cómo estás?</p>
</blockquote>
\`\`\`

**Benefits:**
- Screen readers pronounce correctly
- Translation tools work better
- Google understands page language

---

## 9. Tables

### Accessible Data Tables

\`\`\`html
<table>
  <caption>Quarterly Sales Report</caption>
  <thead>
    <tr>
      <th scope="col">Quarter</th>
      <th scope="col">Revenue</th>
      <th scope="col">Growth</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Q1</th>
      <td>$50,000</td>
      <td>10%</td>
    </tr>
    <tr>
      <th scope="row">Q2</th>
      <td>$65,000</td>
      <td>30%</td>
    </tr>
  </tbody>
</table>
\`\`\`

**Best Practices:**
- ✅ Use \`<caption>\` for table title
- ✅ Use \`<th>\` for headers with \`scope\` attribute
- ✅ Keep tables simple (avoid nested tables)
- ❌ Don't use tables for layout

---

## 10. Media (Audio/Video)

### Captions and Transcripts

\`\`\`html
<video controls>
  <source src="video.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en" label="English">
  <track kind="descriptions" src="audio-descriptions.vtt" srclang="en">
  <p>Your browser doesn't support video. <a href="transcript.html">Read transcript</a></p>
</video>
\`\`\`

**Requirements:**
- ✅ Captions for all audio content
- ✅ Transcripts for audio-only content
- ✅ Audio descriptions for videos (WCAG AA)
- ✅ Keyboard controls enabled

---

## Testing Checklist

### Automated Testing
- [ ] WAVE browser extension
- [ ] axe DevTools
- [ ] Lighthouse Accessibility audit
- [ ] Pa11y automated testing

### Manual Testing
- [ ] Keyboard navigation only (unplug mouse)
- [ ] Screen reader testing (NVDA, JAWS, VoiceOver)
- [ ] Zoom to 200% (text should reflow)
- [ ] Color contrast check
- [ ] Disable CSS (semantic HTML check)

### Screen Readers
- **Windows**: NVDA (free), JAWS (paid)
- **macOS**: VoiceOver (built-in)
- **Mobile**: VoiceOver (iOS), TalkBack (Android)

---

## Quick Wins

1. **Add alt text to images** - Especially important for SEO
2. **Fix heading hierarchy** - One H1, logical H2-H6 structure
3. **Add form labels** - Required for screen readers
4. **Increase color contrast** - Especially for text
5. **Add keyboard focus indicators** - Show where focus is
6. **Add skip to main content** - Helps keyboard users
7. **Use semantic HTML** - Better for SEO and accessibility
8. **Test with keyboard only** - Find navigation issues
9. **Add lang attribute** - Helps screen readers
10. **Caption videos** - Benefits everyone, not just deaf users
`;
