/**
 * DisassociatedActs.js
 * Companion user script for DisassociatedActs.html. It acts when an article is opened with:
 *   ?disassociate=1       remove the deprecated associated_acts parameter
 *   ?disassociate=update  replace the infobox fields with the dashboard's Future state
 * Either way it asks for confirmation, saves, and reports back to the dashboard.
 * Your watchlist setting for the article is left unchanged.
 *
 * split(), infobox() and parseFuture() are duplicated in DisassociatedActs.html:
 * change both files together.
 */
(function() {
	// Strict mode catches common coding mistakes.
	'use strict';
	// Do nothing unless the dashboard requested it and the page is being viewed.
	var mode = (/[?&]disassociate=(1|update)(&|$)/.exec(location.search) || [])[1];
	if (!mode || mw.config.get('wgAction') !== 'view') return;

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

	// removeActs(text): returns the wikitext with associated_acts removed; throws if it is absent.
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

	// Wait for the MediaWiki API and dialog libraries.
	mw.loader.using(['mediawiki.api', 'oojs-ui-windows']).then(function() {
		// Article title, and the dashboard tab that opened this one (if any).
		var title = mw.config.get('wgPageName').replace(/_/g, ' ');
		var opener = window.opener;

		// report(): shows a notice here and sends the result to the dashboard.
		function report(ok, message, revid) {
			var content = $('<span>').text((ok ? '✅ ' : '❌ ') + message + ' ');
			if (revid) content.append($('<a>').attr('href', mw.util.getUrl('Special:Diff/' + revid)).text('View diff'));
			mw.notify(content, {
				autoHide: false,
				type: ok ? 'success' : 'error'
			});
			// The dashboard is a local file with no web origin, so the target must be "*". Only public details are sent.
			if (opener) opener.postMessage({
				source: 'DisassociatedActs',
				title: title,
				ok: ok,
				message: message,
				revid: revid || null
			}, '*');
		}
		// Remove the flag so reloading the page doesn't ask again
		var url = new URL(location.href);
		url.searchParams.delete('disassociate');
		history.replaceState(null, '', url);

		// Never save while logged out.
		if (!mw.config.get('wgUserName')) return report(false, 'Not saved: you are not logged in.');

		// Fetch the latest wikitext, edit it, and save with edit-conflict protection.
		function save(job) {
		new mw.Api().edit(title, function(revision) {
			var before = revision.content,
				after = job ? applyFields(before, job.expected, job.future) : removeActs(before);
			// Confirmation dialog: before and after for Update, or the removed wikitext.
			var pre = function(label, value) {
				return [$('<p>').text(label), $('<pre>').css('white-space', 'pre-wrap').text(value || '(none)')];
			};
			var message = $('<div>').append($('<p>').text('Publish this change to "' + title + '"?'));
			if (job) {
				var list = function(values, names) {
					return names.filter(function(n) { return filled(values[n]); }).map(function(n) { return '| ' + n + ' = ' + values[n]; }).join('\n');
				};
				var names = ['current_member_of', 'past_member_of', 'spinoff_of', 'spinoffs'];
				message.append(pre('Before:', list(job.expected, ['associated_acts'].concat(names))), pre('After:', list(job.future, names)));
			} else {
				var start = 0, end = 0;
				while (start < after.length && before[start] === after[start]) start++;
				while (end < after.length - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
				message.append(pre('Remove:', before.slice(start, before.length - end)));
			}
			// Cancel stops the save. OK returns the edit: assert blocks logged-out saves; nochange keeps watch status.
			return OO.ui.confirm(message, { size: 'large' }).then(function(yes) {
				if (!yes) return $.Deferred().reject('cancelled').promise();
				return {
					text: after,
					summary: job ? 'Replaced deprecated associated_acts infobox parameter' : 'Removed deprecated associated_acts infobox parameter',
					assert: 'user',
					watchlist: 'nochange'
				};
			});
		// Report success or failure.
		}).then(function(result) {
			report(true, job ? 'Saved: infobox updated.' : 'Saved: associated_acts removed.', result.newrevid);
			// Give the success notice a moment, then reload to show the saved page.
			setTimeout(function() { location.reload(); }, 3500);
		}, function(code, data) {
			var detail = code && code.message || data && data.error && data.error.info || code;
			report(false, 'Not saved: ' + detail);
		});
	}

		if (mode === '1') return save(null);
		// Update: tell the dashboard this tab is ready, then wait for the Future state.
		if (!opener) return report(false, 'Not saved: use the Update button in the dashboard.');
		var received = false;
		window.addEventListener('message', function(e) {
			var d = e.data;
			if (received || e.source !== opener || !d || d.source !== 'DisassociatedActs' || d.type !== 'update' || d.title !== title) return;
			received = true;
			try {
				// Re-check the values so only the four destination fields can be written.
				var text = Object.keys(d.future).map(function(n) { return '| ' + n + ' = ' + d.future[n]; }).join('\n');
				save({ expected: d.expected, future: parseFuture(text) });
			} catch (error) {
				report(false, 'Not saved: ' + error.message);
			}
		});
		opener.postMessage({ source: 'DisassociatedActs', type: 'ready', title: title }, '*');
	});
}());
