import type { ReactNode } from 'react';

/** A small picture for each flavor, on a 42 by 42 tile. */
const ICONS: Record<string, [ground: string, art: ReactNode]> = {
  Home: ['#4fa3e3', <>
    <path d="M0 33h42v9H0z" fill="#5d8f3c" /><circle cx="35" cy="8" r="4" fill="#ffe27a" />
    <path d="M11 20h20v15H11z" fill="#fff6e4" /><path d="M6 21 21 9l15 12z" fill="#e8503f" /><path d="M18 26h6v9h-6z" fill="#7a4c2f" />
  </>],
  Flashlight: ['#1c2440', <>
    <path d="M18 19 42 3v36L18 25z" fill="#ffe9a3" /><path d="M3 18h11v8H3z" fill="#c9372c" /><path d="m13 17 7-4v18l-7-4z" fill="#ff6a55" />
    <circle cx="30" cy="21" r="2" fill="#1c2440" /><circle cx="37" cy="21" r="2" fill="#1c2440" />
  </>],
  'Road trip': ['#ff9d5c', <>
    <path d="m0 27 12-13 9 8 9-10 12 13v17H0z" fill="#a3557f" /><path d="M0 32h42v10H0z" fill="#3b3e4c" /><path d="M3 38h8M17 38h8M31 38h8" stroke="#fff" strokeWidth="1.6" />
    <path d="M7 16h22q5 0 6 8l1 9H7z" fill="#1e6fd0" /><path d="M7 16h22q4 0 5 6H7z" fill="#fff" /><path d="M10 18h6v6h-6zM18 18h6v6h-6zM26 18h3q3 0 4 6h-7z" fill="#26314f" />
    <path d="M10 11h8v5h-8z" fill="#ffd23f" /><path d="M18 9h7v7h-7z" fill="#e8503f" /><circle cx="14" cy="33" r="3.6" fill="#15161c" /><circle cx="30" cy="33" r="3.6" fill="#15161c" />
  </>],
  Loose: ['#ffc93c', <>
    <path d="M0 35h42v7H0z" fill="#1b1436" /><path d="M4 24h11v11H4z" fill="#ff7a59" /><path d="m18 21 11-3 4 14-11 3z" fill="#fff" /><path d="m21 23 6-2 2 6-6 2z" fill="#4fa3e3" />
    <path d="m30 6 8 5-5 8-8-5z" fill="#1f9d69" /><path d="M7 5h14v4h-5v10h-4V9H7z" fill="#1b1436" transform="rotate(-16 14 12)" />
  </>],
  'Break in': ['#16636e', <>
    <path d="M21 13V7" stroke="#ff8d7a" strokeWidth="2.4" /><circle cx="21" cy="6" r="2.6" fill="#ff8d7a" /><path d="M3 20h4v8H3zM35 20h4v8h-4z" fill="#b93a2e" />
    <rect x="7" y="13" width="28" height="22" rx="7" fill="#e8503f" /><rect x="11" y="19" width="20" height="10" rx="5" fill="#10152e" />
    <circle cx="17" cy="24" r="2.2" fill="#fff" /><circle cx="25" cy="24" r="2.2" fill="#fff" />
  </>],
  Sand: ['#4a8fc4', <>
    <path d="M0 42v-7q12-2 19-14 2-3 4 0 7 12 19 14v7z" fill="#f0d196" /><path d="M22 20q1 0 2 2 6 11 18 13v7H26q2-12-4-22z" fill="#d1a55f" />
    <path d="M20 3h2v2h-2zM23 7h2v2h-2zM19 10h2v2h-2zM22 13h2v2h-2zM14 7h2v2h-2zM28 11h2v2h-2zM16 14h2v2h-2z" fill="#f0d196" />
  </>],
};

export const Tile = ({ ground, children }: { ground: string; children: ReactNode }) => (
  <svg viewBox="0 0 42 42" aria-hidden="true"><path d="M0 0h42v42H0z" fill={ground} />{children}</svg>
);

export const Icon = ({ of }: { of: string }) => <Tile ground={ICONS[of][0]}>{ICONS[of][1]}</Tile>;
