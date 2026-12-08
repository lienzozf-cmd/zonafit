import { useId, type SVGProps } from 'react';

// Silhouette traced from the supplied Batman reference.
const silhouette = 'M38 59L41 58L42 59L47 59L48 58L50 59L56 59L57 58L62 59L341 58L344 60L349 79L355 94L363 106L371 114L380 119L383 119L387 121L392 121L399 124L405 124L412 127L418 127L421 129L442 131L443 132L454 130L461 124L468 83L471 76L475 94L479 104L486 102L505 102L512 104L515 98L520 75L523 83L530 124L537 130L550 132L551 131L569 129L573 127L579 127L585 124L591 124L600 121L605 121L619 115L628 106L636 94L642 79L646 61L647 59L650 58L922 58L923 59L926 58L932 58L933 59L943 58L944 59L953 59L953 59L947 60L945 62L942 62L928 68L926 70L917 73L886 90L856 112L842 125L832 137L823 151L817 164L816 239L800 238L799 237L786 237L776 235L717 235L709 237L684 238L679 240L664 241L660 243L652 243L649 245L628 249L625 251L618 252L616 254L612 254L609 256L604 257L602 259L592 262L588 265L585 265L578 270L570 273L547 289L532 303L524 312L511 331L503 347L496 368L495 368L491 354L480 331L461 305L444 289L432 281L431 279L429 279L426 276L419 273L412 268L410 268L406 265L392 259L379 254L372 253L370 251L355 248L352 246L347 246L338 243L331 243L322 240L312 240L308 238L285 237L284 236L275 236L274 235L214 235L206 237L175 239L174 164L168 151L159 137L134 111L105 90L74 73L65 70L63 68L51 63L46 62L41 59L38 59Z';

export default function BatmanEmblem(props: SVGProps<SVGSVGElement>) {
  const id = useId().replace(/:/g, '');
  return <svg viewBox="30 50 935 325" fill="currentColor" aria-hidden="true" {...props}>
    <defs>
      <linearGradient id={id + '-metal'} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#f3f4f6" />
        <stop offset="0.28" stopColor="#b5bac2" />
        <stop offset="0.5" stopColor="#737b87" />
        <stop offset="0.66" stopColor="#d7dce3" />
        <stop offset="1" stopColor="#8a929d" />
      </linearGradient>
      <linearGradient id={id + '-shine'}>
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.42" stopColor="#e3efff" stopOpacity="0.18" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="0.58" stopColor="#e3efff" stopOpacity="0.18" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <clipPath id={id + '-clip'}><path d={silhouette} /></clipPath>
    </defs>
    <path d={silhouette} fill={'url(#' + id + '-metal)'} />
    <path className="batman-emblem-light" d={silhouette} fill="#ffd629" />
    <g clipPath={'url(#' + id + '-clip)'}>
      <rect className="batman-metal-shine" x="0" y="45" width="220" height="340" fill={'url(#' + id + '-shine)'} />
    </g>
  </svg>;
}
