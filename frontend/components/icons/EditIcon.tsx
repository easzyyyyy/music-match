import React from 'react';
import Svg, {
    Path,
    G,
    Defs,
    Filter,
    FeFlood,
    FeColorMatrix,
    FeOffset,
    FeGaussianBlur,
    FeComposite,
    FeBlend,
} from 'react-native-svg';

interface EditIconProps {
    size?: number;
    color?: string;
}

export function EditIcon({ size = 20, color = 'white' }: EditIconProps) {
    return (
        <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
            <G filter="url(#filter0_d_44_226)">
                <Path
                    d="M9.70554 3.3223L12.5535 6.16685L5.3446 13.3673L2.4983 10.5227L9.70554 3.3223ZM14.7145 2.63626L13.4444 1.36769C12.9536 0.877435 12.1566 0.877435 11.6641 1.36769L10.4475 2.58286L13.2954 5.42743L14.7145 4.01001C15.0952 3.62974 15.0952 3.01651 14.7145 2.63626ZM1.00793 14.5209C0.956097 14.7539 1.16669 14.9627 1.39997 14.906L4.5735 14.1375L1.7272 11.2929L1.00793 14.5209Z"
                    fill={color}
                />
            </G>
            <Defs>
                <Filter
                    id="filter0_d_44_226"
                    x="0"
                    y="0"
                    width="18"
                    height="17.9154"
                    filterUnits="userSpaceOnUse"
                >
                    <FeFlood floodOpacity="0" result="BackgroundImageFix" />
                    <FeColorMatrix
                        in="SourceAlpha"
                        type="matrix"
                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                        result="hardAlpha"
                    />
                    <FeOffset dx="1" dy="1" />
                    <FeGaussianBlur stdDeviation="1" />
                    <FeComposite in2="hardAlpha" operator="out" />
                    <FeColorMatrix
                        type="matrix"
                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
                    />
                    <FeBlend
                        mode="normal"
                        in2="BackgroundImageFix"
                        result="effect1_dropShadow_44_226"
                    />
                    <FeBlend
                        mode="normal"
                        in="SourceGraphic"
                        in2="effect1_dropShadow_44_226"
                        result="shape"
                    />
                </Filter>
            </Defs>
        </Svg>
    );
}
