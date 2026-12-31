/**
 * EditFamily.js
 * Adds or updates spouse, partner, children, parents and relatives on articles
 * that use {{Infobox musical artist}}.
 * Documentation: [[User:Widgetkid/EditFamily]]
 *
 * Where values are saved:
 *  - Usual layout: spouse and partner go in {{Infobox musical artist}} itself;
 *    children, parents and relatives go in an embedded {{Infobox person|embed=yes}}.
 *  - Reverse layout ({{Infobox musical artist}} is a module of {{Infobox person}}):
 *    all five go in the outer {{Infobox person}}.
 */
// <nowiki>
( function () {
	'use strict';

	// Run only on ordinary views of articles (main namespace).
	if ( mw.config.get( 'wgNamespaceNumber' ) !== 0 || mw.config.get( 'wgAction' ) !== 'view' ) {
		return;
	}

	/* BEGIN PARSER (pure text functions, no page access) */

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

	/* END PARSER */

	var PAGE = mw.config.get( 'wgPageName' ); // full title of this article
	var SUMMARY = 'Added/updated family details via [[User:Widgetkid/EditFamily.js|EditFamily]]';

	// Creates the dialog class and opens it. Called after OOUI has loaded.
	function openDialog() {
		// API object that asks for readable error messages.
		var api = new mw.Api( { parameters: {
			formatversion: 2,
			errorformat: 'html',
			errorlang: mw.config.get( 'wgUserLanguage' ),
			errorsuselocal: true
		} } );

		// Returns lower-case names of two templates and all of their redirects.
		function getTemplateNames() {
			return api.get( {
				action: 'query',
				titles: 'Template:Infobox musical artist|Template:Infobox person',
				prop: 'redirects',
				rdnamespace: 10,
				rdlimit: 'max'
			} ).then( function ( data ) {
				var names = { artist: [ 'infobox musical artist' ], person: [ 'infobox person' ] };
				data.query.pages.forEach( function ( page ) {
					var list = /musical artist/i.test( page.title ) ? names.artist : names.person;
					( page.redirects || [] ).forEach( function ( r ) { list.push( normName( r.title ) ); } );
				} );
				return names;
			} );
		}

		// Fetches the latest wikitext plus the details needed to detect edit conflicts.
		function getPage() {
			return api.get( {
				action: 'query',
				titles: PAGE,
				prop: 'revisions',
				rvprop: 'ids|timestamp|content',
				rvslots: 'main',
				curtimestamp: true
			} ).then( function ( data ) {
				var rev = data.query.pages[ 0 ].revisions[ 0 ];
				return { text: rev.slots.main.content, revid: rev.revid, time: rev.timestamp, now: data.curtimestamp };
			} );
		}

		function EditFamilyDialog( config ) {
			EditFamilyDialog.super.call( this, config );
		}
		OO.inheritClass( EditFamilyDialog, OO.ui.ProcessDialog );

		// Dialog name, title and the two buttons.
		EditFamilyDialog.static.name = 'EditFamilyDialog';
		EditFamilyDialog.static.title = 'Edit Family';
		EditFamilyDialog.static.actions = [
			{ action: 'save', label: 'Save', flags: [ 'primary', 'progressive' ] },
			{ action: 'cancel', label: 'Cancel', flags: [ 'safe', 'close' ] }
		];

		// Builds the form once.
		EditFamilyDialog.prototype.initialize = function () {
			var dialog = this;
			EditFamilyDialog.super.prototype.initialize.apply( this, arguments );
			this.panel = new OO.ui.PanelLayout( { padded: true, expanded: false } );
			this.notices = $( '<div>' ); // warnings and errors appear here
			this.panel.$element.append( this.notices, $( '<p>' ).text(
				'Enter one entry per line. Two or more lines are formatted with {{Plainlist}}.' ) );
			this.inputs = {};
			FIELDS.forEach( function ( f ) {
				var input = new OO.ui.MultilineTextInputWidget( { rows: f.rows } );
				var config = { label: f.label + ' (' + f.key + ')', align: 'top' };
				// Syntax help under the spouse box.
				if ( f.key === 'spouse' ) {
					config.help = new OO.ui.HtmlSnippet( [
						[ 'Ongoing marriage', '{{marriage|Name|YYYY}}' ],
						[ 'Ended by divorce', '{{marriage|Name|YYYY|YYYY|end=div.}} (or end=divorced)' ],
						[ 'Ended by death of spouse', '{{marriage|Name|YYYY|YYYY|end=d.}} (or end=died)' ],
						[ 'Other reason', '{{marriage|Name|YYYY|YYYY|end=annulled}}' ]
					].map( function ( row ) {
						return mw.html.escape( row[ 0 ] + ': ' + row[ 1 ] );
					} ).join( '<br>' ) );
					config.helpInline = true;
				}
				dialog.inputs[ f.key ] = input;
				dialog.panel.$element.append( new OO.ui.FieldLayout( input, config ).$element );
			} );
			this.$body.append( this.panel.$element );
		};

		// Adds a message box above the fields.
		EditFamilyDialog.prototype.notice = function ( type, message ) {
			this.notices.append( new OO.ui.MessageWidget( { type: type, label: message } ).$element );
		};

		// Turns Save on or off.
		EditFamilyDialog.prototype.setCanSave = function ( can ) {
			this.canSave = can;
			this.actions.setAbilities( { save: can } );
		};

		// Reads the article and fills the form.
		EditFamilyDialog.prototype.load = function () {
			var dialog = this;
			this.setCanSave( false );
			this.notices.empty();
			return $.when( getTemplateNames(), getPage() ).then( function ( names, page ) {
				var model = analyze( page.text, names );
				dialog.page = page;
				dialog.model = model;
				if ( !model ) {
					dialog.notice( 'error', '{{Infobox musical artist}} was not found in this article, so nothing can be saved.' );
				} else {
					ORDER.forEach( function ( key ) {
						var field = model.fields[ key ];
						dialog.inputs[ key ].setValue( field.initial ).setDisabled( field.conflict );
						if ( field.conflict ) {
							dialog.notice( 'warning', 'The two infoboxes hold different values for "' + key +
								'". This field is locked; please fix it by hand.' );
						}
					} );
					if ( model.isGroup ) {
						dialog.notice( 'warning', 'This infobox is for a group or band. Family details normally apply only to individuals.' );
					}
					if ( model.hasMotherFather ) {
						dialog.notice( 'warning', 'This article also uses mother or father. Avoid repeating them in Parents.' );
					}
					dialog.setCanSave( true );
				}
				dialog.updateSize();
			} );
		};

		// Each time the dialog opens: empty the boxes and load fresh text.
		EditFamilyDialog.prototype.getSetupProcess = function ( data ) {
			return EditFamilyDialog.super.prototype.getSetupProcess.call( this, data ).next( function () {
				this.setCanSave( false );
			}, this );
		};
		EditFamilyDialog.prototype.getReadyProcess = function ( data ) {
			return EditFamilyDialog.super.prototype.getReadyProcess.call( this, data ).next( function () {
				var dialog = this;
				dialog.pushPending();
				dialog.load().then( null, function () {
					dialog.notice( 'error', 'Could not load the article. Close this dialog and try again.' );
					dialog.updateSize();
				} ).always( function () {
					dialog.popPending();
				} );
			}, this );
		};

		// Saves the new wikitext. Resolves on success, rejects with an OO.ui.Error.
		EditFamilyDialog.prototype.save = function () {
			var dialog = this, done = $.Deferred(), values = {}, newText;
			ORDER.forEach( function ( key ) { values[ key ] = dialog.inputs[ key ].getValue(); } );
			try {
				newText = buildText( this.model, values );
			} catch ( e ) {
				return done.reject( new OO.ui.Error( e.message, { recoverable: true } ) ).promise();
			}
			// Nothing to change: just close.
			if ( newText === this.model.text ) {
				dialog.close();
				return done.resolve().promise();
			}
			api.postWithEditToken( {
				action: 'edit',
				title: PAGE,
				text: newText,
				summary: SUMMARY,
				watchlist: 'nochange', // keep the current watch status
				baserevid: this.page.revid,
				basetimestamp: this.page.time,
				starttimestamp: this.page.now,
				nocreate: true,
				assert: 'user'
			} ).then( function ( data ) {
				if ( !data.edit || data.edit.result !== 'Success' ) {
					// For example, a CAPTCHA request.
					done.reject( new OO.ui.Error( 'The edit was not accepted (it may need a CAPTCHA). Please edit by hand.',
						{ recoverable: true } ) );
					return;
				}
				dialog.close();
				mw.notify( 'Family details saved to infobox. Reloading...', { type: 'success' } );
				setTimeout( function () { location.reload(); }, 3000 );
				done.resolve();
			}, function ( code, data ) {
				if ( code === 'editconflict' ) {
					// Reload the latest text; what was typed is discarded.
					dialog.load().always( function () {
						done.reject( new OO.ui.Error( 'Edit conflict: someone else changed the article. ' +
							'The latest text has been loaded and your changes were discarded.', { recoverable: false } ) );
					} );
					return;
				}
				done.reject( new OO.ui.Error( api.getErrorMessage( data ), { recoverable: true } ) );
			} );
			return done.promise();
		};

		// What the buttons do.
		EditFamilyDialog.prototype.getActionProcess = function ( action ) {
			if ( action === 'save' ) {
				return new OO.ui.Process( this.save, this );
			}
			if ( action === 'cancel' ) {
				return new OO.ui.Process( function () { this.close(); }, this );
			}
			return EditFamilyDialog.super.prototype.getActionProcess.call( this, action );
		};

		// After an error message is dismissed, restore the Save button.
		EditFamilyDialog.prototype.hideErrors = function () {
			EditFamilyDialog.super.prototype.hideErrors.call( this );
			this.setCanSave( this.canSave );
		};

		// Dialog height follows the form.
		EditFamilyDialog.prototype.getBodyHeight = function () {
			return this.panel.$element.outerHeight( true );
		};

		// A new dialog per click, removed from the page after it closes.
		var manager = new OO.ui.WindowManager();
		var dialog = new EditFamilyDialog( { size: 'large' } );
		$( document.body ).append( manager.$element );
		manager.addWindows( [ dialog ] );
		manager.openWindow( dialog ).closed.then( function () { manager.destroy(); } );
	}

	// Add the Tools link only if the rendered page has a suitable infobox.
	mw.hook( 'wikipage.content' ).add( function ( $content ) {
		if ( !$content.find( '.infobox.vcard, .infobox.biography' ).length || document.getElementById( 't-edit-family' ) ) {
			return;
		}
		mw.loader.using( 'mediawiki.util' ).then( function () {
			var link = mw.util.addPortletLink( 'p-tb', '#', 'Edit Family', 't-edit-family',
				'Add or edit family parameters in the infobox' );
			if ( !link ) {
				return;
			}
			// Load the libraries only when the link is clicked.
			$( link ).on( 'click', function ( event ) {
				event.preventDefault();
				mw.loader.using( [ 'mediawiki.api', 'oojs-ui-core', 'oojs-ui-windows' ] ).then( openDialog );
			} );
		} );
	} );
}() );
// </nowiki>
