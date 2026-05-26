import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'A股模拟交易系统',
    template: '%s | A股模拟交易',
  },
  description: 'A股模拟交易系统 - 初始资金5000元，在2026年4月10日至5月29日期间模拟交易A股',
  keywords: [
    'A股',
    '股票模拟',
    '模拟交易',
    '炒股模拟',
    '股票交易',
  ],
  authors: [{ name: 'Coze Code Team' }],
  generator: 'Coze Code',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
