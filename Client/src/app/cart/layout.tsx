import React from 'react';
import Header from '~/components/layout/Header/Header';
import Foofer from '~/components/layout/Foofer/Foofer';
export default function CartLayout({ children }: { children: React.ReactNode }) {
    return (
        <React.Fragment>
            <Header />
            {children}
            <Foofer />
        </React.Fragment>
    );
}
