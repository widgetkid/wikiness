/**
 * DisassociatedActs.js
 * Reviews and replaces the deprecated associated_acts parameter of Infobox musical artist.
 * The whole tool is in this file. It runs at Special:BlankPage/DisassociatedActs and
 * adds a link to it in the Tools menu. Edits are confirmed first, saved under your account,
 * and leave your watchlist setting unchanged.
 */
(function () {
  'use strict';
  const PAGE = 'Special:BlankPage/DisassociatedActs';

  // Colors and layout, limited to #da-app.
  const STYLES = `
#da-app {
    font: 15px system-ui;
    background: #f2f5f9;
    color: #192b42;
    margin: 0
  }
#da-app header {
    background: #19385d;
    color: white;
    padding: 24px
  }
#da-app main {
    max-width: 1000px;
    margin: auto;
    padding: 16px
  }
#da-app section {
    background: white;
    border: 1px solid #d5dfeb;
    border-radius: 10px;
    margin: 16px 0;
    padding: 18px
  }
#da-app input, #da-app textarea, #da-app select, #da-app button {
    font: inherit;
    padding: 9px;
    border-radius: 6px
  }
#da-app input, #da-app textarea, #da-app select {
    border: 1px solid #aab9c9
  }
#da-app textarea {
    width: 100%;
    box-sizing: border-box;
    min-height: 140px
  }
#da-app button {
    background: #155ca8;
    color: white;
    border: 0;
    cursor: pointer
  }
#da-app button:focus-visible, #da-app select:focus-visible {
    outline: 3px solid orange
  }
#da-app .act-heading {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    align-items: baseline;
    font-size: 17px;
    font-weight: 600
  }
#da-app .act-heading .muted {
    font-size: 14px;
    font-weight: 400
  }
#da-app .entry {
    border-top: 1px solid #dae1ea;
    padding: 14px 0
  }
#da-app .row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center
  }
#da-app .muted {
    color: #54657a
  }
#da-app .raw-value {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    background: #f1f5fa;
    padding: 10px;
    border-radius: 5px
  }
#da-app .context mark {
    background: #ffe18a;
    color: #172334;
    font-weight: 750;
    border-radius: 2px;
    padding: 0 2px
  }
#da-app .context {
    background: #f1f5fa;
    padding: 10px;
    margin: 8px 0;
    overflow-wrap: anywhere
  }
#da-app a {
    color: #155ca8
  }
#da-app #da-status {
    padding: 8px
  }
#da-app label {
    font-weight: 600
  }
#da-app {
    background: #101722;
    color: #e8eef8
  }
#da-app header {
    background: #0b213d;
    color: #f3f7ff
  }
#da-app section {
    background: #192638;
    border-color: #33465f
  }
#da-app input, #da-app textarea, #da-app select {
    background: #101d2e;
    color: #edf3fa;
    border-color: #52647c
  }
#da-app button {
    background: #347bca;
    color: white
  }
#da-app .muted {
    color: #adbed1
  }
#da-app .context, #da-app .raw-value {
    background: #25354a;
    color: #edf3fa
  }
#da-app .context mark {
    background: #f4ce69;
    color: #142033
  }
#da-app a {
    color: #83baff
  }
#da-app.light {
    background: #f2f5f9;
    color: #192b42
  }
#da-app.light header {
    background: #19385d;
    color: white
  }
#da-app.light section {
    background: white;
    border-color: #d5dfeb
  }
#da-app.light input, #da-app.light textarea, #da-app.light select {
    background: white;
    color: #192b42;
    border-color: #aab9c9
  }
#da-app.light button {
    background: #155ca8;
    color: white
  }
#da-app.light .muted {
    color: #54657a
  }
#da-app.light .context, #da-app.light .raw-value {
    background: #f1f5fa;
    color: #192b42
  }
#da-app.light a {
    color: #155ca8
  }
#da-app #da-theme {
    margin-left: auto;
    background: #385879;
    border: 1px solid #7790ad
  }
#da-app.light #da-theme {
    background: #e6eff9;
    color: #163958
  }
#da-app button:focus-visible, #da-app a:focus-visible, #da-app input:focus-visible {
    outline: 3px solid #f4ce69
  }
#da-app .entry {
    border: 1px solid #47607f;
    border-radius: 10px;
    background: #1f2f45;
    padding: 16px;
    margin: 14px 0
  }
#da-app.light .entry {
    background: #fbfcfe;
    border-color: #c3d0e0
  }
#da-app #da-removed:not(:empty) {
    background: #25354a;
    border-radius: 6px;
    padding: 10px
  }
#da-app.light #da-removed:not(:empty) {
    background: #f1f5fa
  }
#da-app button:disabled {opacity:.6;cursor:default}
#da-app #da-next {margin-left:auto}
#da-app #da-params {overflow-wrap:anywhere}
#da-app .act-heading a.red {color:#fd7865}
#da-app.light .act-heading a.red {color:#bf3c2c}
#da-app .compare {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}@media (max-width:600px){
#da-app .compare {grid-template-columns:minmax(0,1fr)}}
#da-app .bar {display:flex;gap:8px;align-items:center;min-height:44px;margin-bottom:6px}
#da-app .bar label {margin-right:auto}
#da-app #da-action {grid-column:1/-1}
#da-app .compare textarea {min-height:220px}
#da-app #da-notices {grid-column:1/-1;white-space:pre-line}
#da-app { border-radius: 10px; overflow: hidden; text-align: left }
#da-app h1, #da-app h2 { border: 0; margin: 0; padding: 0; font-family: inherit; font-weight: 700; color: inherit }
#da-app [hidden] { display: none }
`;

  // The tool's page layout.
  const MARKUP = `
<div id="da-app">
<header>
  <h1>Associated acts review</h1>
  <div class="row"><span>Wikipedia musical artist infobox cleanup · V1 · read-only</span><button id="da-theme" type="button" aria-pressed="true">☀ Light mode</button></div>
</header>
<main>
  <section>
    <div class="row"><label for="da-title">Article</label><input id="da-title" autocomplete="off" placeholder="Wikipedia article title"><button id="da-load">Load from Wikipedia</button><a id="da-link" target="_blank" rel="noopener"></a><a id="da-edit" target="_blank" rel="noopener"></a><button id="da-next" type="button" disabled>Next: finding…</button></div>
    <p class="muted">Loads public Wikipedia wikitext. No account or editing permissions required.</p>
    <div id="da-status" aria-live="polite"></div>
  </section>
  <section id="da-results" hidden>
    <div class="row">
      <span id="da-subject"></span><h2 id="da-heading"></h2><button id="da-remove" type="button" title="Remove associated_acts from the article" aria-label="Remove the associated_acts parameter">☠️</button>
    </div>
    <div id="da-removed" role="status"></div>
    <p id="da-params" class="muted"></p>
    <div id="da-entries"></div>
    <div class="entry compare">
      <div>
        <div class="bar"><label for="da-current">Current state</label></div><textarea id="da-current" readonly></textarea></div>
      <div>
        <div class="bar"><label for="da-future">Future state</label><button id="da-copy" type="button">Copy</button><button id="da-update" type="button">Update</button></div><textarea id="da-future" spellcheck="false"></textarea>
      </div>
      <div id="da-notices" role="status"></div>
      <div id="da-action" role="status"></div>
    </div>
  </section>
  <section><b>V1 limitations:</b> This prototype handles common infobox and list syntax but not all nested wikitext. Verify extracted entries before using decisions. It does not edit Wikipedia or generate replacement wikitext. Rules and AI are reserved for later versions.</section>
</main>
</div>
`;

  // Draws the tool on the blank page and starts it.
  function start() {
    document.title = 'DisassociatedActs';
    document.getElementById('firstHeading').textContent = 'DisassociatedActs';
    mw.util.addCSS(STYLES);
    document.getElementById('mw-content-text').innerHTML = MARKUP;

    // byId(id) looks up an element of this tool; state holds the article currently being reviewed.
    const byId = x => document.getElementById('da-' + x);
    let state = null;
    // Light/dark mode toggle.
    byId('theme').addEventListener('click', () => {
      const light = byId('app').classList.toggle('light');
      byId('theme').textContent = light ? '☾ Dark mode' : '☀ Light mode';
      byId('theme').setAttribute('aria-pressed', String(!light))
    });
    // Replacement infobox parameters offered as decisions.
    const fields = ['current_member_of', 'past_member_of', 'spinoff_of', 'spinoffs'];
    // Makes text safe to insert as HTML.
    const escape = s => String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    } [c]));

    // Highlights every mention of an act within a snippet.
    function highlight(text, name) {
      if (!name) return escape(text);
      let result = '',
        pos = 0,
        lower = text.toLowerCase(),
        needle = name.toLowerCase(),
        at;
      while ((at = lower.indexOf(needle, pos)) !== -1) {
        result += escape(text.slice(pos, at)) + '<mark>' + escape(text.slice(at, at + name.length)) + '</mark>';
        pos = at + name.length
      }
      return result + escape(text.slice(pos))
    }

    // split(s, delimiter): splits wikitext on a delimiter, ignoring delimiters inside templates or links.
    function split(s, delimiter) {
      // parts = finished pieces; begin = start of the current piece; curly/square = nesting depth.
      let parts = [],
        begin = 0,
        curly = 0,
        square = 0;
      for (let i = 0; i < s.length; i++) {
        // Track entering and leaving templates (curly) and links (square).
        if (s.slice(i, i + 2) === '{{') {
          curly++;
          i++;
          continue
        }
        if (s.slice(i, i + 2) === '}}') {
          curly--;
          i++;
          continue
        }
        if (s.slice(i, i + 2) === '[[') {
          square++;
          i++;
          continue
        }
        if (s.slice(i, i + 2) === ']]') {
          square--;
          i++;
          continue
        }
        // Split only when outside every template and link.
        if (!curly && !square && s.slice(i, i + delimiter.length) === delimiter) {
          parts.push(s.slice(begin, i));
          i += delimiter.length - 1;
          begin = i + 1
        }
      }
      // Keep the final piece.
      parts.push(s.slice(begin));
      return parts
    }

    // infobox(text): finds the musical artist infobox and returns its text and position.
    function infobox(text) {
      let m = /\{\{\s*infobox[ _]+musical[ _]+artist\b/i.exec(text);
      if (!m) throw Error('Musical artist infobox not found');
      // Count opening and closing braces until the infobox template closes.
      let depth = 0;
      for (let i = m.index; i < text.length - 1; i++) {
        if (text.slice(i, i + 2) === '{{') {
          depth++;
          i++;
          continue
        }
        if (text.slice(i, i + 2) === '}}') {
          depth--;
          i++;
          if (!depth) return {
            text: text.slice(m.index, i + 1),
            start: m.index,
            end: i + 1
          }
        }
      }
      throw Error('Unclosed infobox')
    }

    const filled = v => !!(v || '').replace(/<!--[\s\S]*?-->/g, '').trim();

    // Reads the Future state box into {field: value}; throws a readable error if it is not safe to save.
    function parseFuture(text) {
      const names = ['current_member_of', 'past_member_of', 'spinoff_of', 'spinoffs'];
      const masked = text.replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>|<nowiki>[\s\S]*?<\/nowiki>/gi, m => m.replace(/[^\n]/g, '_'));
      if (/<!--|<ref\b|<nowiki>/i.test(masked)) throw Error('A comment, reference or nowiki tag is not closed.');
      const open = [];
      for (const [mark] of masked.matchAll(/\{\{|\}\}|\[\[|\]\]/g)) {
        if (mark === '{{' || mark === '[[') open.push(mark);
        else if (open.pop() !== (mark === '}}' ? '{{' : '[[')) throw Error('Unmatched ' + mark);
      }
      if (open.length) throw Error('Unclosed ' + open.pop());
      const values = {};
      let offset = 0;
      split(masked, '|').forEach((part, i) => {
        const original = text.slice(offset, offset + part.length), eq = part.indexOf('=');
        offset += part.length + 1;
        if (!i) {
          if (original.trim()) throw Error('Each field must start with "|": ' + original.trim().slice(0, 60));
          return
        }
        const name = original.slice(0, eq < 0 ? original.length : eq).trim();
        if (eq < 0 || !names.includes(name)) throw Error('Not one of the four destination fields: "| ' + name.slice(0, 60) + '"');
        if (name in values) throw Error(name + ' appears twice.');
        if (/^\s*(associated_acts|current_member_of|past_member_of|spinoff_of|spinoffs)\s*=/m.test(part.slice(eq + 1).replace(/^.*/, ''))) throw Error('A "|" is missing before a field name after ' + name + '.');
        values[name] = original.slice(eq + 1).trim()
      });
      return values
    }

    async function fetchPage(title) {
      const q = new URLSearchParams({
        action: 'query',
        prop: 'revisions',
        rvprop: 'ids|content',
        rvslots: 'main',
        titles: title,
        format: 'json',
        formatversion: '2',
        origin: '*'
      });
      const r = await fetch('https://en.wikipedia.org/w/api.php?' + q, {
        cache: 'no-store'
      });
      if (!r.ok) throw Error('HTTP ' + r.status);
      const page = (await r.json()).query.pages[0];
      if (page.missing) throw Error('Page not found');
      return {
        title: page.title,
        revision: page.revisions[0].revid,
        text: page.revisions[0].slots.main.content
      }
    }

    // Strips links, tags, templates and bold/italics to get a readable name.
    function plain(s) {
      return s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/<[^>]*>/g, '').replace(/\{\{[^{}]*\}\}/g, '').replace(/\x27{2,}/g, '').trim()
    }

    // Returns the article a wikilink points to (the part before the pipe).
    function linkTarget(value) {
      const m = /\[\[\s*:?\s*([^\[\]|]+?)\s*(?:\|[^\[\]]*)?\]\]/.exec(value.replace(/<!--[\s\S]*?-->/g, ''));
      return m ? m[1].trim() : ''
    }

    // Builds an article URL, including any #section.
    function wikiUrl(target) {
      const hash = target.indexOf('#'),
        page = hash < 0 ? target : target.slice(0, hash),
        section = hash < 0 ? '' : target.slice(hash + 1),
        enc = x => encodeURIComponent(x.trim().replaceAll(' ', '_'));
      return 'https://en.wikipedia.org/wiki/' + enc(page) + (section ? '#' + enc(section) : '')
    }

    /* Unpacks list templates such as flatlist, hlist and ubl, including nested ones. */
    function templateArgs(s) {
      /* Returns {name, args} only if s is exactly one template, otherwise null. */
      if (!s.startsWith('{{')) return null;
      let depth = 0;
      for (let i = 0; i < s.length - 1; i++) {
        const pair = s.slice(i, i + 2);
        if (pair === '{{') {
          depth++;
          i++
        } else if (pair === '}}') {
          depth--;
          i++;
          if (!depth && i !== s.length - 1) return null
        }
      }
      if (depth || !s.endsWith('}}')) return null;
      const [name, ...args] = split(s.slice(2, -2), '|');
      return {
        name: name.trim().toLowerCase().replace(/[_ ]+/g, ' '),
        args
      }
    }

    function expand(value) {
      /* Split at line breaks that are outside templates and links, then unpack each piece. */
      return split(value, '\n').flatMap(line => {
        const piece = line.trim().replace(/^[*#|]+\s*/, '');
        if (!piece) return [];
        const t = templateArgs(piece);
        if (!t) {
          /* A list followed by references: unpack the list, keep the references. */
          const tail = piece.match(/(\s*\u0001\d+\u0001)+$/);
          return tail && templateArgs(piece.slice(0, tail.index)) ? [...expand(piece.slice(0, tail.index)), tail[0]] : [piece]
        }
        /* Drop named settings such as class= or title=; keep numbered and unnamed items. */
        const items = t.args.filter(a => !/^\s*[a-z_ -]+=/i.test(a)).map(a => a.replace(/^\s*\d+\s*=/, ''));
        if (/^(ubl|ublist|ubt|unbulleted list|unbulleted|hlist|horizontal list|flatlist|flat list|plainlist|plain list|bulleted list|blist|collapsible list|cslist|comma separated entries)$/.test(t.name)) return items.flatMap(expand);
        /* Formatting wrappers: the first item is the content. */
        if (/^(nowrap|nobr|small)$/.test(t.name)) return expand(items[0] || '');
        return [piece]
      })
    }

    /* Splits a value into acts: list templates and line breaks, then semicolons, then commas. */
    function acts(raw) {
      /* References are set aside so they are not split, then restored to the act they follow. */
      const kept = [];
      const clean = raw
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, m => '\u0001' + (kept.push(m) - 1) + '\u0001')
        .replace(/&nbsp;|\{\{\s*nbsp\s*\}\}/gi, ' ')
        /* Start/end list markers, <br> variants and dot separators all become line breaks. */
        .replace(/\{\{\s*(start ?(flat|plain) ?list|end ?(flat|plain) ?list|flat ?list|plain ?list)\s*\}\}/gi, '\n')
        .replace(/<\/?\s*br\b[^>]*>|\{\{\s*(·|•|bull|dot)\s*\}\}/gi, '\n')
        .trim();
      let parts = expand(clean);
      /* Only a plain one-line value is split on punctuation. */
      if (parts.length === 1 && !clean.startsWith('{{')) {
        parts = split(parts[0], ';');
        if (parts.length === 1) parts = split(parts[0], ',')
      }
      const out = [];
      for (const part of parts.map(x => x.trim()).filter(Boolean)) {
        /* A lone reference or footnote belongs to the act before it. */
        const note = /^(\u0001\d+\u0001\s*)+$/.test(part) || /^\{\{\s*(efn|refn|sfn|citation needed|cn|fact)\b[\s\S]*\}\}$/i.test(part);
        if (!note) out.push(part);
        else if (out.length) out[out.length - 1] += part
      }
      return out.map(x => x.replace(/\u0001(\d+)\u0001/g, (m, i) => kept[i]))
    }

    // The act without references and footnotes, for reading its name and link.
    function bare(value) {
      let v = value.replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, '').replace(/\{\{\s*(?:ill|interlanguage link)\s*\|\s*([^|{}]+)[^{}]*\}\}/gi, '$1'), old;
      do { old = v; v = v.replace(/\{\{[^{}]*\}\}/g, '') } while (v !== old);
      return v
    }

    // Original text of each infobox parameter, including multi-line values and references.
    function fieldValues(box) {
      const masked = box.replace(/<!--[\s\S]*?-->|<ref(?![^>]*\/>)[^>]*>[\s\S]*?<\/ref>|<nowiki>[\s\S]*?<\/nowiki>/gi, m => m.replace(/[^\n]/g, '_'));
      const params = {};
      let offset = 2;
      split(masked.slice(2, -2), '|').forEach((part, i) => {
        const original = box.slice(offset, offset + part.length), eq = part.indexOf('=');
        offset += part.length + 1;
        if (i && eq >= 0) params[original.slice(0, eq).replace(/<!--[\s\S]*?-->/g, '').trim().toLowerCase().replaceAll(' ', '_')] = original.slice(eq + 1).trim()
      });
      return params
    }

    // Adds acts to a field, following the format it already uses.
    function addToField(current, items) {
      const flatlist = list => '{{flatlist|\n' + list.map(x => '* ' + x).join('\n') + '\n}}';
      const fresh = items.length > 1 ? flatlist(items) : items[0];
      if (!filled(current)) return fresh;
      const end = /\{\{\s*end ?(flat|plain) ?list\s*\}\}/i.exec(current);
      if (end) return current.slice(0, end.index) + items.map(x => '* ' + x + '\n').join('') + current.slice(end.index);
      // Set aside references and comments that trail the value.
      const tail = /(\s*(<!--(?:(?!-->)[\s\S])*-->|<ref[^>]*\/>|<ref[^>]*>(?:(?!<\/ref>)[\s\S])*<\/ref>))+\s*$/i.exec(current);
      const core = tail ? current.slice(0, tail.index) : current, suffix = tail ? tail[0] : '';
      const t = templateArgs(core);
      const open = () => core.slice(0, -2).trimEnd();
      if (t && /^(flat ?list|plain ?list)$/.test(t.name)) return open() + items.map(x => '\n* ' + x).join('') + '\n}}' + suffix;
      if (t && /^(ubl|ublist|ubt|unbulleted list|unbulleted|hlist|horizontal list|bulleted list|blist|collapsible list|cslist)$/.test(t.name)) {
        const line = core.includes('\n') ? '\n' : '';
        return open() + items.map(x => line + '|' + x).join('') + line + '}}' + suffix
      }
      const br = /<\/?\s*br\b[^>]*>\s*/i.exec(core);
      const separator = br ? br[0] : /^\s*\*/m.test(core) ? '\n* ' : split(core, ';').length > 1 ? '; ' : split(core, ',').length > 1 ? ', ' : acts(core).length > 1 ? '\n' : '';
      // A single existing value has no list format to follow, so start a flatlist.
      return separator ? current + items.map(x => separator + x).join('') : flatlist([current, ...items])
    }

    // Do two values refer to the same act? Compares link targets, or names if either is unlinked.
    function sameAct(a, b, redirect) {
      const tidy = x => x.replaceAll('_', ' ').trim().toLowerCase();
      const x = linkTarget(bare(a)), y = linkTarget(bare(b));
      if (x && y) return tidy(x) === tidy(y) || (!!redirect && tidy(redirect) === tidy(y));
      return tidy(plain(bare(a))) === tidy(plain(bare(b)))
    }

    // Turns links to missing pages into their visible text, leaving references and comments alone.
    const linkPattern = /(<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>)|\[\[\s*:?\s*([^\[\]|]+?)\s*(?:\|([^\[\]]*))?\]\]/gi;
    const delink = (value, red) => value.replace(linkPattern, (all, note, target, label) => note || !red.has(target.split('#')[0]) ? all : label || target);
    const linksIn = value => [...value.matchAll(linkPattern)].filter(m => m[2]).map(m => m[2].split('#')[0]).filter(Boolean);

    // Works out the replacement fields from the decisions, plus notices about duplicates.
    function futureState(params, entries, red) {
      const values = {}, notices = [];
      for (const field of fields) {
        const current = filled(params[field]) ? delink(params[field], red) : '';
        const present = acts(current), add = [];
        for (const e of entries.filter(x => x.decision === field)) {
          const value = delink(e.value, red);
          if (present.some(v => sameAct(value, v, e.health?.redirect))) {
            notices.push((e.name || e.value) + ' is already in ' + field + ', so it was not added again.' + (/<ref/i.test(e.value) ? ' Its reference was not carried over.' : ''))
          } else {
            add.push(value);
            present.push(value)
          }
        }
        values[field] = add.length ? addToField(current, add) : current
      }
      return { values, notices }
    }
    const asWikitext = (values, names) => names.filter(f => filled(values[f])).map(f => '| ' + f + ' = ' + values[f]).join('\n');

    function updateFuture() {
      const { values, notices } = futureState(state.params, state.entries, state.red);
      byId('future').value = asWikitext(values, fields);
      if (state.warning) notices.push(state.warning + ' Red links were not removed.');
      byId('action').textContent = '';
      byId('notices').textContent = notices.map(n => '⚠️ ' + n).join('\n')
    }

    // Queries a MediaWiki API, following continuation and merging the pages returned.
    async function api(params, host = 'en.wikipedia.org') {
      const out = { pages: {}, redirects: [], normalized: [], entities: {}, members: [], next: null };
      let more = {};
      do {
        const q = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params, ...more });
        const r = await fetch('https://' + host + '/w/api.php?' + q);
        if (!r.ok) throw Error('HTTP ' + r.status);
        const j = await r.json();
        if (j.error) throw Error(j.error.info);
        for (const p of j.query?.pages || []) {
          const old = out.pages[p.title] || {};
          out.pages[p.title] = { ...old, ...p, categories: [...(old.categories || []), ...(p.categories || [])] }
        }
        out.redirects.push(...(j.query?.redirects || []));
        out.normalized.push(...(j.query?.normalized || []));
        out.members.push(...(j.query?.categorymembers || []));
        Object.assign(out.entities, j.entities);
        // Category listings are paged by the caller; everything else is followed here.
        if (params.list) { out.next = j.continue || null; break }
        more = j.continue
      } while (more);
      return out
    }
    const batches = list => Array.from({ length: Math.ceil(list.length / 50) }, (_, i) => list.slice(i * 50, i * 50 + 50));

    // Looks up each title: missing, redirect, disambiguation and Wikidata item.
    async function lookUp(titles) {
      const found = {};
      for (const batch of batches(titles)) {
        const d = await api({ action: 'query', titles: batch.join('|'), redirects: '1', prop: 'pageprops', ppprop: 'disambiguation|wikibase_item' });
        for (const t of batch) {
          const name = d.normalized.find(n => n.from === t)?.to || t;
          const redirect = d.redirects.find(r => r.from === name)?.to || '';
          const page = d.pages[redirect || name];
          if (page) found[t] = {
            title: page.title,
            redirect,
            missing: !!page.missing,
            disambiguation: page.pageprops?.disambiguation !== undefined,
            item: page.pageprops?.wikibase_item
          }
        }
      }
      return found
    }

    // Guesses person or group from an article's infobox and categories.
    function typeFromArticle(text, categories) {
      const cats = categories.join('\n');
      let box = '';
      try { box = infobox(text).text } catch (e) {}
      const person = /(\d{4} births|\d{4} deaths|Living people)/i.test(cats) || /\|\s*(birth_date|birth_name)\s*=[ \t]*[^\s|}]/i.test(box);
      const group = /(musical groups|musical duos|musical trios|musical quartets|\bbands\b)( established| disestablished| from|$)/im.test(cats) || /\|\s*(current_members|past_members)\s*=[ \t]*[^\s|}]/i.test(box);
      return person === group ? '' : person ? 'Person' : 'Group'
    }

    // Person or group for each title: Wikidata first, then the article, otherwise Unknown.
    async function findTypes(titles, found) {
      const types = {};
      const usable = titles.filter(t => found[t] && !found[t].missing && !found[t].redirect && !found[t].disambiguation);
      const items = [...new Set(usable.map(t => found[t].item).filter(Boolean))];
      const claims = {}, labels = {};
      const classes = id => (claims[id]?.P31 || []).map(c => c.mainsnak.datavalue?.value.id).filter(Boolean);
      try {
        for (const b of batches(items)) {
          const d = await api({ action: 'wbgetentities', ids: b.join('|'), props: 'claims' }, 'www.wikidata.org');
          for (const [id, e] of Object.entries(d.entities)) claims[id] = e.claims
        }
        for (const b of batches([...new Set(items.flatMap(classes))])) {
          const d = await api({ action: 'wbgetentities', ids: b.join('|'), props: 'labels', languages: 'en' }, 'www.wikidata.org');
          for (const [id, e] of Object.entries(d.entities)) labels[id] = e.labels?.en?.value || ''
        }
      } catch (e) {}
      for (const t of usable) {
        const ids = classes(found[t].item);
        // Q5 is Wikidata's item for "human".
        if (ids.includes('Q5')) types[t] = { type: 'Person', source: 'Wikidata' };
        else if (ids.some(id => /\b(band|group|duo|trio|quartet|quintet|ensemble|collective|orchestra|choir)\b/i.test(labels[id] || ''))) types[t] = { type: 'Group', source: 'Wikidata' }
      }
      const rest = usable.filter(t => !types[t]);
      try {
        for (const b of batches(rest)) {
          const d = await api({ action: 'query', titles: b.map(t => found[t].title).join('|'), prop: 'revisions|categories', rvprop: 'content', rvslots: 'main', cllimit: 'max' });
          for (const t of b) {
            const p = d.pages[found[t].title];
            const type = p && typeFromArticle(p.revisions?.[0].slots.main.content || '', p.categories.map(c => c.title));
            if (type) types[t] = { type, source: 'the article' }
          }
        }
      } catch (e) {}
      return types
    }

    // Main analysis: reads the infobox, extracts acts and checks links and types. Draws nothing, so it can run ahead.
    async function analyze(text, title, revision) {
      const box = infobox(text),
        params = fieldValues(box.text);
      const raw = params.associated_acts;
      if (!filled(raw)) throw Object.assign(Error('associated_acts is missing or empty'), { skip: true });
      // Article text outside the infobox, searched for mentions.
      const body = text.slice(0, box.start) + text.slice(box.end);
      // One entry per act, with up to four mention snippets.
      const entries = acts(raw).map((value, id) => {
        const name = plain(bare(value)), link = linkTarget(bare(value)), snippets = [];
        if (name.length > 1) {
          const lower = body.toLowerCase();
          let index = 0;
          while (snippets.length < 4) {
            const at = lower.indexOf(name.toLowerCase(), index);
            if (at < 0) break;
            snippets.push(body.slice(Math.max(0, at - 100), at + name.length + 130).replace(/\s+/g, ' '));
            index = at + name.length
          }
        }
        return { id, value, name, linked: !!link, target: link || name, snippets, decision: 'delete' }
      });
      // Check linked acts and the subject in one pass.
      const links = [...new Set(entries.filter(e => e.linked).map(e => e.target.split('#')[0]))];
      const present = fields.flatMap(f => linksIn(params[f] || ''));
      const titles = [...new Set([title, ...links, ...present].filter(Boolean))];
      let found = {}, warning = '';
      try { found = await lookUp(titles) } catch (e) { warning = 'Link checks failed: ' + e.message }
      const types = await findTypes(titles, found);
      for (const e of entries) {
        const key = e.target.split('#')[0];
        e.health = e.linked ? found[key] : null;
        e.type = (e.linked && types[key]) || { type: 'Unknown' }
      }
      let subject = types[title];
      if (!subject) {
        const type = typeFromArticle(text, [...text.matchAll(/\[\[\s*(Category:[^\]|]+)/gi)].map(m => m[1].trim()));
        subject = type ? { type, source: 'the article' } : { type: 'Unknown' }
      }
      const red = new Set(Object.keys(found).filter(t => found[t].missing && !found[t].redirect));
      return { text, title, revision, raw, params, entries, subject, warning, red }
    }

    // Person, group or unknown emoji and link health emoji (hover for details).
    const icon = (emoji, label) => '<span role="img" aria-label="' + escape(label) + '" title="' + escape(label) + '">' + emoji + '</span>';
    const badge = t => icon({ Person: '🧑', Group: '🧑‍🤝‍🧑' }[t.type] || '❓', t.type + (t.source ? ' (source: ' + t.source + ')' : ''));

    function flags(e) {
      if (!e.linked) return icon('🤷', 'Unlinked name');
      const h = e.health;
      if (!h) return '';
      return (h.redirect ? icon('↪️', 'Redirect → ' + h.redirect) : '') + (h.missing ? icon('❌', 'Red link: no article') : '') + (h.disambiguation ? icon('🔱', 'Disambiguation page') : '')
    }

    function actName(e) {
      if (!e.linked) return '<span>' + escape(e.name || e.value) + '</span>';
      // A redirect links to the redirect page itself, not its target.
      const url = e.health?.redirect ? wikiUrl(e.target).replace(/(#|$)/, '?redirect=no$1') : wikiUrl(e.target);
      return '<a' + (e.health?.missing ? ' class="red"' : '') + ' target="_blank" rel="noopener" href="' + url + '" title="' + escape(e.target) + '">' + escape(e.name || e.value) + ' ↗</a>'
    }

    // Draws an analyzed article.
    function render(data) {
      const { title, revision, entries, subject, params, raw } = data;
      state = { title, revision, entries, subject, params, red: data.red, warning: data.warning };
      // Parameters that suit the subject; others stay selectable but are marked unusual.
      const usual = { Person: fields.slice(0, 2), Group: fields.slice(2) }[subject.type] || fields;
      byId('remove').disabled = false;
      byId('update').disabled = false;
      byId('removed').textContent = '';
      byId('results').hidden = false;
      byId('heading').textContent = title || 'Pasted article';
      byId('subject').innerHTML = badge(subject);
      // The associated_acts value on one line.
      byId('params').textContent = 'associated_acts (raw): ' + raw.replace(/\s*\n\s*/g, ' ');
      // One card per act: link, type, flags, mentions, decision menu and notes.
      byId('entries').innerHTML = entries.map(e => '<div class="entry" data-id="' + e.id + '"><div class="act-heading">' + badge(e.type) + ' ' + actName(e) + ' ' + flags(e) + ' <span class="muted">· ' + e.snippets.length + ' mentions found outside infobox</span></div>' + e.snippets.map(s => '<div class="context">' + highlight(s, e.name) + '</div>').join('') + '<div class="row"><label>Decision <select class="decision"><option value="delete">Delete</option>' + fields.map(f => '<option value="' + f + '">Move to ' + f + (usual.includes(f) ? '' : ' (unusual)') + '</option>').join('') + '</select></label></div></div>').join('');
      byId('current').value = asWikitext(params, ['associated_acts', ...fields]);
      updateFuture();
      showLink(title);
      byId('status').textContent = entries.length + ' entries extracted. ' + data.warning
    }

    function showLink(title) {
      byId('link').href = title ? wikiUrl(title) : '';
      byId('link').textContent = title ? 'View ↗' : '';
      // action=edit opens the wikitext (source) editor.
      byId('edit').href = title ? 'https://en.wikipedia.org/w/index.php?' + new URLSearchParams({ title, action: 'edit' }) : '';
      byId('edit').textContent = title ? 'Edit ↗' : ''
    }

    // Shows an article once its analysis is ready. Only the latest request is drawn.
    let request = 0;
    async function show(promise, title) {
      const id = ++request;
      state = null;
      byId('results').hidden = true;
      byId('status').textContent = 'Loading…';
      try {
        const data = await promise;
        if (id !== request) return;
        byId('title').value = data.title;
        render(data)
      } catch (e) {
        if (id !== request) return;
        showLink(title);
        byId('status').textContent = 'Load failed: ' + e.message
      }
    }
    const prepare = async title => {
      const page = await fetchPage(title);
      return analyze(page.text, page.title, page.revision)
    };

    // Work queue: category order from the start, articles only, kept in memory for this visit.
    let queue = [], position = {}, finished = false, upcoming = null, run = 0;
    const seen = new Set();

    // Finds the next article and preloads it, skipping any that no longer have the parameter.
    async function lineUp() {
      const id = ++run;
      upcoming = null;
      byId('next').disabled = true;
      byId('next').textContent = 'Next: finding…';
      try {
        while (id === run) {
          queue = queue.filter(t => !seen.has(t));
          if (!queue.length) {
            if (finished) { byId('next').textContent = 'Queue finished'; return }
            const d = await api({ action: 'query', list: 'categorymembers', cmtitle: 'Category:Pages using infobox musical artist with associated acts', cmnamespace: '0', cmtype: 'page', cmlimit: '50', ...position });
            if (id !== run) return;
            queue = d.members.map(m => m.title);
            position = d.next || {};
            finished = !d.next;
            continue
          }
          const title = queue[0], promise = prepare(title);
          try { await promise } catch (e) {
            if (e.skip) { seen.add(title); continue }
          }
          if (id !== run) return;
          upcoming = { title, promise };
          byId('next').textContent = 'Next: ' + title;
          byId('next').disabled = false;
          return
        }
      } catch (e) {
        if (id !== run) return;
        byId('next').textContent = 'Retry queue';
        byId('next').disabled = false;
        byId('status').textContent = 'Queue failed: ' + e.message
      }
    }
    // "Next" button: show the preloaded article, then preload the one after it.
    byId('next').onclick = () => {
      if (!upcoming) return lineUp();
      const { title, promise } = upcoming;
      seen.add(title);
      byId('title').value = title;
      show(promise, title);
      lineUp()
    };
    // Enter in the Article box does the same as the Load button.
    byId('title').onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) byId('load').click()
    };
    // "Load from Wikipedia" button.
    byId('load').onclick = () => {
      const title = byId('title').value.trim();
      if (!title) { byId('status').textContent = 'Enter an article title'; return }
      show(prepare(title), title);
      if (upcoming && upcoming.title === title) { seen.add(title); lineUp() }
    };
    // Start with no article shown; get the first queued one ready.
    byId('title').value = '';
    lineUp();
    // Saves under your account after confirmation. No job = remove associated_acts; a job = apply Future state.
    function save(job, boxId) {
      const article = state, title = article.title, box = byId(boxId);
      const busy = on => { if (state === article) byId('remove').disabled = byId('update').disabled = on };
      function report(ok, message, revid) {
        const content = $('<span>').text((ok ? '✅ ' : '❌ ') + message + ' ');
        if (revid) content.append($('<a>').attr({ href: mw.util.getUrl('Special:Diff/' + revid), target: '_blank' }).text('View diff ↗'));
        if (state === article) $(box).empty().append(content);
        mw.notify(content.clone(), { type: ok ? 'success' : 'error' })
      }
      if (!mw.config.get('wgUserName')) return report(false, 'Not saved: you are not logged in.');
      busy(true);
      box.textContent = 'Waiting for confirmation…';
      // Fetches the latest wikitext, edits it, and saves with edit-conflict protection.
      new mw.Api().edit(title, revision => {
        const before = revision.content;
        const after = job ? applyFields(before, job.expected, job.future) : removeActs(before);
        const block = (label, value) => [$('<p>').text(label), $('<pre>').css('white-space', 'pre-wrap').text(value || '(none)')];
        const message = $('<div>').append($('<p>').text('Publish this change to "' + title + '"?'));
        if (job) {
          message.append(block('Before:', asWikitext(job.expected, ['associated_acts', ...fields])), block('After:', asWikitext(job.future, fields)))
        } else {
          let start = 0, end = 0;
          while (start < after.length && before[start] === after[start]) start++;
          while (end < after.length - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
          message.append(block('Remove:', before.slice(start, before.length - end)))
        }
        return OO.ui.confirm(message, { size: 'large' }).then(yes => {
          if (!yes) return $.Deferred().reject('cancelled').promise();
          return {
            text: after,
            summary: (job ? 'Replaced' : 'Removed') + ' deprecated associated_acts infobox parameter',
            assert: 'user',
            watchlist: 'nochange'
          }
        })
      }).then(result => {
        // Both buttons stay disabled: the loaded copy of the article is now out of date.
        report(true, job ? 'Saved: infobox updated.' : 'Saved: associated_acts removed.', result.newrevid)
      }, (code, data) => {
        busy(false);
        report(false, 'Not saved: ' + (code && code.message || data && data.error && data.error.info || code))
      })
    }
    // Skull button.
    byId('remove').onclick = () => save(null, 'removed');
    // Update button: check the box, then save it over the values that were loaded.
    byId('update').onclick = () => {
      let future;
      try { future = parseFuture(byId('future').value) } catch (e) { byId('action').textContent = '❌ Not saved: ' + e.message; return }
      save({ expected: state.params, future }, 'action')
    };
    // Copy button.
    byId('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(byId('future').value);
        byId('action').textContent = '✅ Future state copied.'
      } catch (e) {
        byId('action').textContent = '❌ Copying failed. Select the text and copy it manually.'
      }
    };
    // A changed decision updates the Future state box.
    byId('entries').onchange = event => {
      if (!state) return;
      const id = Number(event.target.closest('.entry').dataset.id);
      state.entries.find(e => e.id === id).decision = event.target.value;
      updateFuture()
    }

	function removeActs(text) {
		// Mask comments, refs and nowiki with underscores (same length) so their pipes are not treated as parameters.
		const box = infobox(text),
			masked = box.text.replace(/<!--[\s\S]*?-->|<ref(?![^>]*\/>)[^>]*>[\s\S]*?<\/ref>|<nowiki>[\s\S]*?<\/nowiki>/gi, m => m.replace(/[^\n]/g, '_')),
			ranges = [];
		// offset tracks where each parameter starts in the original text.
		let offset = box.start + 2;
		split(masked.slice(2, -2), '|').forEach((part, i) => {
			const start = offset,
				end = start + part.length;
			offset = end + 1;
			const eq = part.indexOf('=');
			// Skip the template name and every parameter other than associated_acts.
			if (!i || eq < 0 || !/^\s*associated[ _]+acts\s*$/i.test(text.slice(start, start + eq))) return;
			// Keep trailing comment lines; note whether the parameter starts its own line and ends with a line break.
			const value = text.slice(start, end),
				kept = /(\n[ \t]*<!--(?:(?!-->)[\s\S])*-->[ \t]*)+\s*$/.exec(value),
				stop = kept ? start + kept.index + 1 : end,
				pipe = start - 1,
				lineStart = text.lastIndexOf('\n', pipe) + 1,
				ownStart = !text.slice(lineStart, pipe).trim(),
				newline = /\n[ \t]*$/.exec(text.slice(start, stop));
			// Choose the range to cut: the whole line(s) when the parameter has its own, otherwise just the parameter.
			let from = pipe,
				to = stop;
			if (newline) {
				if (ownStart) {
					from = lineStart;
					to = start + newline.index + 1
				} else to = start + newline.index
			}
			ranges.push([from, to])
		});
		// Cut from last to first so earlier positions stay valid.
		if (!ranges.length) throw Error('No associated_acts parameter found');
		return ranges.reverse().reduce((t, [a, b]) => t.slice(0, a) + t.slice(b), text)
	}
    // applyFields(): replaces the infobox's associated_acts with the Future state.
    // Throws if any of the five fields differs from what the dashboard loaded.
    function applyFields(text, expected, future) {
      var box = infobox(text);
      var masked = box.text.replace(/<!--[\s\S]*?-->|<ref(?![^>]*\/>)[^>]*>[\s\S]*?<\/ref>|<nowiki>[\s\S]*?<\/nowiki>/gi, function(m) { return m.replace(/[^\n]/g, '_'); });
      var offset = box.start + 2, found = {}, acts = [], edits = [], added = [];
      // Locate each parameter; if one is repeated, the last one is what Wikipedia shows.
      split(masked.slice(2, -2), '|').forEach(function(part, i) {
        var start = offset, end = start + part.length, eq = part.indexOf('=');
        offset = end + 1;
        if (!i || eq < 0) return;
        var name = text.slice(start, start + eq).replace(/<!--[\s\S]*?-->/g, '').trim().toLowerCase().replace(/ /g, '_');
        var field = { start: start, end: end, valueStart: start + eq + 1, value: text.slice(start + eq + 1, end).trim() };
        found[name] = field;
        if (name === 'associated_acts') acts.push(field);
      });
      ['associated_acts', 'current_member_of', 'past_member_of', 'spinoff_of', 'spinoffs'].forEach(function(name) {
        var now = found[name] ? found[name].value : '';
        if ((filled(now) ? now : '') !== (filled(expected[name]) ? expected[name] : '')) throw Error(name + ' changed since you loaded the article. Reload it in the dashboard.');
      });
      if (!acts.length) throw Error('No associated_acts parameter found.');

      // The range to cut for a whole parameter: its own line(s) when it has them.
      function range(field) {
        var value = text.slice(field.start, field.end);
        var kept = /(\n[ \t]*<!--(?:(?!-->)[\s\S])*-->[ \t]*)+\s*$/.exec(value);
        var stop = kept ? field.start + kept.index + 1 : field.end;
        var pipe = field.start - 1, lineStart = text.lastIndexOf('\n', pipe) + 1;
        var indent = text.slice(lineStart, pipe), ownLine = !indent.trim();
        var newline = /\n[ \t]*$/.exec(text.slice(field.start, stop));
        var from = pipe, to = stop;
        if (newline) {
          if (ownLine) { from = lineStart; to = field.start + newline.index + 1; }
          else to = field.start + newline.index;
        }
        return { from: from, to: to, indent: indent, ownLine: ownLine && !!newline };
      }
      // Bulleted and table values must begin on their own line.
      function start(value) { return (/^([*#:;]|\{\|)/.test(value) ? '\n' : '') + value; }

      ['current_member_of', 'past_member_of', 'spinoff_of', 'spinoffs'].forEach(function(name) {
        var field = found[name], value = future[name] || '';
        if (!field) {
          if (value) added.push('| ' + name + ' = ' + start(value));
        } else if (!value) {
          // Deleted from the box: remove it, but leave placeholders that were already empty.
          if (filled(field.value)) { var r = range(field); edits.push([r.from, r.to, '']); }
        } else if (value !== field.value) {
          var after = text.slice(field.valueStart, field.end);
          var lead = after.match(after.trim() ? /^\s*/ : /^[ \t]*/)[0];
          var trail = after.trim() ? after.match(/\s*$/)[0] : after.slice(lead.length);
          edits.push([field.valueStart, field.end, (lead || ' ') + start(value) + trail]);
        }
      });
      // New fields take the place of associated_acts.
      acts.forEach(function(field, i) {
        var r = range(field), insert = '';
        if (i === acts.length - 1 && added.length) {
          insert = r.ownLine ? added.map(function(line) { return r.indent + line + '\n'; }).join('') : added.join(' ');
        }
        edits.push([r.from, r.to, insert]);
      });
      return edits.sort(function(a, b) { return b[0] - a[0] || b[1] - a[1]; }).reduce(function(t, e) {
        return t.slice(0, e[0]) + e[2] + t.slice(e[1]);
      }, text);
    }
  }

  mw.loader.using(['mediawiki.api', 'mediawiki.util', 'oojs-ui-windows']).then(() => {
    mw.util.addPortletLink('p-tb', mw.util.getUrl(PAGE), 'DisassociatedActs', 't-disassociatedacts');
    if (mw.config.get('wgCanonicalSpecialPageName') === 'Blankpage' && mw.config.get('wgTitle').endsWith('/DisassociatedActs')) $(start);
  });
}());
