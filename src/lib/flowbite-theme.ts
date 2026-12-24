import type { ThemeConfig } from 'flowbite-svelte';

// Colours come from the palette in app.css. This only tightens spacing for a dense reference.
export const theme: ThemeConfig = {
	table: { div: 'overflow-x-auto', table: 'text-fg dark:text-fg text-[13.5px]' },
	tableHead: 'bg-transparent dark:bg-transparent text-muted dark:text-muted normal-case text-[12.5px]',
	tableHeadCell: 'px-3.5 py-2.5 font-medium',
	tableBodyCell: 'px-3.5 py-2.5 whitespace-normal font-normal align-top text-fg dark:text-fg',
	dropdown: 'z-50 rounded-lg border border-line bg-surface dark:bg-surface shadow-lg'
};
