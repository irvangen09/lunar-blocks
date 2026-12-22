/* global describe, test, expect */
/**
 * Attributes of top-level blocks that hold what the author enters.
 *
 * A pattern inserted in a recent WordPress opens in content-only mode. In
 * that mode a block is editable only when at least one of its attributes
 * carries `"role": "content"`; any other block is disabled, so the author
 * cannot change its text or picture. A top-level block that keeps content in
 * its own attributes must mark them.
 *
 * Blocks that only group child blocks have no content of their own. Their
 * children carry it, and the child blocks are covered by
 * child-block-content-role.test.js.
 *
 * Settings that change how a block looks or behaves stay unmarked on purpose.
 * Every attribute is named below, so a new attribute makes this test fail
 * until its kind is decided.
 */
const fs = require( 'fs' );
const path = require( 'path' );
const {
	getBlockAttributesNamesByRole,
	registerBlockType,
	setCategories,
} = require( '@wordpress/blocks' );

const SRC = path.resolve( __dirname, '../src' );

// Per top-level block: the attributes that hold content, and the settings.
const EXPECTED = {
	'lunar-blocks/callout': {
		content: [ 'content', 'label' ],
		settings: [ 'variant', 'variantName' ],
	},
	'lunar-blocks/infobox': {
		content: [ 'title', 'imageId', 'imageUrl', 'imageAlt' ],
		settings: [ 'headingLevel' ],
	},
	'lunar-blocks/toc': {
		content: [ 'title' ],
		settings: [],
	},
	'lunar-blocks/table': {
		content: [ 'columns', 'rows' ],
		settings: [
			'preset',
			'enableSort',
			'enableFilter',
			'showCardNote',
			'showCardHighlight',
			'mobileTable',
		],
	},
	'lunar-blocks/accordion': {
		content: [],
		settings: [ 'openOnDesktop' ],
	},
	'lunar-blocks/gallery': {
		content: [],
		settings: [ 'columns' ],
	},
	'lunar-blocks/info-list': { content: [], settings: [] },
	'lunar-blocks/tabs': { content: [], settings: [] },
};

function findBlockJson( directory ) {
	return fs
		.readdirSync( directory, { withFileTypes: true } )
		.flatMap( ( entry ) => {
			const full = path.join( directory, entry.name );

			if ( entry.isDirectory() ) {
				return findBlockJson( full );
			}

			return 'block.json' === entry.name ? [ full ] : [];
		} );
}

const topLevelBlocks = findBlockJson( SRC )
	.map( ( file ) => require( file ) )
	.filter( ( metadata ) => ! metadata.parent );

describe( 'top-level blocks and the content role', () => {
	test( 'every top-level block is listed in this test', () => {
		expect( topLevelBlocks.map( ( { name } ) => name ).sort() ).toEqual(
			Object.keys( EXPECTED ).sort()
		);
	} );

	test.each(
		topLevelBlocks.map( ( metadata ) => [ metadata.name, metadata ] )
	)( '%s marks what the author enters as content', ( name, metadata ) => {
		const { content, settings } = EXPECTED[ name ];
		const attributes = Object.keys( metadata.attributes ?? {} );

		// Each attribute has to be decided, one way or the other.
		expect( attributes.sort() ).toEqual(
			[ ...content, ...settings ].sort()
		);

		const actual = Object.fromEntries(
			attributes.map( ( key ) => [
				key,
				metadata.attributes[ key ].role,
			] )
		);
		const expected = Object.fromEntries(
			attributes.map( ( key ) => [
				key,
				content.includes( key ) ? 'content' : undefined,
			] )
		);

		expect( actual ).toEqual( expected );
	} );

	test( 'the editor sees the content attributes of each block', () => {
		setCategories( [ { slug: 'lunar-blocks', title: 'Lunar Blocks' } ] );

		topLevelBlocks.forEach( ( metadata ) => {
			registerBlockType( metadata, {
				edit: () => null,
				save: () => null,
			} );
		} );

		Object.entries( EXPECTED ).forEach( ( [ name, { content } ] ) => {
			expect(
				getBlockAttributesNamesByRole( name, 'content' ).sort()
			).toEqual( [ ...content ].sort() );
		} );
	} );
} );
