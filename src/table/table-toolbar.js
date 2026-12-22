import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import {
	ToolbarGroup,
	ToolbarItem,
	DropdownMenu,
	MenuGroup,
	MenuItem,
} from '@wordpress/components';

import { supportsAlignment } from './utils';

// A menu in the block toolbar. The toolbar moves between its controls with
// the arrow keys only when every control is a ToolbarItem, so the menu button
// gets the props that make it one.
function ToolbarMenu( props ) {
	return (
		<ToolbarItem>
			{ ( toolbarItemHTMLProps ) => (
				<DropdownMenu
					{ ...props }
					toggleProps={ toolbarItemHTMLProps }
				/>
			) }
		</ToolbarItem>
	);
}

// Translated when the menu is drawn, not when this file loads, so the
// strings never depend on the order translations are registered in.
function getColumnTypeLabels() {
	return {
		text: __( 'Text', 'lunar-blocks' ),
		number: __( 'Number', 'lunar-blocks' ),
		image: __( 'Image', 'lunar-blocks' ),
	};
}

function getColumnAlignLabels() {
	return {
		left: __( 'Align column left', 'lunar-blocks' ),
		center: __( 'Align column center', 'lunar-blocks' ),
		right: __( 'Align column right', 'lunar-blocks' ),
	};
}

// A menu entry that runs its action and then closes the menu.
function Action( { disabled, isDestructive, onAction, onClose, children } ) {
	return (
		<MenuItem
			disabled={ disabled }
			isDestructive={ isDestructive }
			onClick={ () => {
				onAction();
				onClose();
			} }
		>
			{ children }
		</MenuItem>
	);
}

function RowMenu( {
	focusedCell,
	rows,
	onInsertRowBefore,
	onInsertRowAfter,
	onDeleteRow,
	onToggleDivider,
} ) {
	const hasFocusedRow =
		null !== focusedCell.rowIndex && -1 !== focusedCell.rowIndex;
	const focusedRowIsDivider =
		hasFocusedRow && !! rows[ focusedCell.rowIndex ]?.isDivider;

	return (
		<ToolbarMenu
			text={ __( 'Row', 'lunar-blocks' ) }
			label={ __( 'Row actions', 'lunar-blocks' ) }
		>
			{ ( { onClose } ) => (
				<>
					<MenuGroup>
						<Action
							disabled={ ! hasFocusedRow }
							onAction={ onInsertRowBefore }
							onClose={ onClose }
						>
							{ __( 'Insert row before', 'lunar-blocks' ) }
						</Action>
						<Action
							disabled={ ! hasFocusedRow }
							onAction={ onInsertRowAfter }
							onClose={ onClose }
						>
							{ __( 'Insert row after', 'lunar-blocks' ) }
						</Action>
						<Action
							disabled={ ! hasFocusedRow }
							isDestructive
							onAction={ onDeleteRow }
							onClose={ onClose }
						>
							{ __( 'Delete this row', 'lunar-blocks' ) }
						</Action>
					</MenuGroup>
					<MenuGroup label={ __( 'Divider', 'lunar-blocks' ) }>
						<Action
							disabled={ ! hasFocusedRow }
							onAction={ onToggleDivider }
							onClose={ onClose }
						>
							{ focusedRowIsDivider
								? __( 'Unset as divider', 'lunar-blocks' )
								: __(
										'Make this row a divider',
										'lunar-blocks'
									) }
						</Action>
					</MenuGroup>
				</>
			) }
		</ToolbarMenu>
	);
}

function ColumnMenu( {
	preset,
	focusedCell,
	onInsertColumnBefore,
	onInsertColumnAfter,
	onDeleteColumn,
	onSetColumnType,
	onSetColumnAlign,
} ) {
	const disabled = null === focusedCell.colIndex;

	return (
		<ToolbarMenu
			text={ __( 'Column', 'lunar-blocks' ) }
			label={ __( 'Column actions', 'lunar-blocks' ) }
		>
			{ ( { onClose } ) => (
				<>
					<MenuGroup>
						<Action
							disabled={ disabled }
							onAction={ onInsertColumnBefore }
							onClose={ onClose }
						>
							{ __( 'Insert column before', 'lunar-blocks' ) }
						</Action>
						<Action
							disabled={ disabled }
							onAction={ onInsertColumnAfter }
							onClose={ onClose }
						>
							{ __( 'Insert column after', 'lunar-blocks' ) }
						</Action>
						<Action
							disabled={ disabled }
							isDestructive
							onAction={ onDeleteColumn }
							onClose={ onClose }
						>
							{ __( 'Delete this column', 'lunar-blocks' ) }
						</Action>
					</MenuGroup>
					<MenuGroup
						label={ __( 'Change column type', 'lunar-blocks' ) }
					>
						{ Object.entries( getColumnTypeLabels() ).map(
							( [ type, label ] ) => (
								<Action
									key={ type }
									disabled={ disabled }
									onAction={ () => onSetColumnType( type ) }
									onClose={ onClose }
								>
									{ label }
								</Action>
							)
						) }
					</MenuGroup>
					{ supportsAlignment( preset ) && (
						<MenuGroup
							label={ __(
								'Change column alignment',
								'lunar-blocks'
							) }
						>
							{ Object.entries( getColumnAlignLabels() ).map(
								( [ align, label ] ) => (
									<Action
										key={ align }
										disabled={ disabled }
										onAction={ () =>
											onSetColumnAlign( align )
										}
										onClose={ onClose }
									>
										{ label }
									</Action>
								)
							) }
							<Action
								disabled={ disabled }
								onAction={ () => onSetColumnAlign( undefined ) }
								onClose={ onClose }
							>
								{ __( 'Reset alignment', 'lunar-blocks' ) }
							</Action>
						</MenuGroup>
					) }
				</>
			) }
		</ToolbarMenu>
	);
}

export default function TableToolbar( {
	preset,
	focusedCell,
	rows,
	onInsertRowBefore,
	onInsertRowAfter,
	onDeleteRow,
	onToggleDivider,
	onInsertColumnBefore,
	onInsertColumnAfter,
	onDeleteColumn,
	onSetColumnType,
	onSetColumnAlign,
} ) {
	return (
		<BlockControls>
			<ToolbarGroup>
				<RowMenu
					focusedCell={ focusedCell }
					rows={ rows }
					onInsertRowBefore={ onInsertRowBefore }
					onInsertRowAfter={ onInsertRowAfter }
					onDeleteRow={ onDeleteRow }
					onToggleDivider={ onToggleDivider }
				/>
				<ColumnMenu
					preset={ preset }
					focusedCell={ focusedCell }
					onInsertColumnBefore={ onInsertColumnBefore }
					onInsertColumnAfter={ onInsertColumnAfter }
					onDeleteColumn={ onDeleteColumn }
					onSetColumnType={ onSetColumnType }
					onSetColumnAlign={ onSetColumnAlign }
				/>
			</ToolbarGroup>
		</BlockControls>
	);
}
