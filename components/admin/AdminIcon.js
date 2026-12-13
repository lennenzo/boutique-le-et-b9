const paths = {
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box: 'M12 3 3 8l9 5 9-5-9-5zM3 8v8l9 5 9-5V8M12 13v8',
  receipt: 'M5 3h14v18l-3-2-4 2-4-2-3 2V3zM8 8h8M8 12h8M8 16h4',
  card: 'M3 5h18v14H3zM3 10h18M7 15h4',
  external: 'M13 5h6v6M19 5l-9 9M19 13v6H5V5h6',
  tag: 'M3 3h9l9 9-9 9-9-9V3zM7.5 7.5h.01',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a8 8 0 0 1 16 0v2',
  exit: 'M10 4H4v16h6M14 8l4 4-4 4M8 12h10',
  plus: 'M12 5v14M5 12h14',
  search: 'M16 16l5 5M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h.01',
  upload: 'M12 16V3M7 8l5-5 5 5M4 15v6h16v-6',
  clipboard: 'M9 5H5v16h14V5h-4M9 3h6v5H9zM8 13h8M8 17h5',
  check: 'm5 12 4 4L19 6',
  edit: 'm4 16 13-13 4 4L8 20l-5 1 1-5M14 6l4 4',
  eye: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  x: 'M6 6l12 12M18 6 6 18',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  left: 'M19 12H5m6-6-6 6 6 6',
  file: 'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6',
  wallet: 'M3 6h16v13H3V6zM3 6l12-3 1 3M15 11h6v4h-6z',
};
export default function AdminIcon({name, size=18, ...props}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}><path d={paths[name] || paths.box}/></svg>;
}
