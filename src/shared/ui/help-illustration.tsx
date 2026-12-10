import { useId } from 'react';

import styles from './help-illustration.module.scss';

const personPath = 'M58 65C130 65 124 116 265 116';
const appealPath = 'M103 188C160 188 172 142 265 116';
const heartPath =
  'M128 216S28 160 28 92A52 52 0 0 1 128 72a52 52 0 0 1 100 20c0 68-100 124-100 124Z';

export const HelpIllustration = () => {
  const id = useId();
  const core = `help-core-${id}`;
  const stream = `help-stream-${id}`;

  return (
    <svg
      className={styles['help-illustration']}
      viewBox="0 0 440 230"
      fill="none"
      aria-hidden="true"
    >
      <defs className={styles['help-illustration__definitions']}>
        <linearGradient
          className={styles['help-illustration__gradient']}
          id={core}
          x1="222"
          y1="55"
          x2="303"
          y2="178"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            className={styles['help-illustration__stop']}
            stopColor="#efffc8"
          />
          <stop
            className={styles['help-illustration__stop']}
            offset=".55"
            stopColor="#dff69e"
          />
          <stop
            className={styles['help-illustration__stop']}
            offset="1"
            stopColor="#b2d64b"
          />
        </linearGradient>
        <linearGradient
          className={styles['help-illustration__gradient']}
          id={stream}
          x1="35"
          y1="200"
          x2="400"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            className={styles['help-illustration__stop']}
            stopColor="#3697b3"
          />
          <stop
            className={styles['help-illustration__stop']}
            offset=".5"
            stopColor="#b4eee0"
          />
          <stop
            className={styles['help-illustration__stop']}
            offset="1"
            stopColor="#dff69e"
          />
        </linearGradient>
      </defs>

      <ellipse
        className={styles['help-illustration__track']}
        cx="265"
        cy="116"
        rx="143"
        ry="69"
        transform="rotate(-22 265 116)"
        stroke="#7fbfac"
        opacity=".55"
      />
      <ellipse
        className={styles['help-illustration__orbit']}
        cx="265"
        cy="116"
        rx="143"
        ry="69"
        transform="rotate(-22 265 116)"
        pathLength="100"
        stroke={`url(#${stream})`}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <ellipse
        className={`${styles['help-illustration__orbit']} ${styles['help-illustration__orbit--cross']}`}
        cx="265"
        cy="116"
        rx="107"
        ry="88"
        transform="rotate(32 265 116)"
        pathLength="100"
        stroke="#b2d64b"
        strokeWidth="2"
        opacity=".55"
      />
      <path
        className={styles['help-illustration__links']}
        d={`${personPath} ${appealPath} M265 116C338 116 340 53 398 53`}
        stroke={`url(#${stream})`}
        strokeWidth="1.5"
        opacity=".8"
      />
      <path
        className={styles['help-illustration__comet']}
        d={personPath}
        pathLength="100"
      />
      <path
        className={`${styles['help-illustration__comet']} ${styles['help-illustration__comet--appeal']}`}
        d={appealPath}
        pathLength="100"
      />

      <circle
        className={styles['help-illustration__echo']}
        cx="265"
        cy="116"
        r="65"
        stroke="#dff69e"
        opacity=".2"
      />
      <circle
        className={styles['help-illustration__core-shadow']}
        cx="265"
        cy="122"
        r="60"
        fill="#3f5d13"
      />
      <circle
        className={styles['help-illustration__core']}
        cx="265"
        cy="116"
        r="60"
        fill={`url(#${core})`}
      />
      <path
        className={styles['help-illustration__shine']}
        d="M227 85A49 49 0 0 1 280 70"
        stroke="#efffc8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <svg
        className={styles['help-illustration__heart-frame']}
        x="237"
        y="89"
        width="56"
        height="56"
        viewBox="0 0 256 256"
      >
        <path
          className={styles['help-illustration__heart']}
          d={heartPath}
          fill="#3f5d13"
          fillOpacity=".2"
          stroke="#3f5d13"
          strokeWidth="16"
          strokeLinejoin="round"
        />
      </svg>
      <path
        className={styles['help-illustration__front-orbit']}
        d="M132 157C178 204 340 184 393 83"
        stroke={`url(#${stream})`}
        strokeWidth="7"
        strokeLinecap="round"
        pathLength="100"
        strokeDasharray="68 32"
      />

      <circle
        className={styles['help-illustration__node-shadow']}
        cx="58"
        cy="69"
        r="28"
        fill="#174e7e"
      />
      <circle
        className={styles['help-illustration__node']}
        cx="58"
        cy="65"
        r="28"
        fill="#c9e9ff"
      />
      <g
        className={styles['help-illustration__person']}
        stroke="#174e7e"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle
          className={styles['help-illustration__person-head']}
          cx="58"
          cy="61"
          r="7"
          fill="#174e7e"
          fillOpacity=".2"
        />
        <path
          className={styles['help-illustration__person-body']}
          d="M47 75a13 13 0 0 1 22 0"
        />
      </g>
      <circle
        className={styles['help-illustration__node-shadow']}
        cx="103"
        cy="192"
        r="26"
        fill="#6544a4"
      />
      <circle
        className={styles['help-illustration__node']}
        cx="103"
        cy="188"
        r="26"
        fill="#d8c8fa"
      />
      <path
        className={styles['help-illustration__document']}
        d="M96 178h9l5 5v15H96zm9 0v5h5m-10 5h6m-6 4h6"
        stroke="#6544a4"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        className={styles['help-illustration__satellite']}
        cx="398"
        cy="53"
        r="18"
        fill="#b4eee0"
      />
      <path
        className={styles['help-illustration__satellite-heart']}
        d="M398 60s-8-4.5-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4.5-8 9-8 9Z"
        fill="#006447"
      />
      <g className={styles['help-illustration__sparks']}>
        <circle
          className={styles['help-illustration__spark']}
          cx="265"
          cy="23"
          r="5"
          fill="#dff69e"
        />
        <circle
          className={styles['help-illustration__spark']}
          cx="265"
          cy="209"
          r="3"
          fill="#c9e9ff"
        />
      </g>
    </svg>
  );
};
