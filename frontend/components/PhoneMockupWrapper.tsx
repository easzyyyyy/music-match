import React, { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { Colors } from '@/constants/theme';

interface PhoneMockupWrapperProps {
    children: React.ReactNode;
    isLoginPage: boolean;
}

// Status bar
const PhoneStatusBar: React.FC = () => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatTime = (date: Date) => {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        return `${hours}:${minutes.toString().padStart(2, '0')}`;
    };

    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '70px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingLeft: '30px',
                paddingRight: '30px',
                color: '#fff',
                fontSize: '14px',
                fontWeight: '600',
                zIndex: 10,
            }}
        >
            {/* Left side - Time */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
                {formatTime(currentTime)}
            </div>

            {/* Right side - Status icons */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                }}
            >
                {/* Signal strength */}
                <svg
                    width="18"
                    height="12"
                    viewBox="0 0 18 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <rect
                        x="0"
                        y="8"
                        width="2"
                        height="4"
                        rx="0.5"
                        fill="white"
                    />
                    <rect
                        x="4"
                        y="6"
                        width="2"
                        height="6"
                        rx="0.5"
                        fill="white"
                    />
                    <rect
                        x="8"
                        y="4"
                        width="2"
                        height="8"
                        rx="0.5"
                        fill="white"
                    />
                    <rect
                        x="12"
                        y="2"
                        width="2"
                        height="10"
                        rx="0.5"
                        fill="white"
                    />
                    <rect
                        x="16"
                        y="0"
                        width="2"
                        height="12"
                        rx="0.5"
                        fill="white"
                    />
                </svg>

                {/* WiFi */}
                <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M8 12C8.82843 12 9.5 11.3284 9.5 10.5C9.5 9.67157 8.82843 9 8 9C7.17157 9 6.5 9.67157 6.5 10.5C6.5 11.3284 7.17157 12 8 12Z"
                        fill="white"
                    />
                    <path
                        d="M4.92893 7.92893C6.10051 6.75736 7.97456 6.75736 9.14614 7.92893L10.5604 6.51472C8.60861 4.56292 5.45645 4.56292 3.50466 6.51472L4.92893 7.92893Z"
                        fill="white"
                    />
                    <path
                        d="M1.66034 4.66034C4.39198 1.92871 8.67308 1.92871 11.4047 4.66034L12.819 3.24612C9.30712 -0.265706 3.75808 -0.265706 0.246124 3.24612L1.66034 4.66034Z"
                        fill="white"
                    />
                </svg>

                {/* Battery */}
                <svg
                    width="26"
                    height="12"
                    viewBox="0 0 26 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <rect
                        x="1"
                        y="1"
                        width="20"
                        height="10"
                        rx="2"
                        stroke="white"
                        strokeWidth="1.5"
                    />
                    <rect
                        x="2.5"
                        y="2.5"
                        width="14"
                        height="7"
                        rx="1"
                        fill="white"
                    />
                    <path
                        d="M22 4C22 3.44772 22.4477 3 23 3H23.5C24.0523 3 24.5 3.44772 24.5 4V8C24.5 8.55228 24.0523 9 23.5 9H23C22.4477 9 22 8.55228 22 8V4Z"
                        fill="white"
                    />
                </svg>
            </div>
        </div>
    );
};

export const PhoneMockupWrapper: React.FC<PhoneMockupWrapperProps> = ({
    children,
    isLoginPage,
}) => {
    const [scale, setScale] = useState(0.8);

    useEffect(() => {
        const calculateScale = () => {
            if (typeof window !== 'undefined') {
                // iPhone mockup has a natural height, we want it to take 90% of viewport height
                const targetHeight = window.innerHeight;
                // The mockup image natural height is approximately 1000px (adjust based on actual image)
                const mockupNaturalHeight = 1000;
                const calculatedScale = targetHeight / mockupNaturalHeight;
                setScale(calculatedScale);
            }
        };

        calculateScale();
        window.addEventListener('resize', calculateScale);
        return () => window.removeEventListener('resize', calculateScale);
    }, []);

    const isWeb =
        Platform.OS === 'web' &&
        typeof window !== 'undefined' &&
        window.innerWidth > 768;

    // On mobile, render content normally without mockup
    if (!isWeb) {
        return <>{children}</>;
    }

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: '#111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            }}
        >
            {/* iPhone container */}
            <div
                style={{
                    position: 'relative',
                    width: '500px',
                    height: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${scale})`,
                }}
            >
                {/* iPhone 15 Pro mockup image */}
                <img
                    src="https://mockuphone.com/images/mockup_templates/apple-iphone-15-pro-black-titanium-portrait.png"
                    alt="iPhone Mockup"
                    style={{
                        position: 'relative',
                        display: 'block',
                        width: '100%',
                        height: 'auto',
                        pointerEvents: 'none',
                        zIndex: 2,
                    }}
                />

                {/* App content container */}
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '84%',
                        height: '92%',
                        overflow: 'hidden',
                        borderRadius: '60px',
                        backgroundColor: isLoginPage
                            ? Colors.login.background
                            : Colors.accent,
                        zIndex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {/* Status Bar */}
                    <PhoneStatusBar />

                    {/* Main content with padding top for status bar */}
                    <div
                        style={{
                            flex: 1,
                            padding: '60px 8px 20px 8px',
                            overflow: 'auto',
                        }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};
