/* global describe, test, expect */
/**
 * Attributes that new child blocks must not inherit.
 *
 * Recent Gutenberg versions copy the attributes of the previous block when a
 * block is added with the "+" button of a parent that allows only one type
 * of child. Every attribute is copied except those marked with
 * `"role": "content"`. A child attribute that holds what the author typed or
 * picked must carry that role, or a new item starts as a copy of the last
 * one, such as a new requirement with the text of the previous one.
 *
 * Attributes that style a block stay unmarked on purpose: a new item should
 * look like its neighbour. Each is named below, so a new attribute makes this
 * test fail until its kind is decided.
 */
const fs = require( 'fs' );
const path = require( 'path' );
const {
	createBlock,
	getBlockAttributesNamesByRole,
	registerBlockType,
	setCategories,
} = require( '@wordpress/blocks' );

const SRC = path.resolve( __dirname, '../src' );

// Settings that the next item should share with the previous one, or that the
// editor fills in itself.
const SHARED_SETTINGS = [ 'icon', 'headingLevel', 'showCount', 'countText' ];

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

const childBlocks = findBlockJson( SRC )
	.map( ( file ) => require( file ) )
	.filter( ( metadata ) => metadata.parent );

// What Gutenberg does for the new block: keep every attribute of the previous
// block except its content and metadata.
function inheritedAttributes( name, attributes ) {
	const excluded = new Set( [
		...getBlockAttributesNamesByRole( name, 'content' ),
		'metadata',
	] );

	return Object.fromEntries(
		Object.entries( attributes ).filter(
			( [ key ] ) => ! excluded.has( key )
		)
	);
}

describe( 'child blocks and the content role', () => {
	test( 'there are child blocks to check', () => {
		expect( childBlocks.length ).toBeGreaterThanOrEqual( 7 );
	} );

	test.each( childBlocks.map( ( metadata ) => [ metadata.name, metadata ] ) )(
		'%s marks what the author enters as content',
		( name, metadata ) => {
			const attributes = Object.entries( metadata.attributes ?? {} );
			const actual = Object.fromEntries(
				attributes.map( ( [ key, definition ] ) => [
					key,
					definition.role,
				] )
			);
			const expected = Object.fromEntries(
				attributes.map( ( [ key ] ) => [
					key,
					SHARED_SETTINGS.includes( key ) ? undefined : 'content',
				] )
			);

			expect( actual ).toEqual( expected );
		}
	);

	test( 'a new item keeps the icon of the last one but not its content', () => {
		setCategories( [ { slug: 'lunar-blocks', title: 'Lunar Blocks' } ] );

		const filled = {
			'lunar-blocks/info-list-requirement': {
				icon: 'dashicons-star-filled',
				text: 'Seen the Grape Harvest event',
			},
			'lunar-blocks/info-list-item': {
				icon: 'dashicons-clock',
				label: 'Time',
				value: '1:50 PM',
			},
			'lunar-blocks/infobox-item': {
				icon: 'dashicons-location',
				label: 'Place',
				value: 'General Store',
			},
			'lunar-blocks/tabs-item': { label: 'Tab one' },
			'lunar-blocks/accordion-item': {
				title: 'Question one',
				headingLevel: 'h4',
			},
			'lunar-blocks/gallery-item': {
				imageId: 12,
				imageUrl: 'https://example.com/photo.jpg',
				imageAlt: 'A photo',
				caption: 'A caption',
			},
		};

		childBlocks.forEach( ( metadata ) => {
			registerBlockType( metadata, {
				edit: () => null,
				save: () => null,
			} );
		} );

		Object.entries( filled ).forEach( ( [ name, attributes ] ) => {
			const previous = createBlock( name, attributes );
			const next = createBlock(
				name,
				inheritedAttributes( name, previous.attributes )
			);
			const empty = createBlock( name );

			const keys = Object.keys( attributes );
			const actual = Object.fromEntries(
				keys.map( ( key ) => [ key, next.attributes[ key ] ] )
			);
			const expected = Object.fromEntries(
				keys.map( ( key ) => [
					key,
					SHARED_SETTINGS.includes( key )
						? attributes[ key ]
						: empty.attributes[ key ],
				] )
			);

			expect( actual ).toEqual( expected );
		} );
	} );
} );
