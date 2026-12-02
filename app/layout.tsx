import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'RoomBridge — private rooms', description: 'Private, temporary real-time chat rooms.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><head><meta name="text-scale" content="scale" /></head><body>{children}</body></html>; }
