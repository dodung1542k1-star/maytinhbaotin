import type { Metadata } from 'next';
import { ReactNode } from 'react';
import Foofer from '~/components/layout/Foofer/Foofer';
import Header from '~/components/layout/Header/Header';

export const metadata: Metadata = {
    title: 'Bài viết',
};

export default function PostLayout({ children }: { children: ReactNode }) {
    return (
        <div>
            <Header />
            {children}
            <Foofer />
        </div>
    );
}
