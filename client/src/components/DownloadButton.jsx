export default function DownloadButton({ href, format = 'mp3' }) {
  return (
    <a className="btn btn-secondary" href={href} download>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="btn-svg">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Download Audio ({format.toUpperCase()})
    </a>
  );
}
