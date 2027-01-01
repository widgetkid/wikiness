/**
 * DisassociatedActs.js
 * Reviews and replaces the deprecated associated_acts parameter of Infobox musical artist.
 * The whole tool is in this file. It runs at Special:BlankPage/DisassociatedActs and
 * adds a link to it in the Tools menu. Edits are confirmed first, saved under your account,
 * and leave your watchlist setting unchanged.
 */
// <nowiki>
(function () {
  'use strict';
  const PAGE = 'Special:BlankPage/DisassociatedActs';

  // Colors and layout, limited to #da-app.
  const STYLES = `
/* Blue palettes; which one applies follows Wikipedia's Color appearance setting. */
#da-app { --bg: #f2f5f9; --text: #192b42; --head: #19385d; --card: #fff; --card-line: #d5dfeb; --item: #fbfcfe; --item-line: #c3d0e0; --green: #fbfefc; --green-line: #c3e0cd; --field: #fff; --field-line: #aab9c9; --button: #155ca8; --muted: #54657a; --quote: #f1f5fa; --link: #155ca8; --red: #bf3c2c; --warn: #fdf2d5; --warn-line: #ab7f2a }
html.skin-theme-clientpref-night #da-app { --bg: #101722; --text: #e8eef8; --head: #0b213d; --card: #192638; --card-line: #33465f; --item: #1f2f45; --item-line: #47607f; --green: #1f4531; --green-line: #477f5f; --field: #101d2e; --field-line: #52647c; --button: #347bca; --muted: #adbed1; --quote: #25354a; --link: #83baff; --red: #fd7865; --warn: #453316; --warn-line: #f4ce69 }
@media screen and (prefers-color-scheme: dark) { html.skin-theme-clientpref-os #da-app { --bg: #101722; --text: #e8eef8; --head: #0b213d; --card: #192638; --card-line: #33465f; --item: #1f2f45; --item-line: #47607f; --green: #1f4531; --green-line: #477f5f; --field: #101d2e; --field-line: #52647c; --button: #347bca; --muted: #adbed1; --quote: #25354a; --link: #83baff; --red: #fd7865; --warn: #453316; --warn-line: #f4ce69 } }
#da-app { max-width: 1000px; margin: auto; text-align: left; background: var(--bg); color: var(--text); border-radius: 10px; overflow: hidden; padding-bottom: 1px }
#da-app section { border: 1px solid var(--card-line); border-radius: 10px; margin: 16px; padding: 18px; background: var(--card); color: var(--text) }
#da-app a { color: var(--link) }
#da-app a.new { color: var(--red) }
#da-app h2 { border: 0; margin: 0; padding: 0; font-family: inherit; font-weight: 700; color: inherit }
#da-app [hidden] { display: none }
#da-app input, #da-app textarea, #da-app select { font: inherit; padding: 9px; border-radius: 6px; border: 1px solid var(--field-line); background: var(--field); color: var(--text) }
#da-app textarea { width: 100%; box-sizing: border-box; min-height: 220px }
#da-app button { font: inherit; padding: 9px; border: 0; border-radius: 6px; background: var(--button); color: #fff; cursor: pointer }
#da-app button:disabled { opacity: .6; cursor: default }
#da-app button:focus-visible, #da-app select:focus-visible, #da-app input:focus-visible, #da-app a:focus-visible { outline: 3px solid #f4ce69 }
#da-app label { font-weight: 600 }
#da-app .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center }
#da-app .muted { color: var(--muted) }
#da-app .entry { border: 1px solid var(--item-line); border-radius: 10px; background: var(--item); color: var(--text); padding: 16px; margin: 14px 0 }
#da-app .act-heading { display: flex; flex-wrap: wrap; gap: 5px; align-items: baseline; font-size: 17px; font-weight: 600 }
#da-app .act-heading .muted { font-size: 14px; font-weight: 400 }
#da-app .act-heading .subject-count { margin-left: auto; text-align: right }
#da-app .context { background: var(--quote); color: var(--text); padding: 10px; margin: 8px 0; border-radius: 5px; overflow-wrap: anywhere }
#da-app .context mark { background: #ffe18a; color: #172334; font-weight: 700; padding: 0 2px }
#da-app .warning { border: 2px solid var(--warn-line); border-radius: 8px; background: var(--warn); color: var(--text); padding: 10px 14px; margin: 12px 0; font-weight: 700 }
#da-app .compare { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px }
@media (max-width: 600px) { #da-app .compare { grid-template-columns: minmax(0, 1fr) } }
#da-app .bar { display: flex; gap: 8px; align-items: center; min-height: 44px; margin-bottom: 6px }
#da-app .bar label { margin-right: auto }
#da-random { margin-left: auto }
#da-app .mention { display: flex; gap: 8px; align-items: center; margin: 8px 0 }
#da-app .mention .context { flex: 1; min-width: 0; margin: 0 }
#da-app a.show-mention { padding: 9px; border-radius: 6px; background: var(--button); color: #fff; line-height: normal; text-decoration: none }
#da-app .pill { border: 1px solid var(--link); border-radius: 999px; padding: 3px 12px; color: var(--link); font-size: 14px; font-weight: 600 }
#da-app .no-evidence { font-size: 12px }
#da-app .entry.suggested { background: var(--green); border-color: var(--green-line) }
#da-app .right { margin-left: auto; display: flex; gap: 10px; align-items: center; flex-wrap: wrap }
#da-app .actions { grid-column: 1 / -1; display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap }
#da-copy { margin-right: auto }
#da-app .extra { margin-top: 8px; font-size: 14px }
#da-app .extra:empty { display: none }
#da-update, #da-remove2 { width: 6em }
#da-lead { margin-top: 12px }
#da-lead p { margin: 0 0 8px }
#da-params { overflow-wrap: anywhere }
#da-notices, #da-action { grid-column: 1 / -1 }
#da-notices { white-space: pre-line }
`;

  // The tool's page layout.
  const MARKUP = `
<div id="da-app">
<main>
  <section>
    <div class="row"><label for="da-title">Article</label><input id="da-title" autocomplete="off" placeholder="Wikipedia article title"><button id="da-load">Load</button><span id="da-status" aria-live="polite"></span><button id="da-random" type="button">Random</button><button id="da-next" type="button" disabled>Next: finding…</button></div>
  </section>
  <section id="da-results" hidden>
    <div class="row">
      <span id="da-subject"></span><h2 id="da-heading"></h2><a id="da-edit" target="_blank" rel="noopener"></a><span class="right"><span id="da-allpeople" class="pill" hidden>Subject and all associated acts are people.</span><button id="da-remove" type="button" title="Remove associated_acts from the article" aria-label="Remove the associated_acts parameter">☠️</button></span>
    </div>
    <div id="da-removed" role="status"></div>
    <div id="da-lead"></div>
    <p id="da-params" class="muted"></p>
    <div id="da-entries"></div>
    <div id="da-warning" class="warning" role="status"></div>
    <div class="entry compare">
      <div>
        <div class="bar"><label for="da-current">Current state</label></div><textarea id="da-current" readonly></textarea></div>
      <div>
        <div class="bar"><label for="da-future">Future state</label></div><textarea id="da-future" spellcheck="false"></textarea>
      </div>
      <div id="da-notices" role="status"></div>
      <div class="actions"><button id="da-copy" type="button">Copy</button><span id="da-allpeople2" class="pill" hidden>Subject and all associated acts are people.</span><button id="da-remove2" type="button" title="Remove associated_acts from the article" aria-label="Remove the associated_acts parameter">☠️</button><button id="da-update" type="button">Update</button></div>
      <div class="actions"><button id="da-random2" type="button">Random</button><button id="da-next2" type="button" disabled>Next: finding…</button></div>
      <div id="da-action" role="status"></div>
    </div>
  </section>
  <section class="footer">Review and replace the deprecated <code>associated_acts</code> parameter in musical artist infoboxes. <a href="/wiki/User:Widgetkid/DisassociatedActs">Documentation</a></section>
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
    function acts(raw, keepCommas) {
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
      if (!keepCommas && parts.length === 1 && !clean.startsWith('{{')) {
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

    // Template parser and editing functions, copied from EditFamily.js.
    const EF = (function () {
	// The five fields, in {{Infobox person}} order. rows = height of the text box.
	var FIELDS = [
		{ key: 'spouse', label: 'Spouse(s)', rows: 3 },
		{ key: 'partner', label: 'Partner(s)', rows: 2 },
		{ key: 'children', label: 'Children', rows: 3 },
		{ key: 'parents', label: 'Parents', rows: 3 },
		{ key: 'relatives', label: 'Relatives', rows: 3 }
	];
	// Parameter order, used when inserting new parameters.
	var ORDER = FIELDS.map( function ( f ) { return f.key; } );
	// Module slots that {{Infobox musical artist}} offers.
	var SLOTS = [ 'module', 'module2', 'module3' ];
	// Values starting with one of these are already lists and are saved as typed.
	var LIST_START = /^\{\{\s*(plain ?list|flatlist|hlist|ubl|unbulleted ?list|collapsible list)\s*[|}]/i;

	// Removes HTML comments.
	function noComments( s ) {
		return s.replace( /<!--[\s\S]*?-->/g, '' );
	}

	// True if a value holds nothing but whitespace and comments.
	function isBlank( s ) {
		return !noComments( s || '' ).trim();
	}

	// Returns a same-length copy of the text with the inside of comments, nowiki,
	// pre and ref tags replaced by "x", so their braces and pipes are ignored.
	function mask( text ) {
		return text.replace(
			/<!--[\s\S]*?-->|<(nowiki|pre|math|source|syntaxhighlight)\b[^>]*>[\s\S]*?<\/\1\s*>|<ref\b[^>]*\/>|<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi,
			function ( m ) { return 'x'.repeat( m.length ); }
		);
	}

	// Normalizes a template name for comparison.
	function normName( s ) {
		return noComments( s ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim()
			.replace( /^template\s*:\s*/i, '' ).toLowerCase();
	}

	// Finds every template in the text, with the position of each parameter.
	function parseTemplates( text ) {
		var m = mask( text ), stack = [], found = [], i, two, top, lineStart;
		for ( i = 0; i < m.length; i++ ) {
			two = m.substr( i, 2 );
			top = stack[ stack.length - 1 ];
			lineStart = i === 0 || m[ i - 1 ] === '\n';
			if ( two === '{{' ) {
				stack.push( { type: 't', start: i, pipes: [], eqs: [] } );
				i++;
			} else if ( two === '[[' ) {
				stack.push( { type: 'l' } );
				i++;
			} else if ( two === '{|' && lineStart ) {
				stack.push( { type: 'w' } ); // wikitable
				i++;
			} else if ( two === '|}' && lineStart && top && top.type === 'w' ) {
				stack.pop();
				i++;
			} else if ( two === ']]' && top && top.type === 'l' ) {
				stack.pop();
				i++;
			} else if ( two === '}}' ) {
				// Drop any unclosed links or tables before closing the template.
				while ( stack.length && stack[ stack.length - 1 ].type !== 't' ) {
					stack.pop();
				}
				if ( stack.length ) {
					found.push( finishTemplate( text, stack.pop(), i + 2 ) );
					i++;
				}
			} else if ( top && top.type === 't' && m[ i ] === '|' ) {
				top.pipes.push( i );
			} else if ( top && top.type === 't' && m[ i ] === '=' && top.pipes.length ) {
				// Remember only the first "=" of each parameter.
				if ( top.eqs[ top.pipes.length - 1 ] === undefined ) {
					top.eqs[ top.pipes.length - 1 ] = i;
				}
			}
		}
		// Return in page order.
		return found.sort( function ( a, b ) { return a.start - b.start; } );
	}

	// Turns a raw parser frame into a template object.
	function finishTemplate( text, frame, end ) {
		var close = end - 2;
		var nameEnd = frame.pipes.length ? frame.pipes[ 0 ] : close;
		var params = frame.pipes.map( function ( pipe, n ) {
			var segEnd = n + 1 < frame.pipes.length ? frame.pipes[ n + 1 ] : close;
			var eq = frame.eqs[ n ];
			var valueStart = eq === undefined ? pipe + 1 : eq + 1;
			return {
				name: eq === undefined ? null : noComments( text.slice( pipe + 1, eq ) ).trim(),
				pipe: pipe,
				valueStart: valueStart,
				end: segEnd,
				value: text.slice( valueStart, segEnd )
			};
		} );
		return { name: normName( text.slice( frame.start + 2, nameEnd ) ), start: frame.start, end: end, params: params };
	}

	// All parameters of a template matching a name (spouse/partner also match the plural).
	function paramsNamed( tpl, key ) {
		var names = key === 'spouse' || key === 'partner' ? [ key, key + 's' ] : [ key ];
		return tpl ? tpl.params.filter( function ( p ) { return names.indexOf( p.name ) !== -1; } ) : [];
	}

	// The parameter MediaWiki would use: the last non-blank one, else the last one.
	function getParam( tpl, key ) {
		var all = paramsNamed( tpl, key );
		var filled = all.filter( function ( p ) { return !isBlank( p.value ); } );
		return filled.pop() || all.pop() || null;
	}

	// Splits text at newlines and <br> tags that are not inside a template, link or ref.
	function splitTop( s, useBr ) {
		var m = mask( s ), depth = 0, parts = [], last = 0, i, br;
		for ( i = 0; i < m.length; i++ ) {
			if ( m.substr( i, 2 ) === '{{' || m.substr( i, 2 ) === '[[' ) {
				depth++;
				i++;
			} else if ( m.substr( i, 2 ) === '}}' || m.substr( i, 2 ) === ']]' ) {
				depth--;
				i++;
			} else if ( depth <= 0 ) {
				br = useBr && /^<br\s*\/?\s*>/i.exec( m.slice( i, i + 8 ) );
				if ( br || m[ i ] === '\n' ) {
					parts.push( s.slice( last, i ) );
					i += br ? br[ 0 ].length - 1 : 0;
					last = i + 1;
				}
			}
		}
		parts.push( s.slice( last ) );
		return parts;
	}

	// Converts a parameter value into the one-entry-per-line text shown in the dialog.
	function toEditable( raw ) {
		var s = ( raw || '' ).trim(), outer, items, named, m;
		if ( isBlank( s ) ) {
			return '';
		}
		// Unwrap the {{Plainlist}} ... {{Endplainlist}} form.
		m = /^\{\{\s*plain ?list\s*\}\}([\s\S]*)\{\{\s*end ?plain ?list\s*\}\}$/i.exec( s );
		if ( m ) {
			s = m[ 1 ].trim();
		}
		// Unwrap a list template only if it spans the whole value.
		outer = parseTemplates( s )[ 0 ];
		if ( outer && outer.start === 0 && outer.end === s.length ) {
			named = outer.params.some( function ( p ) { return p.name !== null; } );
			if ( /^(plain ?list|ubl|unbulleted ?list)$/.test( outer.name ) && !named ) {
				items = outer.params.map( function ( p ) { return p.value.trim(); } );
				s = items.join( '\n' );
			}
		}
		// One entry per line, without the leading bullet.
		return splitTop( s, true ).map( function ( line ) {
			return line.trim().replace( /^\*(?!\*)\s*/, '' ).replace( /\s*\n\s*/g, ' ' );
		} ).filter( Boolean ).join( '\n' );
	}

	// Converts the dialog text back into a parameter value.
	function serialize( input ) {
		var s = input.trim(), outer, items;
		if ( !s ) {
			return '';
		}
		// A list template typed by the user is kept as it is.
		outer = parseTemplates( s )[ 0 ];
		if ( LIST_START.test( s ) && outer && outer.start === 0 && outer.end === s.length ) {
			return s;
		}
		// Trim each entry and discard blank ones.
		items = splitTop( s, false ).map( function ( x ) { return x.trim(); } ).filter( Boolean );
		if ( items.length === 1 ) {
			return items[ 0 ].replace( /^\*\s*/, '' );
		}
		return '{{Plainlist|\n' + items.map( function ( x ) {
			return x.charAt( 0 ) === '*' ? x : '* ' + x;
		} ).join( '\n' ) + '\n}}';
	}

	// Locates the infoboxes and reads the current value of all five fields.
	// names = { artist: [...], person: [...] } lower-case template names and redirects.
	function analyze( text, names ) {
		var all = parseTemplates( text );
		var isArtist = function ( t ) { return names.artist.indexOf( t.name ) !== -1; };
		var isPerson = function ( t ) { return names.person.indexOf( t.name ) !== -1; };
		var artist = all.filter( isArtist )[ 0 ];
		if ( !artist ) {
			return null;
		}
		// True if template t sits inside a moduleN parameter of template host.
		var inModule = function ( t, host ) {
			return host.params.some( function ( p ) {
				return /^module\d*$/.test( p.name ) && t.start >= p.valueStart && t.end <= p.end;
			} );
		};
		var outer = all.filter( function ( t ) { return isPerson( t ) && inModule( artist, t ); } )[ 0 ];
		var embed = outer ? null : all.filter( function ( t ) {
			return isPerson( t ) && inModule( t, artist ) && [ 'embed', 'child' ].some( function ( k ) {
				var p = getParam( t, k );
				return p && /^yes$/i.test( noComments( p.value ).trim() );
			} );
		} )[ 0 ] || null;
		var background = getParam( artist, 'background' );
		var model = {
			text: text,
			host: outer || artist, // main infobox
			embed: embed, // embedded {{Infobox person}}, if any
			reverse: !!outer,
			isGroup: !!background && /group_or_band/i.test( noComments( background.value ) ),
			fields: {}
		};
		ORDER.forEach( function ( key ) {
			var shared = key === 'spouse' || key === 'partner';
			// primary = where the value belongs; secondary = another place it may be now.
			var primary = shared || outer ? model.host : embed;
			var secondary = !shared ? null : ( outer ? artist : embed );
			var a = getParam( primary, key ), b = getParam( secondary, key );
			var aText = toEditable( a && a.value ), bText = toEditable( b && b.value );
			model.fields[ key ] = {
				primary: primary,
				secondary: secondary,
				conflict: !!aText && !!bText && aText !== bText,
				move: !!bText && ( !aText || aText === bText ), // tidy up on save
				initial: aText || bText,
				raw: aText ? a.value.trim() : ( bText ? b.value.trim() : '' )
			};
		} );
		model.hasMotherFather = [ model.host, embed ].some( function ( t ) {
			return [ 'mother', 'father' ].some( function ( k ) {
				var p = getParam( t, k );
				return p && !isBlank( p.value );
			} );
		} );
		return model;
	}

	// Applies { start, end, text } edits to a string.
	function applyEdits( text, edits ) {
		var out = '', cursor = 0;
		edits.forEach( function ( e, n ) { e.seq = n; } );
		edits.sort( function ( a, b ) { return a.start - b.start || a.end - b.end || a.seq - b.seq; } );
		edits.forEach( function ( e ) {
			var before = out + text.slice( cursor, e.start );
			// Start new parameters on their own line.
			if ( e.newLine && !/\n$/.test( before ) ) {
				before += '\n';
			}
			out = before + e.text;
			cursor = e.end;
		} );
		return out + text.slice( cursor );
	}

	// Edit that replaces a parameter's value, keeping its spacing and any comment in a blank value.
	function replaceValue( p, value ) {
		var tail = /\s*$/.exec( p.value )[ 0 ] || '';
		var comment = isBlank( p.value ) && p.value.trim() ? ' ' + p.value.trim() : '';
		return { start: p.valueStart, end: p.end, text: ' ' + value + comment + tail };
	}

	// Edits that set (or, with an empty value, remove) one field of a template.
	function setParam( tpl, key, value ) {
		var existing = getParam( tpl, key ), at = tpl.end - 2, later;
		if ( !value ) {
			// Remove every copy, so an earlier duplicate cannot reappear.
			return paramsNamed( tpl, key ).map( function ( p ) {
				return { start: p.pipe, end: p.end, text: '' };
			} );
		}
		if ( existing ) {
			return [ replaceValue( existing, value ) ];
		}
		// New parameter: place it before the first later family field, or before module/the end.
		later = tpl.params.filter( function ( p ) {
			return ORDER.indexOf( p.name ) > ORDER.indexOf( key ) || /^module\d*$/.test( p.name );
		} )[ 0 ];
		if ( later ) {
			at = later.pipe;
		}
		return [ { start: at, end: at, newLine: true, text: '| ' + key + ' = ' + value + '\n' } ];
	}

	// Produces the new wikitext. values = the dialog text for each field.
	function buildText( model, values ) {
		var edits = [], embedEdits = [], newEmbed = [], emptied = false;
		var text = model.text, host = model.host, embed = model.embed;
		// Sends an edit to the right list, depending on which template it changes.
		var add = function ( tpl, list ) {
			var target = embed && tpl === embed ? embedEdits : edits;
			Array.prototype.push.apply( target, list );
		};

		ORDER.forEach( function ( key ) {
			var f = model.fields[ key ];
			var changed = serialize( values[ key ] ) !== serialize( f.initial );
			// Conflicting fields are never touched; unchanged ones keep their wikitext.
			if ( f.conflict || ( !changed && !f.move ) ) {
				return;
			}
			var value = changed ? serialize( values[ key ] ) : f.raw;
			// Remove the copy in the secondary place.
			if ( f.secondary && paramsNamed( f.secondary, key ).length && ( f.move || changed ) ) {
				add( f.secondary, setParam( f.secondary, key, '' ) );
				emptied = emptied || f.secondary === embed;
			}
			if ( f.primary ) {
				add( f.primary, setParam( f.primary, key, value ) );
				emptied = emptied || ( f.primary === embed && !value );
			} else if ( value ) {
				newEmbed.push( '| ' + key + ' = ' + value + '\n' ); // no embed exists yet
			}
		} );

		// A new embedded {{Infobox person}} is needed.
		if ( newEmbed.length ) {
			var block = '{{Infobox person\n| embed = yes\n' + newEmbed.join( '' ) + '}}';
			var slot = SLOTS.filter( function ( s ) {
				var p = getParam( host, s );
				return !p || isBlank( p.value );
			} )[ 0 ];
			if ( !slot ) {
				throw new Error( 'module, module2 and module3 are all in use. Please add {{Infobox person}} by hand.' );
			}
			var p = getParam( host, slot );
			edits.push( p ? replaceValue( p, block ) :
				{ start: host.end - 2, end: host.end - 2, newLine: true, text: '| ' + slot + ' = ' + block + '\n' } );
		}

		if ( embed && embedEdits.length ) {
			// Apply the changes to the embedded template on its own first.
			var shifted = embedEdits.map( function ( e ) {
				return { start: e.start - embed.start, end: e.end - embed.start, text: e.text, newLine: e.newLine };
			} );
			var result = applyEdits( text.slice( embed.start, embed.end ), shifted );
			var nothingLeft = parseTemplates( result )[ 0 ].params.every( function ( q ) {
				return q.name === 'embed' || q.name === 'child' || isBlank( q.value );
			} );
			if ( emptied && nothingLeft ) {
				// Remove the empty block, and its module parameter if nothing else is in it.
				var holder = host.params.filter( function ( q ) {
					return embed.start >= q.valueStart && embed.end <= q.end;
				} )[ 0 ];
				var rest = text.slice( holder.valueStart, embed.start ) + text.slice( embed.end, holder.end );
				edits.push( rest.trim() ?
					{ start: embed.start, end: embed.end, text: '' } :
					{ start: holder.pipe, end: holder.end, text: '' } );
			} else {
				edits.push( { start: embed.start, end: embed.end, text: result } );
			}
		}
		return applyEdits( text, edits );
	}

		return { noComments, mask, normName, parseTemplates, paramsNamed, getParam, analyze, applyEdits, replaceValue, setParam };
    }());

    const FAMILY = ['spouse', 'partner', 'children', 'parents', 'relatives'];
    const DEST = [...fields, ...FAMILY];
    const SHARED = ['spouse', 'partner'];
    // Which fields each infobox can hold: a = musical artist, o = outer person (reverse layout), e = embedded person.
    const HOLDS = { a: [...fields, ...SHARED], o: FAMILY, e: FAMILY };
    const LABELS = {
      children: 'son,daughter,stepson,stepdaughter,adopted son,adopted daughter',
      parents: 'father,mother,stepfather,stepmother,adoptive father,adoptive mother',
      relatives: 'brother,sister,half-brother,half-sister,grandfather,grandmother,grandson,granddaughter,uncle,aunt,nephew,niece,cousin,brother-in-law,sister-in-law'
    };
    const ENDS = { '': 'Ongoing', 'div.': 'Divorced', 'd.': 'Spouse died', annulled: 'Annulled' };
    const KEPT = '<!-- other parameters are kept -->';

    // Lower-case names of both infobox templates, including redirects.
    let namesPromise;
    const templateNames = () => namesPromise || (namesPromise = api({ action: 'query', titles: 'Template:Infobox musical artist|Template:Infobox person', prop: 'redirects', rdnamespace: '10', rdlimit: 'max' }).then(d => {
      const names = { artist: ['infobox musical artist'], person: ['infobox person'] };
      for (const p of Object.values(d.pages)) (/musical artist/i.test(p.title) ? names.artist : names.person).push(...(p.redirects || []).map(r => EF.normName(r.title)));
      return names
    }).catch(e => { namesPromise = null; throw e }));

    // Finds the infoboxes and reads every relevant value.
    function locate(text, names) {
      const model = EF.analyze(text, names);
      if (!model) throw Error('Musical artist infobox not found');
      const artist = EF.parseTemplates(text).find(t => names.artist.includes(t.name));
      const tpl = { a: artist, o: model.reverse ? model.host : null, e: model.embed };
      const values = { a: {}, o: {}, e: {} };
      const read = (t, f) => { const p = t && EF.getParam(t, f); return p && filled(p.value) ? p.value.trim() : '' };
      for (const b in HOLDS) for (const f of HOLDS[b]) { const v = read(tpl[b], f); if (v) values[b][f] = v }
      const block = model.embed ? text.slice(model.embed.start, model.embed.end) : '';
      const others = !!model.embed && model.embed.params.some(p => !['embed', 'child', ...FAMILY, 'spouses', 'partners'].includes(p.name) && filled(p.value));
      const slot = model.embed && artist.params.find(p => model.embed.start >= p.valueStart && model.embed.end <= p.end);
      return { model, artist, tpl, current: { ...values, reverse: model.reverse, slot: slot ? slot.name : 'module', others, block, assoc: read(artist, 'associated_acts'), motherFather: model.hasMotherFather } }
    }

    // Current or Future state as wikitext.
    function toWikitext(v, withAssoc) {
      const lines = (o, names) => names.filter(f => o[f]).map(f => '| ' + f + ' = ' + o[f] + '\n').join('');
      const artist = (withAssoc && v.assoc ? '| associated_acts = ' + v.assoc + '\n' : '') + lines(v.a, HOLDS.a);
      if (v.reverse) return ('{{Infobox person\n' + lines(v.o, FAMILY) + '| module = {{Infobox musical artist\n| embed = yes\n' + artist + '}}\n}}');
      const embedded = lines(v.e, FAMILY);
      return (artist + (embedded ? '| ' + v.slot + ' = {{Infobox person\n| embed = yes\n' + embedded + (v.others ? KEPT + '\n' : '') + '}}' : '')).trim()
    }

    // Reads the Future state box back; throws a readable error if it is not safe to save.
    function parseState(text, reverse) {
      const source = text.split(KEPT + '\n').join('').split(KEPT).join('').trim();
      const masked = EF.mask(source);
      if (/<!--|<ref\b|<nowiki>/i.test(masked)) throw Error('A comment, reference or nowiki tag is not closed.');
      const open = [];
      for (const [mark] of masked.matchAll(/\{\{|\}\}|\[\[|\]\]/g)) {
        if (mark === '{{' || mark === '[[') open.push(mark);
        else if (open.pop() !== (mark === '}}' ? '{{' : '[[')) throw Error('Unmatched ' + mark)
      }
      if (open.length) throw Error('Unclosed ' + open.pop());
      const out = { a: {}, o: {}, e: {} }, seen = new Set();
      function walk(wikitext, bucket) {
        const t = EF.parseTemplates(wikitext)[0];
        const before = wikitext.slice(2, t.params.length ? t.params[0].pipe : wikitext.length - 2).split('\n').slice(1).join('').trim();
        if (before) throw Error('Each field must start with "|": ' + before.slice(0, 60));
        for (const p of t.params) {
          const name = p.name, value = p.value.trim();
          if (name === 'embed' && /^yes$/i.test(value)) continue;
          if (/^module\d?$/.test(name || '')) {
            const inner = EF.parseTemplates(value)[0], want = reverse ? 'infobox musical artist' : 'infobox person';
            if (!inner || inner.start !== 0 || inner.end !== value.length || inner.name !== want) throw Error(name + ' must contain only {{' + want + '}}.');
            walk(value, reverse ? 'a' : 'e');
            continue
          }
          if (!HOLDS[bucket].includes(name)) throw Error('Unknown parameter: ' + (name || value.slice(0, 60)));
          if (seen.has(bucket + name)) throw Error(name + ' appears twice.');
          seen.add(bucket + name);
          if (value.split('\n').some((line, i) => i && new RegExp('^\\s*(' + DEST.join('|') + ')\\s*=').test(line))) throw Error('A "|" is missing before a field name after ' + name + '.');
          if (value) out[bucket][name] = value
        }
      }
      if (reverse) {
        const t = EF.parseTemplates(source)[0];
        if (source && (!t || t.start !== 0 || t.end !== source.length || t.name !== 'infobox person')) throw Error('Keep the outer {{Infobox person}} block.');
        if (source) walk(source, 'o')
      } else walk('{{x\n' + source + '\n}}', 'a');
      return out
    }

    // Writes the changes into the article, leaving everything else as it was.
    function applyState(text, names, expected, future) {
      const { model, artist, tpl, current } = locate(text, names);
      for (const k of ['a', 'o', 'e', 'assoc', 'block', 'reverse']) {
        if (JSON.stringify(current[k]) !== JSON.stringify(expected[k])) throw Error((k === 'block' ? 'The embedded infobox' : 'The infobox') + ' changed since you loaded the article. Reload it in the dashboard.');
      }
      const edits = [], inner = [], added = [], newEmbed = [];
      let emptied = false;
      for (const b in HOLDS) for (const f of HOLDS[b]) {
        const value = future[b][f] || '';
        if (value === (expected[b][f] || '')) continue;
        const t = tpl[b];
        if (!t) {
          if (b !== 'e' || !value) throw Error('There is no infobox that can hold ' + f + '.');
          newEmbed.push('| ' + f + ' = ' + value + '\n')
        } else if (b === 'a' && value && !EF.getParam(t, f)) added.push('| ' + f + ' = ' + value + '\n');
        else {
          (b === 'e' ? inner : edits).push(...EF.setParam(t, f, value));
          if (b === 'e' && !value) emptied = true
        }
      }
      // New musical artist fields take the place of associated_acts; its trailing comments stay.
      const assoc = EF.getParam(artist, 'associated_acts');
      if (!assoc) throw Error('No associated_acts parameter found.');
      const kept = /(\n[ \t]*<!--(?:(?!-->)[\s\S])*-->[ \t]*)+\s*$/.exec(assoc.value);
      edits.push({ start: assoc.pipe, end: assoc.end, text: added.join('') + (kept ? kept[0].replace(/^\n/, '') : '') });
      const host = model.host, embed = model.embed;
      if (newEmbed.length) {
        const slot = ['module', 'module2', 'module3'].find(s => { const p = EF.getParam(host, s); return !p || !filled(p.value) });
        if (!slot) throw Error('module, module2 and module3 are all in use. Please add {{Infobox person}} by hand.');
        const block = '{{Infobox person\n| embed = yes\n' + newEmbed.join('') + '}}', p = EF.getParam(host, slot);
        edits.push(p ? EF.replaceValue(p, block) : { start: host.end - 2, end: host.end - 2, newLine: true, text: '| ' + slot + ' = ' + block + '\n' })
      }
      if (inner.length) {
        const result = EF.applyEdits(text.slice(embed.start, embed.end), inner.map(e => ({ ...e, start: e.start - embed.start, end: e.end - embed.start })));
        const nothingLeft = EF.parseTemplates(result)[0].params.every(p => p.name === 'embed' || p.name === 'child' || !filled(p.value));
        if (emptied && nothingLeft) {
          const holder = host.params.find(p => embed.start >= p.valueStart && embed.end <= p.end);
          const rest = text.slice(holder.valueStart, embed.start) + text.slice(embed.end, holder.end);
          edits.push(rest.trim() ? { start: embed.start, end: embed.end, text: '' } : { start: holder.pipe, end: holder.end, text: '' })
        } else edits.push({ start: embed.start, end: embed.end, text: result })
      }
      return EF.applyEdits(text, edits)
    }

    // The name inside a list entry, without references, marriage templates, labels or years.
    function core(value) {
      const v = value.replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, '').trim();
      const m = /^\{\{\s*(?:marriage|partner)\s*\|\s*(?:1\s*=\s*)?((?:\[\[[^\]]*\]\]|[^|{}])*)/i.exec(v);
      return (m ? m[1] : v).replace(/\s*\([^()\[\]]*\)\s*$/, '').trim()
    }
    const entriesOf = (value, field) => value ? acts(value, FAMILY.includes(field)) : [];
    const asList = items => items.length > 1 ? '{{Plainlist|\n' + items.map(x => '* ' + x).join('\n') + '\n}}' : items[0] || '';

    // One moved act as it will be written, with its years or relationship label.
    function formatAct(e, field, red, notices) {
      const value = delink(e.value, red);
      const refs = (value.match(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>|\{\{\s*(?:efn|refn|sfn|citation needed|cn)\b[^{}]*\}\}/gi) || []).join('');
      let text = refs ? value.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>|\{\{\s*(?:efn|refn|sfn|citation needed|cn)\b[^{}]*\}\}/gi, '').trim() : value;
      const x = (e.x || {})[field] || {};
      if (SHARED.includes(field)) {
        const { start = '', end = '', reason = '' } = x;
        const bad = [start, end].some(y => y && !/^\d{4}$/.test(y)) || (start && end && end < start);
        if (bad) notices.invalid = e.name + ': use four-digit years, with the end year no earlier than the start year.';
        else if (!start) { if (end || reason) notices.push(e.name + ': with no start year, the end year and reason are ignored.') }
        else if (field === 'partner') text += ' (' + start + '–' + (end || 'present') + ')';
        else text = '{{marriage|' + text + '|' + start + (reason && end ? '|' + end : '') + (reason ? '|end=' + reason : '') + '}}'
      } else if (x.label) text += ' (' + x.label + ')';
      return text + refs
    }

    // Works out the replacement values from the decisions, plus notices and overwrite warnings.
    function futureState(current, entries, red) {
      const future = JSON.parse(JSON.stringify(current)), notices = [], warnings = [];
      future.assoc = '';
      for (const field of DEST) {
        const p = fields.includes(field) ? 'a' : current.reverse ? 'o' : SHARED.includes(field) ? 'a' : 'e';
        const s = SHARED.includes(field) ? (current.reverse ? 'a' : 'e') : null;
        const moved = entries.filter(e => e.decision === field);
        if (moved.length) {
          const main = current[p][field] || '', other = s ? current[s][field] || '' : '';
          const plainList = v => entriesOf(v, field).join('\n');
          const conflict = !!main && !!other && plainList(main) !== plainList(other);
          if (conflict) warnings.push('Different ' + field + ' data exists and will be overwritten. Old values: "' + main + '" and "' + other + '".');
          const items = conflict ? [] : entriesOf(delink(main || other, red), field);
          let changed = conflict || !!other;
          for (const e of moved) {
            const value = formatAct(e, field, red, notices);
            if (items.some(v => sameAct(core(value), core(v), e.health?.redirect))) {
              notices.push((e.name || e.value) + ' is already in ' + field + ', so it was not added again.' + (value !== delink(e.value, red) || /<ref/i.test(value) ? ' Typed years, label or a reference were not applied.' : ''))
            } else { items.push(value); changed = true }
          }
          if (s) delete future[s][field];
          if (changed) future[p][field] = asList(items);
          if (field === 'parents' && current.motherFather) notices.push('This article also uses mother or father. Avoid repeating them in parents.')
        }
        // Red links become plain text in every destination value.
        for (const b in HOLDS) {
          const v = future[b][field];
          if (v && delink(v, red) !== v) future[b][field] = asList(entriesOf(delink(v, red), field))
        }
      }
      return { future, notices, warnings }
    }

    function updateFuture() {
      const { future, notices, warnings } = futureState(state.current, state.entries, state.red);
      state.invalid = notices.invalid || '';
      state.warnings = warnings;
      byId('future').value = toWikitext(future);
      if (state.warning) notices.push(state.warning + ' Red links were not removed.');
      if (state.invalid) notices.unshift(state.invalid);
      byId('notices').textContent = notices.map(n => '⚠️ ' + n).join('\n');
      byId('action').textContent = '';
      const deleting = state.entries.filter(e => e.decision === 'delete').length;
      const text = [...warnings, ...(deleting ? [deleting + ' of ' + state.entries.length + ' acts set to Delete: Update will remove them from the article.'] : [])];
      byId('warning').hidden = !text.length;
      byId('warning').textContent = text.map(t => '⚠️ ' + t).join(' ')
    }

    // The extra inputs shown for a family decision.
    function extras(e) {
      const f = e.decision;
      if (!FAMILY.includes(f)) return '';
      e.x = e.x || {};
      const x = e.x[f] = e.x[f] || { ...(e.pre || {})[f] };
      if (LABELS[f]) return '<label>Relationship <select data-k="label"><option value="">(none)</option>' + LABELS[f].split(',').map(l => '<option' + (x.label === l ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>';
      const year = (k, label, off) => '<label>' + label + ' <input data-k="' + k + '" size="4" maxlength="4" inputmode="numeric" value="' + escape(off ? '' : x[k] || '') + '"' + (off ? ' disabled' : '') + '></label>';
      return year('start', 'Start year') + year('end', 'End year', f === 'spouse' && !x.reason) + (f === 'spouse'
        ? '<label>End reason <select data-k="reason">' + Object.entries(ENDS).map(([v, l]) => '<option value="' + v + '"' + ((x.reason || '') === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' + (x.note ? '<span class="muted">' + escape(x.note) + '</span>' : '')
        : '<span class="muted">Leave the end year blank only if ongoing.</span>')
    }

    // The grouped Decision list.
    function options(e, subject) {
      const usual = { Person: fields.slice(0, 2), Group: fields.slice(2) }[subject.type] || fields;
      const group = subject.type === 'Group' || e.type.type === 'Group';
      return '<option value="delete">Delete</option>' + [['Membership', fields.slice(0, 2)], ['Spinoffs', fields.slice(2)], ['Family', FAMILY]].map(([label, list]) => '<optgroup label="' + label + '">' + list.map(f => '<option value="' + f + '"' + (e.decision === f ? ' selected' : '') + '>Move to ' + f + ((FAMILY.includes(f) ? group : !usual.includes(f)) ? ' (unusual)' : '') + '</option>').join('') + '</optgroup>').join('')
    }

    // Fills spouse and partner years from the subject's Wikidata item, when it names the act.
    async function prefill(entries, subjectItem) {
      if (!subjectItem) return;
      try {
        const claims = (await api({ action: 'wbgetentities', ids: subjectItem, props: 'claims' }, 'www.wikidata.org')).entities[subjectItem].claims || {};
        for (const e of entries) for (const [field, prop] of [['spouse', 'P26'], ['partner', 'P451']]) {
          const st = (claims[prop] || []).find(c => e.health?.item && c.mainsnak.datavalue?.value.id === e.health.item);
          if (!st) continue;
          const q = id => st.qualifiers?.[id]?.[0]?.datavalue?.value;
          const year = id => /^[+-](\d{4})/.exec(q(id)?.time || '')?.[1] || '';
          const pre = { start: year('P580'), end: year('P582') };
          const cause = field === 'spouse' && q('P1534')?.id;
          if (cause) {
            const label = (await api({ action: 'wbgetentities', ids: cause, props: 'labels', languages: 'en' }, 'www.wikidata.org')).entities[cause].labels?.en?.value || '';
            pre.reason = /divorce/i.test(label) ? 'div.' : /death/i.test(label) ? 'd.' : /annul/i.test(label) ? 'annulled' : '';
            if (!pre.reason) pre.note = 'Wikidata end cause "' + label + '" has no match. Choose the reason.'
          }
          (e.pre = e.pre || {})[field] = pre
        }
      } catch (e) {}
    }

    // Preselects a decision, using only what an infobox states outright.
    function suggest(entry, subject, title, current, actText) {
      const has = (v, f) => entriesOf(v, f).some(x => sameAct(core(entry.value), core(x), entry.health?.redirect));
      const present = DEST.find(f => ['a', 'o', 'e'].some(b => current[b][f] && has(current[b][f], f)));
      if (present) return { decision: 'delete', reason: 'Already in ' + present + '.' };
      const found = [];
      if (actText && !entry.health?.redirect) {
        const boxes = EF.parseTemplates(actText).filter(t => t.name.startsWith('infobox'));
        const rule = (param, decision, type) => {
          if (type && subject.type !== type) return;
          const listed = boxes.some(t => { const p = EF.getParam(t, param); return p && listsSubject(p.value, title, FAMILY.includes(decision)) });
          if (listed) found.push({ decision, reason: entry.name + ' lists ' + baseName(title) + ' in ' + param + '.' })
        };
        rule('current_members', 'current_member_of', 'Person');
        rule('past_members', 'past_member_of', 'Person');
        rule('spinoff_of', 'spinoffs', 'Group');
        rule('spinoffs', 'spinoff_of', 'Group');
        rule('spouse', 'spouse');
        rule('partner', 'partner');
        rule('children', 'parents');
        for (const param of ['parents', 'mother', 'father']) rule(param, 'children');
        rule('relatives', 'relatives')
      }
      if (new Set(found.map(f => f.decision)).size > 1) return { decision: 'delete', reason: 'Conflicting evidence, left on Delete.' };
      if (found.length) return found[0];
      return { decision: 'delete', reason: subject.type === 'Person' && entry.type.type === 'Person' && !entry.health?.redirect ? 'Both are people.' : 'No evidence found.' }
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

    const CATEGORY = 'Category:Pages using infobox musical artist with associated acts';
    const baseName = title => title.replace(/\s*\([^)]*\)$/, '');

    // How often the subject's name appears in an act's article, ignoring references and comments.
    function countMentions(text, name) {
      const clean = text.replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/gi, ' ');
      const pattern = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return (clean.match(new RegExp('(?<![\\p{L}\\p{N}])' + pattern + '(?![\\p{L}\\p{N}])', 'giu')) || []).length
    }

    // Does an infobox list name the subject, by link to its article or by exact unlinked name?
    function listsSubject(value, title, family) {
      const tidy = x => { const t = x.replaceAll('_', ' ').split('#')[0].trim(); return t.charAt(0).toUpperCase() + t.slice(1) };
      return acts(filled(value) ? value : '', family).some(x => {
        const v = core(x), link = linkTarget(bare(v));
        return link ? tidy(link) === tidy(title) : plain(bare(v)) === baseName(title)
      })
    }

    // The lead as Wikipedia renders it, reduced to text, bold, italics and links.
    async function fetchLead(revision) {
      const q = new URLSearchParams({ action: 'parse', oldid: revision, prop: 'text', section: '0', disableeditsection: '1', format: 'json', formatversion: '2', origin: '*' });
      try {
        const r = await fetch('https://en.wikipedia.org/w/api.php?' + q);
        const doc = new DOMParser().parseFromString((await r.json()).parse.text, 'text/html');
        doc.querySelectorAll('sup.reference, style, script, .noprint, .mw-empty-elt, [style*="display:none"], [style*="display: none"]').forEach(x => x.remove());
        const clean = node => {
          if (node.nodeType === 3) return escape(node.nodeValue);
          const tag = node.nodeName.toLowerCase(), inner = [...node.childNodes].map(clean).join('');
          if (tag === 'b' || tag === 'i') return '<' + tag + '>' + inner + '</' + tag + '>';
          const href = tag === 'a' ? node.getAttribute('href') || '' : '';
          if (!href || href.startsWith('#')) return inner;
          const url = new URL(href, 'https://en.wikipedia.org');
          if (url.protocol !== 'https:') return inner;
          return '<a target="_blank" rel="noopener"' + (node.classList.contains('new') ? ' class="new"' : '') + ' href="' + escape(url.href) + '">' + inner + '</a>'
        };
        return [...doc.querySelectorAll('.mw-parser-output > p')].filter(p => p.textContent.trim()).map(clean)
      } catch (e) {
        return []
      }
    }

    // Main analysis: reads the infobox, extracts acts and checks links and types. Draws nothing, so it can run ahead.
    async function analyze(text, title, revision) {
      const names = await templateNames();
      const { artist, current } = locate(text, names);
      const box = { start: artist.start, end: artist.end, text: text.slice(artist.start, artist.end) },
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
      const present = ['a', 'o', 'e'].flatMap(b => Object.values(current[b]).flatMap(linksIn));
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
      // Read each act's article for the mention count and the preselect rules.
      const pageOf = e => e.health && !e.health.missing && !e.health.disambiguation ? e.health.title : '';
      let pages = {};
      try {
        for (const b of batches([...new Set(entries.map(pageOf).filter(Boolean))])) {
          Object.assign(pages, (await api({ action: 'query', titles: b.join('|'), prop: 'revisions', rvprop: 'content', rvslots: 'main' })).pages)
        }
      } catch (e) { pages = {} }
      for (const e of entries) {
        const actText = pages[pageOf(e)]?.revisions?.[0].slots.main.content;
        e.count = actText && title ? countMentions(actText, baseName(title)) : null;
        Object.assign(e, suggest(e, subject, title, current, actText));
        if (pageOf(e) && !actText) e.reason += ' The act’s article could not be checked.'
      }
      const red = new Set(Object.keys(found).filter(t => found[t].missing && !found[t].redirect));
      await prefill(entries, found[title]?.item);
      const lead = await fetchLead(revision);
      return { text, title, revision, raw, params, current, names, entries, subject, warning, red, lead }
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
      return '<a' + (e.health?.missing ? ' class="new"' : '') + ' target="_blank" rel="noopener" href="' + url + '" title="' + escape(e.target) + '">' + escape(e.name || e.value) + ' ↗</a>'
    }

    // Draws an analyzed article.
    function render(data) {
      const { title, revision, entries, subject, params, raw } = data;
      state = { title, revision, entries, subject, params, current: data.current, names: data.names, red: data.red, warning: data.warning };
      byId('remove').disabled = byId('remove2').disabled = false;
      byId('update').disabled = false;
      byId('removed').textContent = '';
      byId('results').hidden = false;
      byId('heading').innerHTML = '<a target="_blank" rel="noopener" href="' + wikiUrl(title) + '">' + escape(title) + ' ↗</a>';
      // action=edit opens the wikitext (source) editor.
      byId('edit').href = 'https://en.wikipedia.org/w/index.php?' + new URLSearchParams({ title, action: 'edit' });
      byId('edit').textContent = 'Edit ↗';
      byId('lead').innerHTML = '<p><b>Lead:</b> ' + (data.lead.length ? data.lead.join('</p><p>') : 'Not available.') + '</p>';
      byId('subject').innerHTML = badge(subject);
      // Shown only when every type is known to be a person.
      byId('allpeople').hidden = !(entries.length && subject.type === 'Person' && entries.every(e => e.type.type === 'Person'));
      byId('allpeople2').hidden = byId('allpeople').hidden;
      // The associated_acts value on one line.
      byId('params').innerHTML = '<b>associated_acts (raw):</b> ' + escape(raw.replace(/\s*\n\s*/g, ' '));
      // One card per act: link, type, flags, mentions, decision menu and notes.
      byId('entries').innerHTML = entries.map(e => '<div class="entry' + (/^(No evidence found\.|Conflicting)/.test(e.reason) ? '' : ' suggested') + '" data-id="' + e.id + '"><div class="act-heading">' + badge(e.type) + ' ' + actName(e) + ' ' + flags(e) + ' <span class="muted">· ' + e.snippets.length + ' mentions found outside infobox</span>' + (e.count === null ? '' : '<span class="muted subject-count">' + e.count + (e.count === 1 ? ' mention' : ' mentions') + ' of ' + escape(baseName(title)) + ' in ' + (e.health.redirect ? escape(e.health.title) : 'this article') + '</span>') + '</div>' + e.snippets.map(s => '<div class="mention"><div class="context">' + highlight(s, e.name) + '</div>' + (title ? '<a class="show-mention" target="_blank" rel="noopener" title="Show in article" aria-label="Show in article" href="' + wikiUrl(title) + '#dafind=' + encodeURIComponent(JSON.stringify([e.name, s])) + '">📑</a>' : '') + '</div>').join('') + '<div class="row"><label>Decision <select class="decision">' + options(e, subject) + '</select></label><span class="' + (e.reason.startsWith('No evidence found.') ? 'muted no-evidence' : 'pill') + '">' + escape(e.reason) + '</span></div><div class="row extra">' + extras(e) + '</div></div>').join('');
      byId('current').value = toWikitext(data.current, true);
      updateFuture();
      byId('status').textContent = entries.length + ' entries extracted. ' + data.warning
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
        render(data);
        lineUp({ title: data.title, text: data.text })
      } catch (e) {
        if (id !== request) return;
        byId('status').textContent = 'Load failed: ' + e.message;
        lineUp({ title })
      }
    }
    const prepare = async title => {
      const page = await fetchPage(title);
      return analyze(page.text, page.title, page.revision)
    };

    // Work queue: "Next" is the article that follows the loaded one in category order.
    let upcoming = null, run = 0;
    const members = params => api({ action: 'query', list: 'categorymembers', cmtitle: CATEGORY, cmnamespace: '0', cmtype: 'page', cmsort: 'sortkey', cmlimit: '50', ...params });

    // Where an article sits in the category. A page no longer listed is placed by its sort key or title.
    async function positionOf(after) {
      const d = await api({ action: 'query', titles: after.title, prop: 'categories', clcategories: CATEGORY, clprop: 'sortkey' });
      const hex = Object.values(d.pages)[0]?.categories?.[0]?.sortkey;
      if (hex) return { cmstarthexsortkey: hex };
      const sort = /\{\{\s*DEFAULTSORT\s*:\s*([^}|]+)/i.exec(after.text || '');
      return { cmstartsortkeyprefix: sort ? sort[1].trim() : after.title }
    }

    // Keeps the top and bottom Next buttons alike.
    const setNext = (label, disabled) => ['next', 'next2'].forEach(id => {
      byId(id).textContent = label;
      byId(id).disabled = disabled
    });

    // Finds and preloads the following article, skipping any without the parameter.
    async function lineUp(after) {
      const id = ++run;
      upcoming = null;
      setNext('Next: finding…', true);
      try {
        const start = after ? await positionOf(after) : {};
        let more = {}, first = true;
        do {
          const d = await members({ ...start, ...more });
          if (id !== run) return;
          let titles = d.members.map(m => m.title);
          // Drop the loaded article and anything listed ahead of it with the same sort key.
          if (first && after) titles = titles.slice(titles.indexOf(after.title) + 1);
          first = false;
          for (const title of titles) {
            const promise = prepare(title);
            try { await promise } catch (e) {
              if (e.skip) continue
            }
            if (id !== run) return;
            upcoming = { title, after, promise };
            setNext('Next: ' + title, false);
            return
          }
          more = d.next
        } while (more);
        setNext('Queue finished', true)
      } catch (e) {
        if (id !== run) return;
        upcoming = null;
        setNext('Retry queue', false);
        byId('next').onretry = after;
        byId('status').textContent = 'Queue failed: ' + e.message
      }
    }
    // "Next" button: show the preloaded article.
    byId('next').onclick = () => {
      if (!upcoming) return lineUp(byId('next').onretry);
      const { title, promise } = upcoming;
      setNext('Next: finding…', true);
      show(promise, title)
    };
    // The bottom Next button also returns to the top of the tool.
    byId('next2').onclick = () => {
      byId('app').scrollIntoView();
      byId('next').onclick()
    };
    const setRandom = disabled => ['random', 'random2'].forEach(id => byId(id).disabled = disabled);
    // The bottom Random button also returns to the top of the tool.
    byId('random2').onclick = () => {
      byId('app').scrollIntoView();
      byId('random').onclick()
    };
    // "Random" button: jump to a random point in the category.
    byId('random').onclick = async () => {
      const before = request, current = byId('title').value.trim();
      const letter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
      setRandom(true);
      byId('status').textContent = 'Finding a random article…';
      try {
        for (let attempt = 0; attempt < 10; attempt++) {
          let d = await members({ cmstartsortkeyprefix: letter() + letter() });
          if (!d.members.length) d = await members({});
          const titles = d.members.map(m => m.title).filter(t => t !== current);
          if (!titles.length) continue;
          const title = titles[Math.floor(Math.random() * titles.length)], promise = prepare(title);
          try { await promise } catch (e) {
            if (e.skip) continue
          }
          // Something else was loaded while we were looking.
          if (request !== before) return;
          return show(promise, title)
        }
        byId('status').textContent = 'No random article found. Try again.'
      } catch (e) {
        byId('status').textContent = 'Random failed: ' + e.message
      } finally {
        setRandom(false)
      }
    };
    // Enter in the Article box does the same as the Load button.
    byId('title').onkeydown = event => {
      if (event.key === 'Enter' && !event.isComposing) byId('load').click()
    };
    // "Load from Wikipedia" button.
    byId('load').onclick = () => {
      const title = byId('title').value.trim();
      if (!title) { byId('status').textContent = 'Enter an article title'; return }
      show(prepare(title), title)
    };
    // Start with no article shown; get the first one in the category ready.
    byId('title').value = '';
    lineUp(null);
    // Saves under your account after confirmation. No job = remove associated_acts; a job = apply Future state.
    function save(job, boxId) {
      const article = state, title = article.title, box = byId(boxId);
      const busy = on => { if (state === article) byId('remove').disabled = byId('remove2').disabled = byId('update').disabled = on };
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
        const after = job ? applyState(before, job.names, job.expected, job.future) : removeActs(before);
        const block = (label, value) => [$('<p>').text(label), $('<pre>').css('white-space', 'pre-wrap').text(value || '(none)')];
        const message = $('<div>').append($('<p>').text('Publish this change to "' + title + '"?'));
        if (job) {
          for (const w of job.warnings) message.append($('<p>').css('font-weight', 'bold').text('⚠️ ' + w));
          message.append(block('Before:', toWikitext(job.expected, true)), block('After:', toWikitext({ ...job.expected, ...job.future, assoc: '' })))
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
            summary: (job && job.moved
              ? 'Moved deprecated associated_acts values to current infobox parameters'
              : 'Removed deprecated associated_acts infobox parameter') + ' using [[User:Widgetkid/DisassociatedActs|DisassociatedActs]]',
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
    byId('remove2').onclick = () => save(null, 'action');
    // Update button: check the box, then save it over the values that were loaded.
    byId('update').onclick = () => {
      let future;
      if (state.invalid) { byId('action').textContent = '❌ Not saved: ' + state.invalid; return }
      try { future = parseState(byId('future').value, state.current.reverse) } catch (e) { byId('action').textContent = '❌ Not saved: ' + e.message; return }
      save({ expected: state.current, future, names: state.names, warnings: state.warnings, moved: state.entries.some(e => e.decision !== 'delete') }, 'action')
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
      const card = event.target.closest('.entry'), e = state.entries.find(x => x.id === Number(card.dataset.id));
      const key = event.target.dataset?.k;
      if (key) e.x[e.decision][key] = event.target.value.trim();
      else e.decision = event.target.value;
      // Redraw the extra inputs only when their layout changes, so typing years keeps focus.
      if (!key || key === 'reason') card.querySelector('.extra').innerHTML = extras(e);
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
  }

  // Article pages opened from a "Show in article" link: highlight the name and scroll to that passage.
  function showMention() {
    let name, snippet;
    try { [name, snippet] = JSON.parse(decodeURIComponent(location.hash.slice('#dafind='.length))) } catch (e) { return }
    const root = document.querySelector('#mw-content-text');
    if (!root || !name) return;
    // Gather the visible text outside the infobox, remembering where each piece sits.
    const walker = document.createTreeWalker(root, 4);
    const nodes = [];
    let text = '';
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('.infobox, style, script')) continue;
      nodes.push({ node, start: text.length });
      text += node.nodeValue
    }
    const lower = text.toLowerCase(), needle = name.toLowerCase(), hits = [];
    for (let at = lower.indexOf(needle); at >= 0; at = lower.indexOf(needle, at + needle.length)) hits.push(at);
    if (!hits.length) return mw.notify('"' + name + '" is not visible in the article text. It may only be in the wikitext.');
    // The wikitext differs from the page, so pick the mention sharing the most nearby words.
    const words = s => new Set(s.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || []);
    const wanted = words(snippet);
    // Words closer to the name count for more.
    const score = at => {
      const from = Math.max(0, at - 150);
      let total = 0;
      for (const m of text.slice(from, at + needle.length + 180).toLowerCase().matchAll(/[\p{L}\p{N}]{4,}/gu)) {
        if (wanted.has(m[0])) total += 1 / (1 + Math.abs(from + m.index - at) / 40)
      }
      return total
    };
    const best = hits.reduce((a, b) => score(b) > score(a) ? b : a);
    let target;
    // Work from the end so earlier positions stay valid while text is split.
    for (let n = nodes.length - 1; n >= 0; n--) {
      const { node, start } = nodes[n], length = node.nodeValue.length;
      for (let h = hits.length - 1; h >= 0; h--) {
        const from = Math.max(0, hits[h] - start), to = Math.min(length, hits[h] + needle.length - start);
        if (from >= to) continue;
        const part = node.splitText(from);
        part.splitText(to - from);
        const mark = document.createElement('mark');
        mark.style.cssText = hits[h] === best ? 'background:#ff9f1c;color:#111;outline:3px solid #ff9f1c' : 'background:#ffe18a;color:#111';
        part.replaceWith(mark);
        mark.append(part);
        if (hits[h] === best) target = mark
      }
    }
    target?.scrollIntoView({ block: 'center' })
  }

  mw.loader.using(['mediawiki.api', 'mediawiki.util', 'oojs-ui-windows']).then(() => {
    if (mw.config.get('wgAction') === 'view' && location.hash.startsWith('#dafind=')) $(showMention);
    mw.util.addPortletLink('p-tb', mw.util.getUrl(PAGE), 'DisassociatedActs', 't-disassociatedacts');
    if (mw.config.get('wgCanonicalSpecialPageName') === 'Blankpage' && mw.config.get('wgTitle').endsWith('/DisassociatedActs')) $(start);
  });
}());
// </nowiki>
